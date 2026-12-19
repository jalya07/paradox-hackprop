"""Качество поиска без ИИ: нашёлся ли нужный раздел.  python test_search.py"""
import json

from app.search import search
from test_hard import CASES as HARD
from test_quality import CASES as MAIN

rows = [(t, s) for c in MAIN + HARD for t, _, src, _ in c[2] for s in src]
for case in json.load(open("public.json", encoding="utf-8")):
    rows += [(t["message"], "/".join(group)) for t in case["turns"] for group in t["sources"]]
for k in (3, 6, 10):
    hit = [bool(set(s.split("/")) & set(search(t, k))) for t, s in rows]
    print(f"top-{k}: {sum(hit)}/{len(hit)} = {sum(hit) / len(hit):.0%}")
print("\nНе нашлись в top-10:")
for t, s in rows:
    if not set(s.split("/")) & set(search(t, 10)):
        print(f"  {s}: {t}  ->  {search(t, 4)}")
