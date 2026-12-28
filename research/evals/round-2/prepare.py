"""Make one sealed folder per run: the packet, its scans and, with --guide, the starter kit's research skill.

Usage: python3 research/evals/round-2/prepare.py OUT_FOLDER RUN_ID... [--guide PATH_TO_STARTER_KIT]
"""
import argparse, shutil, subprocess
from pathlib import Path

here = Path(__file__).resolve().parent
repo_root = here.parents[2].resolve()
records = here.parents[1] / "records"
SCANS = {
    "a1.jpg": "1893-brady-obituary.jpg",
    "b2.jpg": "1917-greenville-journal-license.jpg",
    "f1.jpg": "1950-census-lephart.jpg",
    "g1.jpg": "1961-alice-clawson-103.jpg",
    "g2.jpg": "1962-obituary-alice-clawson.jpg",
}
GUIDE = [".agents/skills/family-research/SKILL.md", "docs/first-record.md"]


def is_outside(path: Path) -> bool:
    return not path.resolve().is_relative_to(repo_root)


args = argparse.ArgumentParser()
args.add_argument("out", type=Path)
args.add_argument("runs", nargs="+")
args.add_argument("--guide", type=Path)
args = args.parse_args()
if not is_outside(args.out):
    raise SystemExit("Choose a folder outside this repository, so the model can't read the rubric or archive.")
for run in args.runs:
    if not is_outside(args.out / run):
        raise SystemExit("Choose a folder outside this repository, so the model can't read the rubric or archive.")
if args.guide:
    missing = [path for path in GUIDE if not (args.guide / path).is_file()]
    if missing:
        raise SystemExit(f"Missing guide file(s) in {args.guide}: {', '.join(missing)}")
    rev = subprocess.run(["git", "-C", str(args.guide), "rev-parse", "--short", "HEAD"], capture_output=True, text=True)
    if rev.returncode == 0:
        status = subprocess.run(["git", "-C", str(args.guide), "status", "--porcelain"], capture_output=True, text=True)
        suffix = " (dirty)" if status.returncode == 0 and status.stdout.strip() else ""
        print(f"guide commit: {rev.stdout.strip()}{suffix}")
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
