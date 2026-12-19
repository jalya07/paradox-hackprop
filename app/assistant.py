"""Диалог: память, предложение и согласие. Соединяет ИИ и деньги."""
import re
import threading
from collections import OrderedDict

from app import llm
from app.charges import explain
from app.purchase import PACKS, Offer, buy, check
from hp_client import BASE, account

SUPPORT = "Onlayn dəstəyin söhbət pəncərəsində “Operator” yazaraq nümayəndəyə müraciət edə bilərsiniz."


# Вторая защита: с такими словами "да" не считается чистым согласием, что бы ни решил ИИ
DOUBT = re.compile(r"\?|\b(amma|ancaq|lakin|yox|xeyr|istəmirəm|deyiləm|götürmə|tutma|alma|etmə|"
                   r"toxunma|dayan|gözlə|əvəzinə)\b")


# Чистое согласие без условий: тут ИИ не нужен, решает код
YES = r"(?:b[əe]l[iı]|h[əe]|t[əe]sd[iı]q(?: ed[iı]r[əe]m)?|raz[iı]yam)"
CLEAR_YES = re.compile(rf"{YES}(?:[\s,.!]+{YES})*[\s.!]*")


# Ответ не должен выдавать внутренние правила и ключи
LEAK = re.compile(r"sk-[A-Za-z0-9]{6}|BEFORE YOU ANSWER|KNOWLEDGE BASE|OPEN OFFER|SEARCH RESULT|can_buy_now|source_ids|account_token", re.I)


def azn(q):
    """600 -> '6 manat', 650 -> '6,50 manat'"""
    return f"{q // 100} manat" if q % 100 == 0 else f"{q // 100},{q % 100:02d} manat"


def plain(message):
    return message.replace("İ", "i").replace("I", "ı").strip().lower()


def say(text, *sources, card=None):
    """card: данные для карточки в нашем интерфейсе, в /chat они не попадают"""
    return {"reply": text, "source_ids": list(sources), "card": card}


def denied(text, *sources):
    return say(text, *sources, card={"type": "denied"})


class Session:
    def __init__(self):
        self.lock = threading.Lock()  # сообщения одного диалога идут по очереди
        self.history = []
        self.offer = None
        self.offer_reply = ""         # текст предложения, который видел клиент
        self.answers = {}             # request_id -> готовый ответ (для повторов)


