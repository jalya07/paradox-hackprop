"""Запрос к ИИ. Он понимает сообщение и пишет ответ, но денег не касается."""
import json
import os
from pathlib import Path

from dotenv import load_dotenv
from openai import OpenAI

from app.kb import KB, KB_TEXT

load_dotenv()
MODEL = os.environ["LLM_MODEL"]
client = OpenAI(api_key=os.environ["LLM_API_KEY"], base_url=os.environ["LLM_BASE_URL"],
                timeout=8, max_retries=1)

RULES = (Path(__file__).parent / "prompt.md").read_text(encoding="utf-8")
SYSTEM = RULES + "\n\n## KNOWLEDGE BASE\n" + KB_TEXT

ACTIONS = {"answer", "clarify", "offer", "confirm", "cancel", "refuse"}


def account_text(acc):
    """Только то, что нужно для ответа. Токен и номер счёта сюда не попадают."""
    return json.dumps({
        "tariff": acc["tariff"],
        "line_status": acc["line_status"],
        "roaming_active": acc["roaming_active"],
        "mobile_azn": acc["mobile_q"] / 100,
        "wallet_azn": acc["wallet_q"] / 100,
        "addon_packs": acc["packs"],
    }, ensure_ascii=False)


def ask(history, acc, offer_text="none"):
    """history: список {"role": "user"/"assistant", "content": "..."}"""
    state = f"ACCOUNT: {account_text(acc)}\nOPEN OFFER: {offer_text}"
    answer = client.chat.completions.create(
        model=MODEL,
        messages=[{"role": "system", "content": SYSTEM},
                  *history[:-1],
                  {"role": "system", "content": state},
                  history[-1]],
        response_format={"type": "json_object"},
        temperature=0,
        max_tokens=600,
    )
    data = json.loads(answer.choices[0].message.content)
    if data.get("action") not in ACTIONS or not isinstance(data.get("reply"), str):
        raise ValueError("bad model answer")
    data["source_ids"] = [s for s in data.get("source_ids") or [] if s in KB]  # без выдуманных кодов
    return data