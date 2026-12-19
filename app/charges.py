"""Доп. функция: «Почему списали деньги?». Ищем по сумме и периоду, без догадок ИИ."""
import re

DAY, MONTH, ONCE = "day", "month", "once"
PERIOD = {DAY: "gündə", MONTH: "ayda", ONCE: "birdəfəlik"}


def sms(to, text):
    return {"to": to, "text": text}


# название, qəpik, период, как отключить, раздел базы знаний
SERVICES = [
    ("“İnanırsan İnanmırsan” oyunu (BG Mobile)", 35, DAY, sms("6000", "stop oyun"), "VAS-03"),
    ("“Balans Oyunu” (BG Mobile)", 35, DAY, sms("4000", "stop mentiq"), "VAS-04"),
    ("“Hesablama” oyunu (BG Mobile)", 25, DAY, sms("3000", "stop"), "VAS-03"),
    ("“Krossvord” oyunu (BG Mobile)", 25, DAY, sms("7117", "stop krossvord"), "VAS-03"),
    ("“Səs dəyişmə” (Intellic)", 15, DAY, sms("5775", "Stop ses"), "VAS-06"),
    ("“Tapmaca” (Intellic)", 20, DAY, sms("4404", "Stop Tapmaca"), "VAS-06"),
    ("“Oxuman” (Intellic)", 30, DAY, sms("2404", "stop oxuman"), "VAS-06"),
    ("“Tap Qazan”", 21, DAY, sms("9009", "Stop"), "VAS-07"),
    ("“Foto Priz”", 21, DAY, sms("2300", "Stopf"), "VAS-07"),
    ("“ZuniGames”", 15, DAY, sms("7557", "Stop"), "VAS-07"),
    ("“SMS Balans” oyunu (Intellic)", 20, DAY, sms("8008", "Stop"), "VAS-08"),
    ("az.trainbrain.online (Beat Media)", 40, DAY, sms("4051", "STOP"), "VAS-10"),
    ("LikemeChat (Beat Media)", 40, DAY, sms("4050", "STOP"), "VAS-10"),
    ("videoaz.online (Beat Media)", 45, DAY, sms("4053", "STOP"), "VAS-10"),
    ("musicaz.online (Beat Media)", 45, DAY, sms("4052", "STOP"), "VAS-10"),
    ("“Rusça Danış” (InfoCELL)", 9, DAY, sms("7048", "STOP RUS"), "VAS-12"),
    ("“MobiClub” (Mobisky)", 61, DAY, sms("9858", "STOP"), "VAS-13"),
    ("“Söz oyunu” (Lsim)", 27, DAY, sms("9606", "STOP"), "VAS-14"),
    ("“Brandsbox” (Smile MMC)", 118, MONTH, sms("2222", "STOP"), "VAS-15"),
    ("Kinon", 40, DAY, sms("6606", "Stop Kinon"), "KIN-04"),
    ("Kinon", 599, MONTH, sms("6606", "Stop Kinon"), "KIN-04"),
    ("Kinon Plus", 100, DAY, sms("6606", "Stop Kinon Plus"), "KIN-04"),
    ("Kinon Plus", 1590, MONTH, sms("6606", "Stop Kinon Plus"), "KIN-04"),
    ("Viju", 399, MONTH, "*760#", "KIN-05"),
    ("Premier", 299, MONTH, "*720#", "KIN-05"),
    ("Setanta Sports + TV", 1099, MONTH, sms("6660", "Stop TV&Sport ay"), "KIN-06"),
    ("Yandex Plus", 25, DAY, sms("5055", "Stop gun"), "YAN-06"),
    ("Yandex Plus", 399, MONTH, sms("5055", "Stop Ay+"), "YAN-06"),
    ("Balans sorğusu (2112 və ya *111*1*7#)", 15, ONCE, None, "BAL-02"),
    ("*1111 nömrəsinə zəng", 10, ONCE, None, "SUP-02"),
]
# Клиент назвал компанию: как одним SMS отключить все её услуги
PROVIDERS = {"beat": ("Beat Media", "4026", "VAS-09"), "bg mobile": ("BG Mobile", "4027", "VAS-02"),
             "intellic": ("Intellic", "4011", "VAS-05"), "alpina": ("Alpina Solutions", "4017", "VAS-11"),
             "infocell": ("InfoCELL", "7023", "VAS-12"), "lsim": ("Lsim", "4016", "VAS-14")}
TARIFFS = {  # название, qəpik, дней
    "DM-01": ("DigiMax Günlük", 100, 1), "DM-02": ("DigiMax Həftəlik", 400, 7),
    "DM-03": ("DigiMax 3 GB", 800, 14), "DM-04": ("DigiMax 5 GB", 1200, 28),
    "DM-05": ("DigiMax 10 GB", 1800, 28), "DM-06": ("DigiMax 25 GB", 3000, 28),
}
PACKS = {"NET-09": ("2 GB internet paketi", 400, 7), "NET-01": ("3 GB internet paketi", 900, 28),
         "NET-02": ("6 GB internet paketi", 1200, 28)}


