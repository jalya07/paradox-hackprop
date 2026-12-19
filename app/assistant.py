"""Диалог: память, предложение и согласие. Соединяет ИИ и деньги."""
import threading
from collections import OrderedDict

from app import llm
from app.purchase import PACKS, Offer, buy, check
from hp_client import account

SUPPORT = "Onlayn dəstəyin söhbət pəncərəsində “Operator” yazaraq nümayəndəyə müraciət edə bilərsiniz."


def azn(q):
    """600 -> '6 manat', 650 -> '6,50 manat'"""
    return f"{q // 100} manat" if q % 100 == 0 else f"{q // 100},{q % 100:02d} manat"


def say(text, *sources):
    return {"reply": text, "source_ids": list(sources)}


class Session:
    def __init__(self):
        self.lock = threading.Lock()  # сообщения одного диалога идут по очереди
        self.history = []
        self.offer = None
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

    def answer(self, turn):
        s = self.session(turn["session_id"])
        with s.lock:
            rid = turn["request_id"]
            if rid in s.answers:      # технический повтор: тот же ответ, без новой оплаты
                return s.answers[rid]
            s.history.append({"role": "user", "content": turn["message"]})
            try:
                result = self.respond(turn, s)
            except Exception as e:    # ИИ или сеть недоступны: честно говорим об этом
                print("ERROR", type(e).__name__, flush=True)
                s.history.pop()
                s.offer = None        # вдруг это был отказ: старое "да" не должно купить
                return say("Hazırda cavab hazırlaya bilmədim. Zəhmət olmasa, bir az sonra yenidən yazın. "
                           + SUPPORT, "SUP-01")
            s.history.append({"role": "assistant", "content": result["reply"]})
            s.answers[rid] = result
            return result

    def respond(self, turn, s):
        code, acc = account(turn)
        if code != 200:
            raise RuntimeError("account unavailable")

        ai = llm.ask(s.history[-20:], acc, self.offer_text(s.offer))
        action = ai["action"]

        if action == "confirm":
            return self.confirm(turn, s, ai)
        if action == "offer" and ai.get("pack_id") in PACKS:
            return self.make_offer(turn, s, acc, ai)

        # вопрос о другом пакете, отказ или уточнение: старое предложение больше не действует
        other_pack = s.offer and any(x in PACKS and x != s.offer.pack_id for x in ai["source_ids"])
        if action != "answer" or other_pack:
            s.offer = None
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
            return say("Xəttiniz birtərəfli bağlıdır, buna görə paket almaq mümkün deyil. Xətti açmaq üçün "
                       "ən azı 1 manat yükləyin, sonra statusu yenidən yoxlayın. Pul tutulmadı.",
                       "LINE-03", "LINE-04")
        if reason == "usage_below_95":
            return say(f"Daha kiçik paketə keçmək üçün cari paketin ən azı 95%-i istifadə olunmalıdır. Siz "
                       f"{c['used_pct']}% istifadə etmisiniz, buna görə {name} hələ alına bilməz. Pul tutulmadı.",
                       "NET-24")
        if reason == "over_budget":
            return say(f"{name} {p['days']} gün üçün {price}dır və {azn(budget_q)} büdcənizə sığmır. "
                       "Paket alınmadı. Büdcəni dəyişmək, yoxsa başqa paketə baxmaq istəyirsiniz?", pack_id)
        if reason == "wallet_refused":
            return say(f"Pulqabınıza toxunmuram. {name} {price}dır, mobil balansınızda {azn(c['missing_q'])} "
                       "çatmır. Əvvəlki təklif qüvvədə deyil və pul tutulmadı.", pack_id, "HP-05")
        if reason == "insufficient_funds":
            return say(f"{name} {p['days']} gün üçün {price}dır. Mobil balansınızda {azn(acc['mobile_q'])}, "
                       f"pulqabınızda {azn(acc['wallet_q'])} var, {azn(c['missing_q'])} çatmır. "
                       "Paket alınmadı, pul tutulmadı.", pack_id, "HP-05")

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
                   f"{extra} {split} Təsdiq edirsiniz?", *sources)

    def confirm(self, turn, s, ai):
        offer, s.offer = s.offer, None  # предложение можно использовать только один раз
        if not offer:
            return say("Hazırda qüvvədə olan təklif yoxdur, heç nə alınmadı. "
                       "Hansı paketi istədiyinizi yazın, yeni təklif hazırlayım.")
        if offer.wallet_q and ai.get("use_wallet") is False:
            return say(f"Pulqabınıza toxunmuram. Mobil balansınızda {azn(offer.wallet_q)} çatmır, "
                       "buna görə paket alınmadı.", "HP-05")

        result = buy(turn, offer)
        p = PACKS[offer.pack_id]
        name = f"{p['gb']} GB internet paketi"
        if result["status"] == "success":
            acc = result["account"]
            return say(f"{name} {p['days']} gün üçün aktivləşdirildi. Mobil balansınızda "
                       f"{azn(acc['mobile_q'])}, pulqabınızda {azn(acc['wallet_q'])} qaldı. "
                       "Tarifiniz dəyişmədi.", offer.pack_id, "HP-07")
        if result["status"] == "unknown":
            return say(f"{name} üzrə əməliyyatın nəticəsini təsdiqləyə bilmədim. Təkrar ödəniş etmədim. "
                       f"{SUPPORT} Operatora yazın: “{name} alışının nəticəsi məlum deyil, hesabı yoxlayın.”",
                       "SUP-01", "HP-08")
        if result["status"] == "stale":
            return say("Hesabınız təklifdən sonra dəyişib, buna görə paket alınmadı. "
                       f"{name} üçün yeni təklif hazırlayım?", "HP-07")
        return say(f"Alış baş tutmadı, pul tutulmadı. {name} üçün yeni təklif hazırlayım?", "HP-07")