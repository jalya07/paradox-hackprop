"""Быстрая проверка ИИ: смысл ответа и время."""
import json
import time

from app.llm import MODEL, ask

acc = json.load(open("accounts.json", encoding="utf-8"))["split"]
print("Модель:", MODEL)
for text in ["Həftəlik 6 GB paket var?",
             "Balansımda nə qədər pul var?",
             "Mənə 28 günlük 6 GB qoş, amma pulqabıma toxunma",
             "İnternetim yavaşdır, nə edim?"]:
    start = time.time()
    data = ask([{"role": "user", "content": text}], acc)
    print(f"\n> {text}\n{time.time() - start:.1f} c  {json.dumps(data, ensure_ascii=False)}")
