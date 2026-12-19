"""Сервер. Запуск: uvicorn app.main:app --port 8080"""
import json
import os
from pathlib import Path
from typing import Annotated

from dotenv import load_dotenv

load_dotenv()  # до импорта hp_client: он читает HP_URL при запуске

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, StringConstraints

from app.assistant import Assistant
from app.kb import KB
from hp_client import account, request

ROOT = Path(__file__).resolve().parent
ACCOUNTS = json.loads((ROOT.parent / "accounts.json").read_text(encoding="utf-8"))
# Наша страница работает с учебными счетами, а /chat с сервисом организаторов (HP_URL)
PRACTICE_URL = os.getenv("PRACTICE_URL", "http://127.0.0.1:8765").rstrip("/")

Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=20000)]
Short = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1000)]


class Turn(BaseModel):
    session_id: Text
    request_id: Text
    message: Text
    account_token: Text


class PageMessage(BaseModel):
    message: Short
    session_id: str | None = None
    fixture: str = "split"


app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
bot = Assistant()


def public_account(acc):
    return {k: acc[k] for k in ("tariff", "line_status", "roaming_active", "mobile_q", "wallet_q", "packs")}


@app.get("/health")
def health():
    return {"ok": True}


@app.post("/chat")
def chat(turn: Turn):
    result = bot.answer(turn.model_dump())
    return {"reply": result["reply"], "source_ids": result["source_ids"]}


@app.get("/")
def page():
    return FileResponse(ROOT / "static" / "index.html")


@app.get("/ui/accounts")
def ui_accounts():
    return {name: public_account(acc) for name, acc in ACCOUNTS.items()}


@app.post("/ui/message")
def ui_message(body: PageMessage):
    """Тот же ассистент. Ключ доступа остаётся на сервере и в браузер не уходит."""
    data = {"message": body.message}
    data |= {"session_id": body.session_id} if body.session_id else {"fixture": body.fixture}
    code, turn = request(PRACTICE_URL + "/practice/turn", data)
    if code != 200:
        raise HTTPException(502, "practice service unavailable")
    result = bot.answer(turn, PRACTICE_URL)
    code, acc = account(turn, PRACTICE_URL)
    return {
        "session_id": turn["session_id"],
        "reply": result["reply"],
        "card": result.get("card"),
        "offer_open": bot.session(turn["session_id"]).offer is not None,
        "sources": [{"id": s, "title": KB[s]["title"], "text": KB[s]["text"]} for s in result["source_ids"]],
        "account": public_account(acc) if code == 200 else None,
    }
