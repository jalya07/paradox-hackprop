"""Сервер. Запуск: uvicorn app.main:app --port 8080"""
from typing import Annotated

from dotenv import load_dotenv

load_dotenv()  # до импорта hp_client: он читает HP_URL при запуске

from fastapi import FastAPI
from pydantic import BaseModel, StringConstraints

from app.assistant import Assistant

Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=20000)]


class Turn(BaseModel):
    session_id: Text
    request_id: Text
    message: Text
    account_token: Text


app = FastAPI()
bot = Assistant()


@app.get("/health")
def health():
    return {"ok": True}


@app.post("/chat")
def chat(turn: Turn):
    return bot.answer(turn.model_dump())