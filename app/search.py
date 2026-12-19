"""Поиск по базе знаний (RAG): находим разделы, которые ближе всего к вопросу клиента.

Метод BM25: редкие слова важнее частых, короткий точный раздел важнее длинного.
Слова сравниваем по первым 5 буквам, потому что в азербайджанском много окончаний:
paket, paketi, paketimin -> paket.
"""
import math
import re
import unicodedata
from collections import Counter

from app.kb import KB

LATIN = str.maketrans("əğıöşüç", "egiosuc")   # чтобы находить и «gunluk», и «günlük»
STOP = {"de", "da", "bir", "ve", "ne", "ucun", "bu", "ki", "mi", "men", "ile", "var", "hem", "o", "necə", "nece"}
# Слова клиентов -> слова базы знаний
SYNONYMS = {"pul": "vesait", "xaric": "rominq", "olke": "rominq", "qosul": "aktiv", "heftelik": "hefte", "stop": "dayandir",
            "legv": "dayandir", "yuklen": "yuklem", "operator": "destek", "bagli": "birterefli", "acmaq": "berpa"}


def words(text):
    text = unicodedata.normalize("NFKC", text.replace("İ", "i").replace("I", "ı")).lower().translate(LATIN)
    found = [w for w in re.findall(r"\w+", text) if w not in STOP]
    extra = [new for w in found for old, new in SYNONYMS.items() if w.startswith(old)]
    return [w[:5] for w in found + extra]


DOCS = {sid: Counter(words(f"{r['title']} {r['title']} {r['topic']} {r['text']}")) for sid, r in KB.items()}
DF = Counter(w for doc in DOCS.values() for w in doc)
AVG = sum(sum(d.values()) for d in DOCS.values()) / len(DOCS)


def search(question, k=6):
    """Коды k самых подходящих разделов."""
    query = set(words(question))
    scores = {}
    for sid, doc in DOCS.items():
        length = sum(doc.values())
        score = sum(math.log(1 + (len(DOCS) - DF[w] + 0.5) / (DF[w] + 0.5)) * doc[w] * 2.2
                    / (doc[w] + 1.2 * (0.25 + 0.75 * length / AVG)) for w in query if w in doc)
        if score:
            scores[sid] = score
    return sorted(scores, key=scores.get, reverse=True)[:k]
