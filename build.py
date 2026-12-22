"""Check the data files and combine them into data/site-data.js for index.html.

Run this after editing data/places.json or data/stops.json:  python3 build.py
"""
import json
import pathlib
import sys

root = pathlib.Path(__file__).parent
places = json.loads((root / "data/places.json").read_text(encoding="utf-8"))
stops = json.loads((root / "data/stops.json").read_text(encoding="utf-8"))["stops"]

events = {e["id"]: e for e in places["events"]}
problems = []


def need(kind, key, table, where):
    if key not in table:
        problems.append(f"{where}: unknown {kind} '{key}'")


for e in events.values():
    need("place", e["place"], places["places"], e["id"])
    for p in e["people"]:
        need("person", p, places["people"], e["id"])
    for s in e["sources"]:
        need("source", s, places["sources"], e["id"])

shown, item_ids = set(), set()
for stop in stops:
    for e in stop["events"]:
        need("event", e, events, stop["id"])
        shown.add(e)
    for e in stop.get("pins", []):
        need("event", e, events, stop["id"])
    for leg in stop.get("legs", []):
        for p in leg[:2]:
            need("place", p, places["places"], stop["id"])
    for p in stop.get("frame", []):
        need("place", p, places["places"], stop["id"])
    for item in stop["items"]:
        if item["id"] in item_ids:
            problems.append(f"{stop['id']}: item id '{item['id']}' used twice")
        item_ids.add(item["id"])
        if isinstance(item["at"], str):
            need("place", item["at"], places["places"], item["id"])
        for s in item["sources"]:
            need("source", s, places["sources"], item["id"])
        if "crop" in item:
            page = root / f"records/1914-darke-county-p{item['crop']['page']}.jpg"
            if not page.exists():
                problems.append(f"{item['id']}: missing {page.name}")

for e in events.keys() - shown:
    problems.append(f"places.json: '{e}' is not on any stop")

if problems:
    sys.exit("\n".join(problems))

out = "// Made by build.py. Edit places.json or stops.json instead.\nwindow.FAMILY = "
out += json.dumps({**places, "stops": stops}, ensure_ascii=False) + ";\n"
(root / "data/site-data.js").write_text(out, encoding="utf-8")
print(f"{len(stops)} stops, {len(events)} places by year, {len(item_ids)} objects")
