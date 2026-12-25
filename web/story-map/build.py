"""Combine dist/archive.json and stops.json into site-data.js for the story map.

Usage:
    python3 web/story-map/build.py
"""
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
ARCHIVE_PATH = ROOT / "dist" / "archive.json"
STOPS_PATH = HERE / "stops.json"
ICONS_PATH = HERE / "icons.js"
OUT_PATH = HERE / "site-data.js"
CHAPTERS = ROOT / "web" / "content" / "chapters"


def load_icon_names():
    if not ICONS_PATH.exists():
        return set()
    text = ICONS_PATH.read_text(encoding="utf-8")
    return set(re.findall(r"^\s+([a-z0-9_-]+):\s*`", text, flags=re.MULTILINE))


def load_chapter_titles():
    titles = {}
    for path in sorted(CHAPTERS.glob("*.mdx")):
        found = re.search(r"^title: (.+)$", path.read_text(encoding="utf-8"), flags=re.MULTILINE)
        if found:
            titles[path.stem] = found.group(1).strip().strip('"')
    return titles


def main():
    if not ARCHIVE_PATH.exists():
        sys.exit(
            "Missing dist/archive.json. Build the archive first:\n"
            "  python3 research/build/build_archive.py"
        )

    archive = json.loads(ARCHIVE_PATH.read_text(encoding="utf-8"))
    stops = json.loads(STOPS_PATH.read_text(encoding="utf-8"))["stops"]

    people = archive["people"]
    places = archive["places"]
    sources = archive["sources"]
    events = archive["events"]
    events_by_id = {e["id"]: e for e in events}

    problems = []
    chapters = load_chapter_titles()
    icon_names = load_icon_names()

    def need(kind, key, table, where):
        if key not in table:
            problems.append(f"{where}: unknown {kind} '{key}'")

    shown = set()
    item_ids = set()
    for stop in stops:
        sid = stop["id"]
        need("chapter", stop.get("chapter"), chapters, sid)
        for eid in stop.get("events", []):
            need("event", eid, events_by_id, sid)
            shown.add(eid)
        for eid in stop.get("pins", []):
            need("event", eid, events_by_id, sid)
        for leg in stop.get("legs", []):
            for pid in leg[:2]:
                need("place", pid, places, sid)
        for pid in stop.get("frame", []):
            need("place", pid, places, sid)
        for item in stop.get("items", []):
            iid = item["id"]
            if iid in item_ids:
                problems.append(f"{sid}: item id '{iid}' used twice")
            item_ids.add(iid)
            if isinstance(item.get("at"), str):
                need("place", item["at"], places, iid)
            if icon_names and item.get("icon") not in icon_names:
                problems.append(f"{iid}: unknown icon '{item.get('icon')}' (not in icons.js)")
            for src_id in item.get("sources", []):
                need("source", src_id, sources, iid)
            if "crop" in item:
                page = ROOT / f"research/records/1914-darke-county-p{item['crop']['page']}.jpg"
                if not page.exists():
                    problems.append(f"{iid}: missing {page.name}")

    if problems:
        sys.exit("\n".join(problems))

    payload = {
        "people": people,
        "places": places,
        "sources": sources,
        "events": events,
        "chapters": chapters,
        "stops": stops,
    }
    out = "// Made by web/story-map/build.py. Edit research/archive/ or stops.json instead.\nwindow.FAMILY = "
    out += json.dumps(payload, ensure_ascii=False) + ";\n"
    OUT_PATH.write_text(out, encoding="utf-8")

    archive_only = len(events_by_id) - len(shown)
    print(
        f"Site built -> {OUT_PATH.relative_to(ROOT)}: "
        f"{len(stops)} stops, {len(shown)} mapped events "
        f"({archive_only} archive-only), {len(item_ids)} objects"
    )


if __name__ == "__main__":
    main()
