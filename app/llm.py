"""Запрос к ИИ. Он понимает сообщение и пишет ответ, но денег не касается."""
import json
import os
from pathlib import Path

from dotenv import load_dotenv
from openai import OpenAI

from app.kb import KB, KB_TEXT
from app.purchase import PACKS, check

load_dotenv()
MODEL = os.environ["LLM_MODEL"]
EFFORT = os.getenv("LLM_EFFORT", "minimal")                        # сколько модель "думает"
FALLBACK = os.getenv("LLM_FALLBACK", "google/gemini-3.5-flash-lite")  # запасная, если основная не ответила
client = OpenAI(api_key=os.environ["LLM_API_KEY"], base_url=os.environ["LLM_BASE_URL"], max_retries=0)

RULES = (Path(__file__).parent / "prompt.md").read_text(encoding="utf-8")
SYSTEM = RULES + "\n\n## KNOWLEDGE BASE\n" + KB_TEXT

ACTIONS = {"answer", "clarify", "offer", "confirm", "cancel", "refuse"}


# Коды для пакета, который сейчас активен у клиента
MANAGE = {"NET-09": "stop renewal: NET-10, cancel at once: NET-11",
          "NET-01": "stop renewal: NET-07, cancel at once: NET-29",
          "NET-02": "stop renewal: NET-07, cancel at once: NET-29"}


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
        "roaming": "on" if acc["roaming_active"] else "OFF, this is why the network abroad does not work",
        "mobile_azn": acc["mobile_q"] / 100,
        "wallet_azn": acc["wallet_q"] / 100,
        "active_addon_packs": packs,
        "can_buy_now": can_buy,
    }, ensure_ascii=False)


def ask(history, acc, offer_text="none"):
    """history: список {"role": "user"/"assistant", "content": "..."}"""
    state = f"ACCOUNT: {account_text(acc)}\nOPEN OFFER: {offer_text}"
    messages = [{"role": "system", "content": SYSTEM},
                *history[:-1],
                {"role": "system", "content": state},
                history[-1]]
    try:
        return request(MODEL, EFFORT, messages, timeout=8)
    except Exception as e:            # не ответила или сломала формат: спрашиваем запасную
        print("LLM RETRY", type(e).__name__, str(e)[:200], flush=True)
        return request(FALLBACK, "minimal", messages, timeout=6)


def request(model, effort, messages, timeout):
    answer = client.chat.completions.create(
        model=model,
        messages=messages,
        response_format={"type": "json_object"},
        temperature=0,
        max_tokens=800,
        timeout=timeout,
        extra_body={"reasoning": {"effort": effort}, "provider": {"sort": "latency"}},
    )
    data = json.loads(answer.choices[0].message.content)
    if data.get("action") not in ACTIONS or not isinstance(data.get("reply"), str):
        raise ValueError("bad model answer")
    data["source_ids"] = [s for s in data.get("source_ids") or [] if s in KB]  # без выдуманных кодов
    return data