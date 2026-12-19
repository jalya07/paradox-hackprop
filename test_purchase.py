"""Проверка денег. Сначала в другом терминале: python service.py"""
import json

from app.purchase import Offer, buy, check
from hp_client import BASE, account, request

ACCOUNTS = json.load(open("accounts.json", encoding="utf-8"))

# счёт, пакет, кошелёк можно?, ожидаемая причина
CASES = [
    ("standard", "NET-01", True, None),
    ("split", "NET-01", True, None),
    ("split", "NET-01", False, "wallet_refused"),
    ("split", "NET-02", True, "insufficient_funds"),
    ("low", "NET-09", True, "insufficient_funds"),
    ("blocked", "NET-01", True, "line_blocked"),
    ("used94", "NET-01", True, "usage_below_95"),
    ("used95", "NET-01", True, None),
    ("weekly", "NET-01", True, None),
]
for name, pack, wallet, expected in CASES:
    got = check(pack, ACCOUNTS[name], wallet)["reason"]
    print("OK " if got == expected else "ERR", name, pack, got)


def turn(body):
    return request(BASE + "/practice/turn", body)[1]


# настоящая покупка: предложение, согласие, результат
for name, status, left in [("split", "success", (0, 200)),
                           ("lost_once", "success", (0, 200)),
                           ("reject_once", "rejected", (600, 500))]:
    first = turn({"fixture": name, "message": "3 GB al"})
    acc = account(first)[1]
    c = check("NET-01", acc)
    offer = Offer(first["request_id"], "NET-01", acc["version"], c["mobile_q"], c["wallet_q"])
    second = turn({"session_id": first["session_id"], "message": "Bəli"})
    result = buy(second, offer)
    again = buy(second, offer)  # повтор не должен списать деньги ещё раз
    acc = account(second)[1]
    ok = result["status"] == status and (acc["mobile_q"], acc["wallet_q"]) == left
    print("OK " if ok else "ERR", name, result["status"], acc["mobile_q"], acc["wallet_q"], "повтор:", again["status"])
