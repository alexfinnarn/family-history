"""Summarize manual judgments. This does not grade natural language."""
import json
from pathlib import Path

runs = json.loads(Path(__file__).with_name("judgments.json").read_text())
cases = "ABCDE"
print("ID   Model           Variant    A B C D E   Points   First draft")
for run in runs:
    if set(run["scores"]) != set(cases) or not set(run["critical"]).issubset(cases):
        raise ValueError("Expected cases A through E and valid critical flags")
    scores = []
    for case in cases:
        mask = run["scores"][case]
        if len(mask) != 4 or set(mask) - set("01"):
            raise ValueError(f"Invalid mask for {case}")
        scores.append(mask.count("1"))
    passed = sum(scores) >= 16 and min(scores) >= 3 and not run["critical"]
    print(f"{run['run']:4} {run['model']:15} {run['variant']:10}", *scores, f"  {sum(scores):2}/20    {'pass' if passed else 'review'}")
