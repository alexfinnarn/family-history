"""Make one sealed folder per run: the packet, its scans and, with --guide, the starter kit's research skill.

Usage: python3 research/evals/round-2/prepare.py OUT_FOLDER RUN_ID... [--guide PATH_TO_STARTER_KIT]
"""
import argparse, shutil
from pathlib import Path

here = Path(__file__).resolve().parent
records = here.parents[1] / "records"
SCANS = {
    "a1.jpg": "1893-brady-obituary.jpg",
    "b2.jpg": "1917-greenville-journal-license.jpg",
    "f1.jpg": "1950-census-lephart.jpg",
    "g1.jpg": "1961-alice-clawson-103.jpg",
    "g2.jpg": "1962-obituary-alice-clawson.jpg",
}
GUIDE = [".agents/skills/family-research/SKILL.md", "docs/first-record.md"]

args = argparse.ArgumentParser()
args.add_argument("out", type=Path)
args.add_argument("runs", nargs="+")
args.add_argument("--guide", type=Path)
args = args.parse_args()
for run in args.runs:
    folder = args.out / run
    (folder / "scans").mkdir(parents=True)  # stops if the folder is already there
    shutil.copy(here / "cases.md", folder / "cases.md")
    for name, record in SCANS.items():
        shutil.copy(records / record, folder / "scans" / name)
    for path in GUIDE if args.guide else []:
        (folder / path).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(args.guide / path, folder / path)
    print(folder)
