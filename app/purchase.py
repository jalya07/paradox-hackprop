"""Деньги и покупки. Здесь нет ИИ: все решения принимает обычный код."""
from dataclasses import dataclass

from hp_client import BASE, account, activate

# Цены в qəpik (900 = 9 манатов)
PACKS = {
    "NET-09": {"gb": 2, "days": 7, "price": 400},
    "NET-01": {"gb": 3, "days": 28, "price": 900},
    "NET-02": {"gb": 6, "days": 28, "price": 1200},
}


@dataclass
class Offer:
    request_id: str  # сообщение, в котором мы сделали предложение
    pack_id: str
    version: int     # версия счёта в тот момент
    mobile_q: int    # сколько снимем с баланса
    wallet_q: int    # сколько снимем с кошелька


def check(pack_id, acc, use_wallet=True, budget_q=None):
    """Можно ли купить пакет? Возвращает причину и разделение оплаты."""
    pack = PACKS.get(pack_id)
    if not pack:
        return {"ok": False, "reason": "unsupported_pack"}

    price = pack["price"]
    mobile = min(acc["mobile_q"], price)  # сначала всегда мобильный баланс
    wallet = price - mobile               # с кошелька только недостающее
    result = {"ok": False, "price": price, "mobile_q": mobile, "wallet_q": wallet}

    if acc["line_status"] != "active":
        return result | {"reason": "line_blocked"}

    if acc["packs"]:
        current = acc["packs"][-1]        # важен последний купленный пакет
        smaller = pack["gb"] < PACKS[current["pack_id"]]["gb"]
        if smaller and current["used_pct"] < 95:
            return result | {"reason": "usage_below_95", "used_pct": current["used_pct"]}

    if budget_q is not None and price > budget_q:
        return result | {"reason": "over_budget"}
    if wallet and not use_wallet:
        return result | {"reason": "wallet_refused", "missing_q": wallet}
    if wallet > acc["wallet_q"]:
        return result | {"reason": "insufficient_funds", "missing_q": wallet - acc["wallet_q"]}

    return result | {"ok": True, "reason": None}


def buy(turn, offer, base=BASE):
    """Покупка. Вызывать ТОЛЬКО после ясного согласия клиента."""
    code, acc = account(turn, base)
    if code != 200:
        return {"status": "unknown"}
    if acc["version"] != offer.version:   # счёт изменился, старое предложение не годится
        return {"status": "stale", "account": acc}

    code, data = activate(turn, offer.request_id, offer.pack_id, offer.version,
                          offer.mobile_q, offer.wallet_q, base)
    if code == 200:
        return {"status": "success", "account": data["account"]}
    if code in (0, 502, 503):             # ответ потерян: не платим снова, а проверяем счёт
        code, acc = account(turn, base)
        if code != 200:
            return {"status": "unknown"}
        receipt = acc["last_receipt"]
        if receipt and receipt["quote_request_id"] == offer.request_id:
            return {"status": "success", "account": acc}
        return {"status": "unknown", "account": acc}
    return {"status": "rejected", "reason": data.get("error")}
