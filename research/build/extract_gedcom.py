"""Safely inspect a GEDCOM 5.5.1 file without printing living details or SSNs.

Usage:
    python3 research/build/extract_gedcom.py "research/private-records/Your Tree.ged"

Outputs:
  1. Count of individuals (and how many are redacted as likely living).
  2. Primary-index sources & Ancestry APIDs attached to deceased individuals.
  3. Unsourced Ancestry Family Trees leads worth verifying.
  4. Structural anomalies (e.g. parent age < 14 or > 55 at child's birth,
     duplicate spouse names).
"""
import collections
import pathlib
import re
import sys

SSN_RE = re.compile(r"\b\d{3}-\d{2}-\d{4}\b")
YEAR_RE = re.compile(r"\b(1[5-9]\d{2}|20\d{2})\b")
LIVING_CUTOFF_YEAR = 1925


def year_of(date_str):
    if not date_str:
        return None
    m = YEAR_RE.search(date_str)
    return int(m.group(1)) if m else None


def scrub(text):
    if not text:
        return ""
    return SSN_RE.sub("[REDACTED-SSN]", text)


def parse_gedcom(path):
    """Parse GEDCOM lines into INDI, FAM, and SOUR record trees."""
    records = []
    stack = []

    for raw in pathlib.Path(path).read_text(encoding="utf-8-sig", errors="replace").splitlines():
        line = raw.rstrip()
        if not line:
            continue
        parts = line.split(" ", 2)
        if not parts[0].isdigit():
            continue
        level = int(parts[0])
        if len(parts) == 3 and parts[1].startswith("@") and parts[1].endswith("@"):
            node = {"level": level, "id": parts[1], "tag": parts[2], "val": "", "kids": []}
        elif len(parts) == 3:
            node = {"level": level, "id": None, "tag": parts[1], "val": parts[2], "kids": []}
        elif len(parts) == 2:
            node = {"level": level, "id": None, "tag": parts[1], "val": "", "kids": []}
        else:
            continue

        while stack and stack[-1]["level"] >= level:
            stack.pop()
        if stack:
            stack[-1]["kids"].append(node)
        else:
            records.append(node)
        stack.append(node)

    indis, fams, sours = {}, {}, {}
    for r in records:
        if r["tag"] == "INDI" and r["id"]:
            indis[r["id"]] = r
        elif r["tag"] == "FAM" and r["id"]:
            fams[r["id"]] = r
        elif r["tag"] == "SOUR" and r["id"]:
            sours[r["id"]] = r
    return indis, fams, sours


def first_kid(node, tag):
    for k in node["kids"]:
        if k["tag"] == tag:
            return k
    return None


def kids_of(node, tag):
    return [k for k in node["kids"] if k["tag"] == tag]


def summarize_person(node):
    name_node = first_kid(node, "NAME")
    name = name_node["val"].replace("/", "").strip() if name_node else "(unnamed)"
    birt = first_kid(node, "BIRT")
    deat = first_kid(node, "DEAT")
    bdate = first_kid(birt, "DATE")["val"] if birt and first_kid(birt, "DATE") else ""
    bplac = first_kid(birt, "PLAC")["val"] if birt and first_kid(birt, "PLAC") else ""
    ddate = first_kid(deat, "DATE")["val"] if deat and first_kid(deat, "DATE") else ""
    dplac = first_kid(deat, "PLAC")["val"] if deat and first_kid(deat, "PLAC") else ""
    sours = []
    for s in kids_of(node, "SOUR"):
        page = first_kid(s, "PAGE")["val"] if first_kid(s, "PAGE") else ""
        apid = first_kid(s, "_APID")["val"] if first_kid(s, "_APID") else ""
        sours.append({"ref": s["val"], "page": scrub(page), "apid": apid})
    return {
        "id": node["id"],
        "name": name,
        "has_deat": deat is not None,
        "bdate": bdate,
        "bplac": bplac,
        "byear": year_of(bdate),
        "ddate": ddate,
        "dplac": dplac,
        "dyear": year_of(ddate),
        "sours": sours,
        "famc": [k["val"] for k in kids_of(node, "FAMC")],
        "fams": [k["val"] for k in kids_of(node, "FAMS")],
    }


def is_likely_living(person, people_by_id, fams):
    if person["has_deat"]:
        return False
    if person["byear"] is not None:
        return person["byear"] > LIVING_CUTOFF_YEAR
    # Undated person: treat as living if any parent is likely living.
    for fid in person["famc"]:
        fam = fams.get(fid)
        if not fam:
            continue
        for role in ("HUSB", "WIFE"):
            ref = first_kid(fam, role)
            if ref and ref["val"] in people_by_id:
                parent = people_by_id[ref["val"]]
                if not parent["has_deat"] and parent["byear"] and parent["byear"] > LIVING_CUTOFF_YEAR - 25:
                    return True
    return False