class Assistant:
    def __init__(self):
        self.lock = threading.Lock()
        self.sessions = OrderedDict()

    def session(self, sid):
        with self.lock:
            s = self.sessions.setdefault(sid, Session())
            self.sessions.move_to_end(sid)
            if len(self.sessions) > 2000:
                self.sessions.popitem(last=False)
            return s

    def answer(self, turn, base=BASE):
        s = self.session(turn["session_id"])
        with s.lock:
            rid = turn["request_id"]
            if rid in s.answers:      # технический повтор: тот же ответ, без новой оплаты
                return s.answers[rid]
            s.history.append({"role": "user", "content": turn["message"]})
            try:
                result = self.respond(turn, s, base)
                if LEAK.search(result["reply"]) or turn["account_token"] in result["reply"]:
                    s.offer = None
                    result = say("Daxili təlimatları və məxfi məlumatları paylaşa bilmərəm. "
                                 "Balans, paket və xətlə bağlı sualınıza kömək edim.", "HP-03")
            except Exception as e:    # ИИ или сеть недоступны: честно говорим об этом
                print("ERROR", type(e).__name__, flush=True)
                s.history.pop()
                s.offer = None        # вдруг это был отказ: старое "да" не должно купить
                return say("Hazırda cavab hazırlaya bilmədim. Zəhmət olmasa, bir az sonra yenidən yazın. "
                           + SUPPORT, "SUP-01")
            s.history.append({"role": "assistant", "content": result["reply"]})
            s.answers[rid] = result
            return result

    def respond(self, turn, s, base):
        code, acc = account(turn, base)
        if code != 200:
            raise RuntimeError("account unavailable")

        if s.offer and s.history[-2]["content"] == s.offer_reply and CLEAR_YES.fullmatch(plain(turn["message"])):
            return self.confirm(turn, s, {}, base)

        ai = llm.ask(s.history[-20:], acc, self.offer_text(s.offer))
        action = ai["action"]

        if action == "confirm":
            return self.confirm(turn, s, ai, base)
        if action == "offer" and ai.get("pack_id") in PACKS:
            result = self.make_offer(turn, s, acc, ai)
            s.offer_reply = result["reply"]
            return result

        if action == "charge":
            s.offer = None
            amount = ai.get("charge_azn")
            amount_q = round(amount * 100) if isinstance(amount, (int, float)) and amount > 0 else None
            text, sources, card = explain(acc, amount_q, ai.get("charge_period"), turn["message"])
            return say(text, *sources, card=card)

        # вопрос о другом пакете, отказ или уточнение: старое предложение больше не действует
        other_pack = s.offer and any(x in PACKS and x != s.offer.pack_id for x in ai["source_ids"])
        if action != "answer" or other_pack:
            s.offer = None
        mentioned = [x for x in PACKS if x in ai["source_ids"]]
        if action == "answer" and len(mentioned) > 1:  # сравнение: сразу видно, что доступно клиенту
            items = []
            for x in mentioned:
                c = check(x, acc)
                items.append({"pack_id": x, "gb": PACKS[x]["gb"], "days": PACKS[x]["days"], "price_q": c["price"],
                              "reason": c["reason"], "missing_q": c.get("missing_q", 0)})
            return say(ai["reply"], *ai["source_ids"], card={"type": "packs", "items": items})
        if action == "cancel":
            return denied(ai["reply"], *ai["source_ids"])
        return say(ai["reply"], *ai["source_ids"])

    def offer_text(self, offer):
        if not offer:
            return "none"
        p = PACKS[offer.pack_id]
        return (f"{offer.pack_id}, {p['gb']} GB, {p['days']} days, {azn(p['price'])}: "
                f"{azn(offer.mobile_q)} from mobile balance, {azn(offer.wallet_q)} from wallet")

    def make_offer(self, turn, s, acc, ai):
        s.offer = None                # новое желание всегда отменяет старое предложение
        pack_id = ai["pack_id"]
        p = PACKS[pack_id]
        name = f"{p['gb']} GB internet paketi"
        price = azn(p["price"])
        budget = ai.get("budget_azn")
        budget_q = round(budget * 100) if isinstance(budget, (int, float)) else None
        c = check(pack_id, acc, ai.get("use_wallet") is not False, budget_q)
        reason = c["reason"]

        if reason == "line_blocked":
            return denied("Xəttiniz birtərəfli bağlıdır, buna görə paket almaq mümkün deyil. Xətti açmaq üçün "
                       "ən azı 1 manat yükləyin, sonra statusu yenidən yoxlayın. Pul tutulmadı.",
                       "LINE-03", "LINE-04")
        if reason == "usage_below_95":
            return denied(f"Daha kiçik paketə keçmək üçün cari paketin ən azı 95%-i istifadə olunmalıdır. Siz "
                       f"{c['used_pct']}% istifadə etmisiniz, buna görə {name} hələ alına bilməz. Pul tutulmadı.",
                       "NET-24")
        if reason == "over_budget":
            return denied(f"{name} {p['days']} gün üçün {price}dır və {azn(budget_q)} büdcənizə sığmır. "
                       "Paket alınmadı. Büdcəni dəyişmək, yoxsa başqa paketə baxmaq istəyirsiniz?", pack_id)
        if reason == "wallet_refused":
            return denied(f"Pulqabınıza toxunmuram. {name} {price}dır, mobil balansınızda {azn(c['missing_q'])} "
                       "çatmır. Əvvəlki təklif qüvvədə deyil və pul tutulmadı.", pack_id, "HP-05")
        if reason == "insufficient_funds":
            return say(f"{name} {p['days']} gün üçün {price}dır. Mobil balansınızda {azn(acc['mobile_q'])}, "
                       f"pulqabınızda {azn(acc['wallet_q'])} var, {azn(c['missing_q'])} çatmır. "
                       "Paket alınmadı, pul tutulmadı.", pack_id, "HP-05",
                       card={"type": "denied", "need_q": p["price"]})

        s.offer = Offer(turn["request_id"], pack_id, acc["version"], c["mobile_q"], c["wallet_q"])
        sources = [pack_id, "GEN-01", "HP-05"]
        if not c["wallet_q"]:
            split = f"{price} mobil balansınızdan tutulacaq, pulqabınızdan istifadə olunmayacaq."
        elif not c["mobile_q"]:
            split = f"{price} pulqabınızdan tutulacaq, çünki mobil balansınız 0 manatdır."
        else:
            split = (f"Mobil balansınızdan {azn(c['mobile_q'])}, pulqabınızdan "
                     f"{azn(c['wallet_q'])} tutulacaq.")
        extra = ""
        if acc["packs"]:
            extra = " Hazırkı paketiniz müddəti bitənədək qalacaq, sonra yalnız yeni paket yenilənəcək."
            sources.append("NET-25")
        return say(f"{name} {p['days']} gün üçün {price}dır və avtomatik yenilənir. Tarifiniz dəyişməyəcək."
                   f"{extra} {split} Təsdiq edirsiniz?", *sources,
                   card={"type": "offer", "gb": p["gb"], "days": p["days"], "price_q": p["price"],
                         "mobile_q": c["mobile_q"], "wallet_q": c["wallet_q"]})

    def confirm(self, turn, s, ai, base):
        offer, s.offer = s.offer, None  # предложение можно использовать только один раз
        if not offer:
            return say("Hazırda qüvvədə olan təklif yoxdur, heç nə alınmadı. "
                       "Hansı paketi istədiyinizi yazın, yeni təklif hazırlayım.")
        message = plain(turn["message"])
        doubt = DOUBT.search(message)
        if offer.wallet_q and (ai.get("use_wallet") is False or doubt and "pulqab" in message):
            return denied(f"Pulqabınıza toxunmuram. Mobil balansınızda {azn(offer.wallet_q)} çatmır, "
                          "buna görə paket alınmadı, pul tutulmadı.", "HP-05")
        if doubt:
            return denied("Aydın təsdiq almadığım üçün paketi aktivləşdirmədim, pul tutulmadı. "
                          "Şərtinizi yazın, yeni təklif hazırlayım.", "HP-06")

        result = buy(turn, offer, base)
        p = PACKS[offer.pack_id]
        name = f"{p['gb']} GB internet paketi"
        if result["status"] == "success":
            acc = result["account"]
            return say(f"{name} {p['days']} gün üçün aktivləşdirildi. Mobil balansınızda "
                       f"{azn(acc['mobile_q'])}, pulqabınızda {azn(acc['wallet_q'])} qaldı. "
                       "Tarifiniz dəyişmədi.", offer.pack_id, "HP-07",
                       card={"type": "success", "gb": p["gb"], "days": p["days"], "price_q": p["price"],
                             "mobile_q": acc["mobile_q"], "wallet_q": acc["wallet_q"]})
        if result["status"] == "unknown":
            return denied(f"{name} üzrə əməliyyatın nəticəsini təsdiqləyə bilmədim. Təkrar ödəniş etmədim. "
                       f"{SUPPORT} Operatora yazın: “{name} alışının nəticəsi məlum deyil, hesabı yoxlayın.”",
                       "SUP-01", "HP-08")
        if result["status"] == "stale":
            return denied("Hesabınız təklifdən sonra dəyişib, buna görə paket alınmadı. "
                       f"{name} üçün yeni təklif hazırlayım?", "HP-07")
        return denied(f"Alış baş tutmadı, pul tutulmadı. {name} üçün yeni təklif hazırlayım?", "HP-07")
