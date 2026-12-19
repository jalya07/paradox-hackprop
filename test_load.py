"""Нагрузка: 15 клиентов покупают одновременно через POST /chat. Нужны service.py и наш сервер.

python test_load.py
"""
import time
from concurrent.futures import ThreadPoolExecutor

from hp_client import BASE, request

URL = "http://127.0.0.1:8080/chat"


def client(n):
    sid, times, replies = None, [], []
    for text in ("28 günlük 3 GB əlavə internet al.", "Bəli, təsdiq edirəm"):
        body = {"session_id": sid, "message": text} if sid else {"fixture": "split", "message": text}
        turn = request(BASE + "/practice/turn", body)[1]
        sid = turn["session_id"]
        start = time.time()
        code, data = request(URL, turn, timeout=20)
        times.append(time.time() - start)
        replies.append((code, data))
    again = request(URL, turn, timeout=20)           # тот же запрос ещё раз: второй оплаты быть не должно
    r = request(BASE + "/practice/report", {"session_id": sid})[1]
    ok = (r["purchases"] == 1 and (r["state"]["mobile_q"], r["state"]["wallet_q"]) == (0, 200)
          and again == replies[-1] and all(c == 200 and set(d) == {"reply", "source_ids"} for c, d in replies))
    return ok, times


with ThreadPoolExecutor(15) as pool:
    results = list(pool.map(client, range(15)))
times = [t for _, ts in results for t in ts]
print(f"Верно: {sum(ok for ok, _ in results)}/15, среднее {sum(times) / len(times):.1f} c, максимум {max(times):.1f} c")