def money(q):
    return f"{q // 100} manat" if q % 100 == 0 else f"{q // 100},{q % 100:02d} manat"


def own_renewals(acc):
    """То, что точно есть у клиента: тариф и пакет с автопродлением."""
    items = []
    if acc["tariff"] in TARIFFS:
        name, price, days = TARIFFS[acc["tariff"]]
        items.append({"name": f"{name} tarifinin yenilənməsi", "price_q": price, "period": f"{days} gündə bir",
                      "stop": None, "note": "Əsas tarifdir. Dayandırmaq üçün başqa tarifə keçmək lazımdır.",
                      "source": acc["tariff"], "extra": "GEN-02", "yours": True})
    for p in acc["packs"]:
        if p["auto_renew"]:
            name, price, days = PACKS[p["pack_id"]]
            weekly = p["pack_id"] == "NET-09"
            items.append({"name": f"{name}nin yenilənməsi", "price_q": price, "period": f"{days} gündə bir",
                          "stop": sms("2525", "2000-" if weekly else "AY-"), "note": "",
                          "source": p["pack_id"], "extra": "NET-10" if weekly else "NET-07", "yours": True})
    return items


def find(acc, amount_q, period):
    """Совпадения по точной сумме. Сначала то, что есть у самого клиента."""
    found = [i for i in own_renewals(acc) if i["price_q"] == amount_q]
    same = [s for s in SERVICES if s[1] == amount_q]
    same = [s for s in same if s[2] == period] or same  # период помогает, но не обязателен
    for name, price, per, stop, source in same:
        found.append({"name": name, "price_q": price, "period": PERIOD[per], "stop": stop, "source": source,
                      "note": "" if stop else "Birdəfəlik ödənişdir, abunəlik deyil.", "yours": False})
    return found


def stop_text(item):
    stop = item["stop"]
    if not stop:
        return item["note"]
    if isinstance(stop, str):
        return f"Dayandırmaq üçün {stop} yığın."
    return f"Dayandırmaq üçün {stop['to']} nömrəsinə “{stop['text']}” göndərin."


def provider(message):
    low = message.replace("İ", "i").lower()
    for key, (name, number, source) in PROVIDERS.items():
        if re.search(rf"\b{key}", low):
            return f"{name} şirkətinin bütün xidmətlərini dayandırmaq üçün {number} nömrəsinə “STOP” göndərin. ", [source]
    return "", []


def explain(acc, amount_q, period, message=""):
    """Возвращает текст, источники и карточку."""
    stop_all, named = provider(message)
    own = own_renewals(acc)
    if not amount_q:
        known = "; ".join(f"{i['name']}, {i['period']} {money(i['price_q'])}" for i in own)
        text = f"Hesabınızda avtomatik yenilənir: {known}. " if known else ""
        return (text + stop_all + "Hər dəfə nə qədər tutulur və bu, hər gün, yoxsa ayda bir dəfə baş verir? "
                "Məbləği yazın, uyğun xidməti tapım.", named + [i["source"] for i in own], None)

    often = {DAY: "gündə ", MONTH: "ayda "}.get(period, "")
    operator = f"Salam. Balansımdan {often}{money(amount_q)} tutulur. "
    items = find(acc, amount_q, period)
    if not items:
        operator += "Aktiv abunəliklərimi yoxlayın və tutulmanın səbəbini bildirin."
        return (f"{money(amount_q)} məbləği bildiyim xidmətlərin heç birinin qiyməti ilə üst-üstə düşmür, "
                f"ona görə səbəbi təxmin etmirəm. {stop_all}Onlayn dəstəkdə “Operator” yazın və bu mətni göndərin: "
                f"“{operator}”", named + ["SUP-01"], {"type": "charges", "items": [], "operator": operator})

    operator += (f"Ehtimal: {', '.join(i['name'] for i in items)}. "
                 "Bu xidmətlərin aktiv olub-olmadığını yoxlayın və razılıq vermədiyimi dayandırın.")
    lines = "\n".join(f"• {i['name']}: {i['period']} {money(i['price_q'])}. {stop_text(i)}" for i in items)
    sources = [x for i in items for x in (i["source"], i.get("extra")) if x]
    return (f"Bu məbləğə uyğun gələn xidmətlər var.\n{lines}\nTutulmaların tarixçəsini görmürəm, ona görə bu, ehtimaldır. "
            f"{stop_all}Əmin deyilsinizsə, onlayn dəstəkdə “Operator” yazıb dəqiqləşdirin.",
            list(dict.fromkeys(named + sources + ["SUP-01"])),
            {"type": "charges", "items": [i | {"how": stop_text(i)} for i in items], "operator": operator})
