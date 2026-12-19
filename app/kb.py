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


KB = load("core", "policy")
KB_TEXT = "\n".join(f"[{r['source_id']}] {r['title']}: {r['text']}" for r in KB.values())