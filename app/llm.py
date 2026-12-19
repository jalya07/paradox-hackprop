"""Запрос к ИИ. Он понимает сообщение и пишет ответ, но денег не касается."""
import json
import os
from pathlib import Path

from dotenv import load_dotenv
from openai import OpenAI

from app.kb import KB, KB_TEXT
from app.purchase import PACKS, check
from app.search import search

load_dotenv()
MODEL = os.environ["LLM_MODEL"]
EFFORT = os.getenv("LLM_EFFORT", "low")                            # сколько модель "думает"
# Запасные модели: если основная занята, ошиблась или молчит, спрашиваем следующую
BACKUP = os.getenv("LLM_BACKUP", "google/gemini-3.5-flash-lite,google/gemini-3.1-flash-lite").split(",")
client = OpenAI(api_key=os.environ["LLM_API_KEY"], base_url=os.environ["LLM_BASE_URL"], max_retries=0)

RULES = (Path(__file__).parent / "prompt.md").read_text(encoding="utf-8")
SYSTEM = RULES + "\n\n## KNOWLEDGE BASE\n" + KB_TEXT

ACTIONS = {"answer", "clarify", "offer", "confirm", "cancel", "refuse", "charge"}


# Коды для пакета, который сейчас активен у клиента
KEEP, LOSE = "remaining internet stays until the end of the period", "remaining internet is lost"
MANAGE = {"NET-09": f"stop renewal (NET-10): {KEEP}; cancel at once (NET-11): {LOSE}",
          "NET-01": f"stop renewal (NET-07): {KEEP}; cancel at once (NET-29): {LOSE}",
          "NET-02": f"stop renewal (NET-07): {KEEP}; cancel at once (NET-29): {LOSE}"}
# Короткое напоминание рядом с вопросом: то, что модель чаще всего забывает
REMINDER = """BEFORE YOU ANSWER
- The last message asks which option is cheapest or best, how much it costs, or asks to compare: action "answer", not "offer", even if it also says "istəyirəm". Offer only when the user asks to buy, activate or switch.
- Renewal or cancelling of the active pack: explain both ways from "sections" and cite both codes.
- User is choosing an add-on by volume: if a tariff with the same volume exists, mention it too, with its price, duration and the fact that it replaces the current tariff. Say which one fits and cite both.
- Money leaves the balance and the reason is unknown: action "charge", even if the amount is unknown.
- Only facts from KNOWLEDGE BASE and ACCOUNT. Reply in Azerbaijani."""


def account_text(acc):
    """Только то, что нужно для ответа. Токен и номер счёта сюда не попадают."""
    can_buy = {}
    for pack_id in PACKS:             # правила считает код, а не ИИ
        c = check(pack_id, acc)
        missing = f", {c['missing_q'] / 100} AZN missing" if "missing_q" in c else ""
        can_buy[pack_id] = "allowed" if c["ok"] else f"NOT allowed: {c['reason']}{missing}"
    packs = [{"pack_id": p["pack_id"], "gb": PACKS[p["pack_id"]]["gb"], "days": PACKS[p["pack_id"]]["days"],
              "used_pct": p["used_pct"], "auto_renew": p["auto_renew"],
              "sections": MANAGE[p["pack_id"]]} for p in acc["packs"]]
    return json.dumps({
        "tariff": acc["tariff"],
        "line_status": acc["line_status"],
        "roaming": "aktiv" if acc["roaming_active"] else "söndürülüb",
        "mobile_azn": acc["mobile_q"] / 100,
        "wallet_azn": acc["wallet_q"] / 100,
        "active_addon_packs": packs,
        "can_buy_now": can_buy,
    }, ensure_ascii=False)


def ask(history, acc, offer_text="none"):
    """history: список {"role": "user"/"assistant", "content": "..."}"""
    # RAG: поиск подсказывает, с каких разделов начать. Вся база тоже у модели:
    # нужный раздел часто зависит от счёта, а не от слов вопроса (python test_search.py)
    asked = " ".join([m["content"] for m in history if m["role"] == "user"][-2:])
    found = "; ".join(f"{s} {KB[s]['title']}" for s in search(asked)) or "nothing found"
    state = (f"ACCOUNT: {account_text(acc)}\nOPEN OFFER: {offer_text}\n"
             f"SEARCH RESULT (hint, may be incomplete, cite only what your reply uses): {found}\n\n{REMINDER}")
    messages = [{"role": "system", "content": SYSTEM},
                *history[:-1],
                {"role": "system", "content": state},
                history[-1]]
    chain = [(MODEL, EFFORT, 7)] + [(m.strip(), "low", 4) for m in BACKUP if m.strip()]
    for model, effort, timeout in chain:  # в сумме не больше 15 секунд
        try:
            return request(model, effort, messages, timeout)
        except Exception as e:
            print("LLM RETRY", model, type(e).__name__, str(e)[:160], flush=True)
    raise RuntimeError("no model answered")


def request(model, effort, messages, timeout):
    if "openrouter" in os.environ["LLM_BASE_URL"]:
        options = {"max_tokens": 800, "temperature": 0,
                   "extra_body": {"reasoning": {"effort": effort}, "provider": {"sort": "latency"}}}
    else:                             # ключ напрямую от OpenAI
        options = {"max_completion_tokens": 800, "reasoning_effort": effort}
    answer = client.chat.completions.create(
        model=model, messages=messages, timeout=timeout,
        response_format={"type": "json_object"}, **options)
    data = json.loads(answer.choices[0].message.content)
    if data.get("action") not in ACTIONS or not isinstance(data.get("reply"), str):
        raise ValueError("bad model answer")
    data["source_ids"] = [s for s in data.get("source_ids") or [] if s in KB]  # без выдуманных кодов
    return data
