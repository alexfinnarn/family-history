"""Check the genealogy archive and build dist/archive.json, which the website reads.

Usage:
    python3 research/build/build_archive.py
"""
import json
import pathlib
import re
import sys

from build_sources import GROUPS

RESEARCH = pathlib.Path(__file__).resolve().parent.parent
ROOT = RESEARCH.parent
ARCHIVE_DIR = RESEARCH / "archive"
DIST_DIR = ROOT / "dist"

VALID_CONFIDENCE = {"record", "published", "family account", "family memory", "inferred"}
SSN_PATTERN = re.compile(r"\b\d{3}-\d{2}-\d{4}\b")
EXACT_DATE_PATTERN = re.compile(r"^\d{4}-\d{2}-\d{2}$")
YEAR_PATTERN = re.compile(r"^(\d{4})")


def year_of(value):
    if not isinstance(value, str):
        return None
    m = YEAR_PATTERN.match(value)
    return int(m.group(1)) if m else None


def load_json(name):
    path = ARCHIVE_DIR / name
    return json.loads(path.read_text(encoding="utf-8"))


def main():
    people = load_json("people.json")
    places = load_json("places.json")
    sources = load_json("sources.json")
    events = load_json("events.json")
    leads = load_json("leads.json")

    problems = []

    def need(kind, key, table, where):
        if key not in table:
            problems.append(f"{where}: unknown {kind} '{key}'")

    # Validate place coordinate bounds.
    for place_id, place in places.items():
        lat = place.get("lat")
        lng = place.get("lng")
        if not isinstance(lat, (int, float)) or not (-90 <= lat <= 90):
            problems.append(f"places.json '{place_id}': invalid lat '{lat}' (expected -90..90)")
        if not isinstance(lng, (int, float)) or not (-180 <= lng <= 180):
            problems.append(f"places.json '{place_id}': invalid lng '{lng}' (expected -180..180)")

    # Validate person links, chronological sanity, and living privacy rule.
    for pid, p in people.items():
        if "family" not in p:
            problems.append(f"people.json '{pid}': missing 'family'")
        for parent in p.get("parents", []):
            need("person (parent)", parent, people, f"people.json '{pid}'")
            if parent in people:
                py = year_of(people[parent].get("born"))
                cy = year_of(p.get("born"))
                if py is not None and cy is not None:
                    age = cy - py
                    if age < 12 or age > 70:
                        problems.append(
                            f"people.json '{pid}': implausible parent age {age} "
                            f"for '{parent}' (b. {py}) -> '{pid}' (b. {cy})"
                        )
        for spouse in p.get("spouses", []):
            need("person (spouse)", spouse, people, f"people.json '{pid}'")
        for other in p.get("likelySame", []):
            need("person (likelySame)", other, people, f"people.json '{pid}'")
            if other == pid:
                problems.append(f"people.json '{pid}': cannot list itself in 'likelySame'")
            elif other in people and pid not in people[other].get("likelySame", []):
                problems.append(f"people.json '{pid}': '{other}' doesn't list '{pid}' in its 'likelySame'")
        by = year_of(p.get("born"))
        dy = year_of(p.get("died"))
        if by is not None and dy is not None and by > dy:
            problems.append(f"people.json '{pid}': born ({by}) is after died ({dy})")
        if p.get("living") is True:
            for field in ("born", "died"):
                val = p.get(field)
                if isinstance(val, str) and EXACT_DATE_PATTERN.match(val):
                    problems.append(
                        f"privacy: living person '{pid}' has exact date in '{field}': {val}"
                    )

    # Validate sources and local files.
    for sid, s in sources.items():
        if "title" not in s:
            problems.append(f"sources.json '{sid}': missing 'title'")
        if s.get("group") not in GROUPS:
            problems.append(f"sources.json '{sid}': unknown group '{s.get('group')}'")
        for file in s.get("files", []):
            if not file.get("caption"):
                problems.append(f"sources.json '{sid}': '{file['path']}' has no caption")
            if not (RESEARCH / file["path"]).exists():
                problems.append(f"sources.json '{sid}': missing local file '{file['path']}'")
        if "file" in s:
            problems.append(f"sources.json '{sid}': use 'files', a list, instead of 'file'")

    # Every saved record belongs to a source, so none is lost track of.
    listed = {file["path"] for s in sources.values() for file in s.get("files", [])}
    for path in sorted((RESEARCH / "records").iterdir()):
        if not path.name.startswith(".") and f"records/{path.name}" not in listed:
            problems.append(f"records/{path.name}: not listed in the 'files' of any source")

    # Validate events (intentionally decoupled from map stops).
    seen_events = set()
    for e in events:
        eid = e.get("id", "<missing-id>")
        if eid in seen_events:
            problems.append(f"events.json: duplicate event id '{eid}'")
        seen_events.add(eid)

        need("place", e.get("place"), places, f"events.json '{eid}'")
        for pid in e.get("people", []):
            need("person", pid, people, f"events.json '{eid}'")
            if people.get(pid, {}).get("living") is True:
                for field in ("from", "to"):
                    val = e.get(field)
                    if isinstance(val, str) and EXACT_DATE_PATTERN.match(val):
                        problems.append(
                            f"privacy: event '{eid}' exposes exact date '{val}' for living person '{pid}'"
                        )
        for sid in e.get("sources", []):
            need("source", sid, sources, f"events.json '{eid}'")

        conf = e.get("confidence")
        if conf not in VALID_CONFIDENCE:
            problems.append(f"events.json '{eid}': invalid confidence '{conf}'")

        ev_from = e.get("from")
        ev_to = e.get("to")
        if ev_from and ev_to:
            fy, ty = year_of(ev_from), year_of(ev_to)
            if fy is not None and ty is not None and fy > ty:
                problems.append(f"events.json '{eid}': 'from' ({ev_from}) is after 'to' ({ev_to})")
            elif (
                isinstance(ev_from, str)
                and isinstance(ev_to, str)
                and EXACT_DATE_PATTERN.match(ev_from)
                and EXACT_DATE_PATTERN.match(ev_to)
                and ev_from > ev_to
            ):
                problems.append(f"events.json '{eid}': 'from' ({ev_from}) is after 'to' ({ev_to})")

    # Validate unique lead ids.
    seen_leads = set()
    for lead in leads:
        lid = lead.get("id", "<missing-id>")
        if lid in seen_leads:
            problems.append(f"leads.json: duplicate lead id '{lid}'")
        seen_leads.add(lid)

    # Privacy scan: reject SSN patterns anywhere in archive/*.json.
    for path in sorted(ARCHIVE_DIR.glob("*.json")):
        text = path.read_text(encoding="utf-8")
        if SSN_PATTERN.search(text):
            problems.append(f"privacy: possible SSN detected in archive/{path.name}")

    if problems:
        sys.exit("\n".join(problems))

    # Write compiled archive (leads stay in archive/leads.json, not in published bundle).
    DIST_DIR.mkdir(parents=True, exist_ok=True)
    archive = {
        "people": people,
        "places": places,
        "sources": sources,
        "events": events,
        "meta": {
            "peopleCount": len(people),
            "placesCount": len(places),
            "sourcesCount": len(sources),
            "eventsCount": len(events),
            "openLeadsCount": sum(1 for l in leads if l.get("status") == "open"),
        },
    }
    out_path = DIST_DIR / "archive.json"
    out_path.write_text(json.dumps(archive, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Coverage summary by family.
    families = sorted({p["family"] for p in people.values()})
    print(
        f"Archive built -> {out_path.relative_to(ROOT)}: "
        f"{len(people)} people, {len(places)} places, {len(sources)} sources, "
        f"{len(events)} events, {archive['meta']['openLeadsCount']} open leads"
    )
    for fam in families:
        fam_people = {pid for pid, p in people.items() if p["family"] == fam}
        fam_events = [e for e in events if any(pid in fam_people for pid in e["people"])]
        years = []
        for e in fam_events:
            if e.get("from"):
                m = re.match(r"^(\d{4})", e["from"])
                if m:
                    years.append(int(m.group(1)))
        fam_leads = sum(1 for l in leads if l.get("family") == fam and l.get("status") == "open")
        earliest = str(min(years)) if years else "undated"
        print(
            f"  {fam:<9} {len(fam_people):2d} people, {len(fam_events):2d} events, "
            f"earliest {earliest:<7}, {fam_leads} open leads"
        )


if __name__ == "__main__":
    main()
