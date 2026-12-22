"""Run both build phases: Phase 1 (archive) then Phase 2 (site).

Run this after editing files in archive/ or narrative/:
    python3 build.py
"""
import pathlib
import subprocess
import sys

root = pathlib.Path(__file__).resolve().parent
for script in ("build/build_archive.py", "build/build_site.py"):
    res = subprocess.run([sys.executable, str(root / script)], cwd=root)
    if res.returncode != 0:
        sys.exit(res.returncode)
