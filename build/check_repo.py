"""Repository checks for local runs and CI.

Runs:
  1. Two-phase build (python3 build.py)
  2. Git privacy gate (no tracked .ged / private-records/ files, no SSNs)
  3. Local Markdown link check
  4. JavaScript syntax check (when node is installed)
  5. Optional generated-bundle freshness check (--check-fresh)

Usage:
    python3 build/check_repo.py
    python3 build/check_repo.py --check-fresh
"""
import argparse
import pathlib
import re
import shutil
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SSN_PATTERN = re.compile(r"\b\d{3}-\d{2}-\d{4}\b")
TEXT_EXTS = {".json", ".md", ".js", ".html", ".py", ".css", ".yml", ".yaml", ".astro", ".mdx", ".ts", ".mjs"}
MD_DOCS = ("README.md", "WORKFLOW.md", "story.md", "sources.md", "research-log.md")
MD_LINK_RE = re.compile(r"\]\(([^)]+)\)")


def run_step(label, cmd):
    print(f"==> {label}")
    res = subprocess.run(cmd, cwd=ROOT)
    if res.returncode != 0:
        sys.exit(f"FAILED: {label}")


def git_tracked_files():
    if not (ROOT / ".git").exists() or not shutil.which("git"):
        return None
    res = subprocess.run(
        ["git", "ls-files"],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=True,
    )
    return [line.strip() for line in res.stdout.splitlines() if line.strip()]


def check_privacy(tracked):
    print("==> Privacy gate")
    problems = []
    if tracked is None:
        print("  (git not available; skipping tracked-file check)")
        return

    for rel in tracked:
        lower = rel.lower()
        if lower.endswith(".ged") or rel.startswith("private-records/"):
            problems.append(f"privacy: forbidden file tracked in git: {rel}")
            continue
        p = ROOT / rel
        if not p.is_file() or p.suffix.lower() not in TEXT_EXTS:
            continue
        if rel == "build/check_repo.py":
            continue
        text = p.read_text(encoding="utf-8", errors="replace")
        if SSN_PATTERN.search(text):
            problems.append(f"privacy: possible SSN pattern detected in {rel}")

    if problems:
        sys.exit("\n".join(problems))
    print(f"  checked {len(tracked)} tracked files: clean")


def check_markdown_links():
    print("==> Markdown local link check")
    problems = []
    checked = 0
    for name in MD_DOCS:
        doc = ROOT / name
        if not doc.exists():
            continue
        text = doc.read_text(encoding="utf-8")
        for match in MD_LINK_RE.finditer(text):
            target = match.group(1).strip()
            if (
                not target
                or target.startswith("#")
                or target.startswith("http://")
                or target.startswith("https://")
                or target.startswith("mailto:")
            ):
                continue
            path_part = target.split("#", 1)[0]
            if not path_part:
                continue
            checked += 1
            resolved = (doc.parent / path_part).resolve()
            if not resolved.exists():
                problems.append(f"{name}: broken local link '{target}'")
    if problems:
        sys.exit("\n".join(problems))
    print(f"  checked {checked} local links: all exist")


def check_js_syntax():
    print("==> JavaScript syntax check")
    node = shutil.which("node")
    if not node:
        print("  (node not installed; skipping)")
        return
    files = ["site/app.js", "site/icons.js", "site/site-data.js"]
    res = subprocess.run([node, "--check", *files], cwd=ROOT)
    if res.returncode != 0:
        sys.exit("FAILED: JavaScript syntax check")
    print(f"  checked {', '.join(files)}: ok")


def check_freshness():
    print("==> Generated bundle freshness check")
    if not (ROOT / ".git").exists() or not shutil.which("git"):
        print("  (git not available; skipping)")
        return
    res = subprocess.run(
        ["git", "diff", "--exit-code", "--", "site/site-data.js"],
        cwd=ROOT,
    )
    if res.returncode != 0:
        sys.exit(
            "site/site-data.js is out of date. Run 'python3 build.py' and commit the updated file."
        )
    print("  site/site-data.js is up to date")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--check-fresh",
        action="store_true",
        help="Fail if site/site-data.js differs from the committed version after rebuilding.",
    )
    args = parser.parse_args()

    run_step("Two-phase build", [sys.executable, "build.py"])
    check_privacy(git_tracked_files())
    check_markdown_links()
    check_js_syntax()
    if args.check_fresh:
        check_freshness()
    print("All repository checks passed.")


if __name__ == "__main__":
    main()