def main():
    if len(sys.argv) != 2:
        sys.exit("Usage: python3 research/build/extract_gedcom.py <path-to-file.ged>")
    path = pathlib.Path(sys.argv[1])
    if not path.exists():
        sys.exit(f"File not found: {path}")

    indis, fams, sours = parse_gedcom(path)
    sour_titles = {}
    for sid, s in sours.items():
        titl = first_kid(s, "TITL")
        sour_titles[sid] = scrub(titl["val"]) if titl else sid

    people = {pid: summarize_person(node) for pid, node in indis.items()}
    living_ids = {pid for pid, p in people.items() if is_likely_living(p, people, fams)}

    print(f"GEDCOM summary: {path.name}")
    print(f"  Individuals: {len(people)} total ({len(living_ids)} redacted as likely living)")
    print(f"  Families:    {len(fams)}")
    print(f"  Sources:     {len(sours)}")
    print()

    print("== Primary-index records (deceased individuals only) ==")
    found_primary = 0
    for pid, p in people.items():
        if pid in living_ids:
            continue
        primary = [
            s for s in p["sours"]
            if "ancestry family trees" not in sour_titles.get(s["ref"], "").lower()
        ]
        if primary:
            found_primary += 1
            print(f"- {p['name']} (b. {p['bdate'] or '?'}, d. {p['ddate'] or '?'})")
            for s in primary:
                title = sour_titles.get(s["ref"], s["ref"])
                bits = [title]
                if s["apid"]:
                    bits.append(f"APID {s['apid']}")
                if s["page"] and s["page"].strip(" ;:,"):
                    bits.append(s["page"])
                print(f"    * {' | '.join(bits)}")
    if not found_primary:
        print("  (none)")
    print()

    print("== Unsourced Ancestry Family Trees leads (deceased only) ==")
    found_leads = 0
    for pid, p in people.items():
        if pid in living_ids:
            continue
        tree_sours = [
            s for s in p["sours"]
            if "ancestry family trees" in sour_titles.get(s["ref"], "").lower()
        ]
        primary = [
            s for s in p["sours"]
            if "ancestry family trees" not in sour_titles.get(s["ref"], "").lower()
        ]
        if tree_sours and not primary:
            found_leads += 1
            apids = ", ".join(sorted({s["apid"] for s in tree_sours if s["apid"]}))
            extra = f" [APID: {apids}]" if apids else ""
            print(
                f"- {p['name']} | b. {p['bdate'] or '?'} ({p['bplac'] or '?'}) "
                f"| d. {p['ddate'] or '?'} ({p['dplac'] or '?'}){extra}"
            )
    if not found_leads:
        print("  (none)")
    print()

    print("== Structural anomalies ==")
    anomalies = []
    # 1. Parent age checks (deceased or redacted label for living children)
    for fid, fam in fams.items():
        children = [k["val"] for k in kids_of(fam, "CHIL")]
        for role in ("HUSB", "WIFE"):
            ref = first_kid(fam, role)
            if not ref or ref["val"] not in people:
                continue
            parent = people[ref["val"]]
            if parent["byear"] is None:
                continue
            for cid in children:
                child = people.get(cid)
                if not child or child["byear"] is None:
                    continue
                age = child["byear"] - parent["byear"]
                if age < 14 or age > 55:
                    pname = "[living]" if parent["id"] in living_ids else parent["name"]
                    cname = "[living]" if child["id"] in living_ids else child["name"]
                    anomalies.append(
                        f"Parent age {age}: {pname} (b. {parent['byear']}) -> {cname} (b. {child['byear']})"
                    )
    # 2. Duplicate spouse/partner names for the same individual
    for pid, p in people.items():
        if pid in living_ids:
            continue
        spouse_names = collections.Counter()
        for fid in p["fams"]:
            fam = fams.get(fid)
            if not fam:
                continue
            for role in ("HUSB", "WIFE"):
                ref = first_kid(fam, role)
                if ref and ref["val"] != pid and ref["val"] in people:
                    sp = people[ref["val"]]
                    if sp["id"] in living_ids:
                        continue
                    tokens = sp["name"].lower().split()
                    if len(tokens) >= 2:
                        key = (tokens[0], tokens[-1])
                        spouse_names[key] += 1
        for (first, last), count in spouse_names.items():
            if count > 1:
                anomalies.append(
                    f"Possible duplicate spouse for {p['name']}: '{first} ... {last}' appears {count} times"
                )
    if anomalies:
        for a in anomalies:
            print(f"- {a}")
    else:
        print("  (none)")


if __name__ == "__main__":
    main()
