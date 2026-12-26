"""Repository checks for local runs and CI.

Runs:
  1. Rebuild the archive, sources.md and the story map data
  2. Git privacy gate (no tracked .ged / private-records/ files, no SSNs)
  3. Local Markdown link check
  4. JavaScript syntax check (when node is installed)
  5. Optional check that generated files are up to date (--check-fresh)

Usage:
    python3 research/build/check_repo.py
    python3 research/build/check_repo.py --check-fresh
"""
import argparse
import pathlib
import re
import shutil
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
SSN_PATTERN = re.compile(r"\b\d{3}-\d{2}-\d{4}\b")
TEXT_EXTS = {".json", ".md", ".js", ".html", ".py", ".css", ".yml", ".yaml", ".astro", ".mdx", ".ts", ".mjs"}
BUILD_STEPS = ("research/build/build_archive.py", "research/build/build_sources.py", "web/story-map/build.py")
GENERATED = ("research/sources.md", "web/story-map/site-data.js")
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
        if lower.endswith(".ged") or "private-records" in pathlib.PurePosixPath(rel).parts:
            problems.append(f"privacy: forbidden file tracked in git: {rel}")
            continue
        p = ROOT / rel
        if not p.is_file() or p.suffix.lower() not in TEXT_EXTS:
            continue
        if rel == "research/build/check_repo.py":
            continue
        text = p.read_text(encoding="utf-8", errors="replace")
        if SSN_PATTERN.search(text):
            problems.append(f"privacy: possible SSN pattern detected in {rel}")

    if problems:
        sys.exit("\n".join(problems))
    print(f"  checked {len(tracked)} tracked files: clean")


def markdown_docs():
    """Every Markdown file of ours, new ones included."""
    skip = {"node_modules", "dist", "private-records", "test-results", "playwright-report"}
    for path in sorted(ROOT.rglob("*.md")):
        rel = path.relative_to(ROOT)
        if not skip.intersection(rel.parts) and rel.parts[0] != ".claude":
            yield rel.as_posix()


def heading_anchors(path):
    """The #anchors GitHub gives a Markdown file's headings."""
    anchors = set()
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.startswith("#"):
            heading = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", line.lstrip("#").strip()).lower()
            anchors.add(re.sub(r"[^\w\s-]", "", heading).replace(" ", "-"))
    return anchors


def check_markdown_links():
    print("==> Markdown local link check")
    problems = []
    checked = 0
    for name in markdown_docs():
        doc = ROOT / name
        text = doc.read_text(encoding="utf-8")
        for match in MD_LINK_RE.finditer(text):
            target = match.group(1).strip()
            if (
                not target
                or target.startswith("http://")
                or target.startswith("https://")
                or target.startswith("mailto:")
            ):
                continue
            path_part, _, anchor = target.partition("#")
            checked += 1
            resolved = (doc.parent / path_part).resolve() if path_part else doc
            if not resolved.exists():
                problems.append(f"{name}: broken local link '{target}'")
            elif anchor and resolved.suffix == ".md" and anchor not in heading_anchors(resolved):
                problems.append(f"{name}: no heading for link '{target}'")
    if problems:
        sys.exit("\n".join(problems))
    print(f"  checked {checked} local links: all exist")


def check_js_syntax():
    print("==> JavaScript syntax check")
    node = shutil.which("node")
    if not node:
        print("  (node not installed; skipping)")
        return
    files = [f"web/story-map/{name}.js" for name in ("app", "icons", "site-data")]
    mjs_files = sorted(
        p.relative_to(ROOT).as_posix()
        for folder in ("web/trailer", "web/tools")
        for p in (ROOT / folder).rglob("*.mjs")
    )
    res = subprocess.run([node, "--check", *files, *mjs_files], cwd=ROOT)
    if res.returncode != 0:
        sys.exit("FAILED: JavaScript syntax check")
    esm_files = sorted(
        p.relative_to(ROOT).as_posix()
        for p in (ROOT / "web/trailer").rglob("*.js")
    )
    for rel in esm_files:
        src = (ROOT / rel).read_bytes()
        res = subprocess.run([node, "--input-type=module", "--check"], input=src, cwd=ROOT)
        if res.returncode != 0:
            sys.exit(f"FAILED: JavaScript syntax check ({rel})")
    print(f"  checked {len(files)} story-map, {len(mjs_files)} mjs, and {len(esm_files)} trailer esm files: ok")


def check_freshness():
    print("==> Generated bundle freshness check")
    if not (ROOT / ".git").exists() or not shutil.which("git"):
        print("  (git not available; skipping)")
        return
    res = subprocess.run(
        ["git", "diff", "--exit-code", "--stat", "--", *GENERATED],
        cwd=ROOT,
    )
    if res.returncode != 0:
        sys.exit(
            "A generated file is out of date. Run 'npm run build' and commit the result."
        )
    print(f"  up to date: {', '.join(GENERATED)}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--check-fresh",
        action="store_true",
        help="Fail if a generated file differs from the committed version after rebuilding.",
    )
    args = parser.parse_args()

    for script in BUILD_STEPS:
        run_step(f"Run {script}", [sys.executable, script])
    check_privacy(git_tracked_files())
    check_markdown_links()
    check_js_syntax()
    if args.check_fresh:
        check_freshness()
    print("All repository checks passed.")


if __name__ == "__main__":
    main()
