"""Write research/sources.md, the readable list of every source, from archive/sources.json.

Usage:
    python3 research/build/build_sources.py
"""
import json
import pathlib

RESEARCH = pathlib.Path(__file__).resolve().parent.parent
SOURCES_PATH = RESEARCH / "archive" / "sources.json"
OUT_PATH = RESEARCH / "sources.md"

# Every source names one of these as its "group". build_archive.py checks them.
GROUPS = {
    "finnarn": "Finnarn",
    "death": "Death and McClellan",
    "reed": "Reed, Brandon and Riggin",
    "knee": "Knee and McCabe",
    "kelman": "Kelman",
    "bankson": "Bankson, Hendrickson and Harris",
    "robbins": "Robbins, Copeland, Fifer and Cole",
    "lephart": "Lephart and Moyer",
    "clawson": "Clawson and Dunham",
    "period": "The town and the times",
    "names": "Where the names come from",
}

INTRO = """<!-- Made by research/build/build_sources.py. Edit archive/sources.json instead. -->

# The records

Every source behind the story, grouped by family. The `code` under each title is its id in [archive/sources.json](archive/sources.json), which [archive/events.json](archive/events.json) cites. FamilySearch links need a free account. The [research log](log.md) says which pages were read in the original and which were seen only in an index.
"""


def sentence(text):
    return text if text.endswith((".", "”", "!", "?")) else text + "."


def entry(sid, source):
    title = source["title"]
    if "url" in source:
        title = f"[{title}]({source['url']})"
    lines = [f"### {title}", "", f"`{sid}`"]
    if "citation" in source:
        lines[-1] += f" · {sentence(source['citation'])}"
    if "note" in source:
        lines += ["", source["note"]]
    if "text" in source:
        lines += ["", f"> {source['text']}"]
    more = [f"[{link['label']}]({link['url']})" for link in source.get("links", [])]
    if "apid" in source:
        more.append(f"Ancestry APID `{source['apid']}`")
    if more:
        lines += ["", " · ".join(more)]
    if "files" in source:
        saved = ", ".join(f"[{file['caption']}]({file['path']})" for file in source["files"])
        lines += ["", f"**Saved:** {saved}"]
        images = [f"![{file['caption']}]({file['path']})" for file in source["files"] if file["path"].endswith(".jpg")]
        if images:
            lines += ["", "<details>", "<summary>See it here</summary>", "", *images, "", "</details>"]
    return "\n".join(lines)


def main():
    sources = json.loads(SOURCES_PATH.read_text(encoding="utf-8"))
    parts = [INTRO]
    for group, heading in GROUPS.items():
        entries = [entry(sid, s) for sid, s in sources.items() if s["group"] == group]
        parts.append("\n\n".join([f"## {heading}", *entries]) + "\n")
    OUT_PATH.write_text("\n".join(parts), encoding="utf-8")
    saved = sum("files" in s for s in sources.values())
    print(f"Sources listed -> research/sources.md: {len(sources)} sources, {saved} with a saved copy")


if __name__ == "__main__":
    main()
