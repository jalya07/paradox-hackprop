"""База знаний: читаем файлы организаторов один раз при запуске."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "kb" / "jsonl"


def load(*names):
    rows = {}
    for name in names:
        for line in (ROOT / f"{name}.jsonl").read_text(encoding="utf-8").splitlines():
            row = json.loads(line)
            rows[row["source_id"]] = row
    return rows


MAIN = load("core", "policy")
# Платные подписки из дополнительной базы: нужны для «Почему списали деньги?»
PAID = {k: r for k, r in load("optional").items() if k.startswith(("KIN-", "YAN-", "VAS-"))}
KB = MAIN | PAID


def as_text(rows):
    return "\n".join(f"[{r['source_id']}] {r['title']}: {r['text']}" for r in rows.values())


KB_TEXT = as_text(MAIN) + "\n\n## PAID SUBSCRIPTIONS (third-party services)\n" + as_text(PAID)
