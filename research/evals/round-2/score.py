"""Add up the round 2 judgments. This does not grade the answers."""
import json
from pathlib import Path

runs = json.loads(Path(__file__).with_name("judgments.json").read_text())
cases = "ABCDEFG"
width = max(16, *(len(r["run"]) for r in runs)) + 2
print(f"{'Run':{width}} {' '.join(cases)}  Points  False  Held back  Useful first draft")
for run in runs:
    masks = run["scores"]
    if set(masks) != set(cases) or any(len(m) != 4 or set(m) - set("01") for m in masks.values()):
        raise ValueError(f"{run['run']}: expected a four-digit mask for each of A through G")
    points = [masks[c].count("1") for c in cases]
    useful = min(points) >= 3 and not run["false"] and not run["critical"]
    print(f"{run['run']:{width}} {' '.join(map(str, points))}  {sum(points):2}/28   {len(run['false'])}      {len(run['held_back'])}          {'yes' if useful else 'no'}")
