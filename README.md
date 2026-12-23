# How We Got to Greenville

A place for our family to find the records behind our history, and to follow
where the family was, year by year, until everyone ended up in Greenville and
Darke County, Ohio.

## Where to look

- **[The chapters](#the-new-chapters)** — the story told through the records
  themselves. The front page lists them all.
- **The story map** (`index.html`) — follow the family across the map, year by
  year.
- **[The story](story.md)** — who everyone was and how they got here.
- **[The records](sources.md)** — every source, what it shows, and where to
  see it.
- **[The archive](archive/)** — canonical data for people, places, sources,
  events, and open leads (behind the map and timeline).
- **[Narrative stops](narrative/stops.json)** — the curated story map stops
  and objects.
- **[Research log](research-log.md)** — what has been checked, what is still
  unknown, and what to look for next.
- **[Data & build workflow](WORKFLOW.md)** — how to drop in records, run the
  two-phase build, and keep private details out of git.

## The families

| Family | Where the trail starts | How far along |
|---|---|---|
| Finnarn | County Roscommon, Ireland, 1839 | Well covered to 1914, thinner after. The Reed, Riggin and McClellan lines reach 1850 or earlier. |
| Knee | Pennsylvania, then Germantown, Ohio | In German Township by 1850, with court and vital records |
| Kelman | Aberdeen, Scotland, 1922 (obituary) | Jeannie crossed on the Queen Mary in February 1946. Earlier records wait on Scotland’s People. |
| Bankson | Darke County, 1833 (Abraham bound out at two) | Blanche Robbins’s line goes back past 1850. Abraham’s parents are still open. |
| Lephart | Pennsylvania, 1843 (reported in the 1900 census) | Two households in Darke County by 1850. The biography recounts Augustus’s 1836 crossing. Alice Dunham’s parents named. |

## How sure are we?

Every place in the data carries one of these labels:

- **record** — written down at the time by someone outside the family, such as
  a newspaper report.
- **published** — printed later, such as an obituary.
- **family account** — the family's own telling, including the 1914 county
  history sketch.
- **family memory** — something we know but have not found written down.
- **inferred** — worked out from other facts. The note says how.

## Adding something

Photos, letters, stories, and corrections are all welcome. The most useful
things to include are who, where, roughly when, and how you know.

## The story map

Open `index.html` in a browser. Double-clicking the file works, though the map
and lettering need an internet connection.

Choose both sides or follow one family at a time. Both timelines end in Darke County. On a hosted site, copy the address at any stop to share that chapter and branch.

Move through the years with the slider, the arrows, or Play, and the map flies
to wherever the family was. Click an object, on the map or in the side panel,
to open the story behind it.

To change it:

- **`archive/`** holds the canonical people, places, sources, events, and
  unverified leads (Phase 1: `python3 build/build_archive.py` → `dist/archive.json`).
- **`narrative/stops.json`** holds the story stops, objects, and copy (Phase 2:
  `python3 build/build_site.py` → `site/site-data.js`).
- Run **`python3 build.py`** to run both phases, check cross-references and
  privacy rules, and update the page.
- `site/` holds the page's design, drawings, and map behavior.
- See [WORKFLOW.md](WORKFLOW.md) for adding new Ancestry exports or records.

### The new chapters

The story is moving to longer, scrolling chapters built with
[Astro](https://astro.build), in `web/`. Two are built: the livery on Public
Square (1893 to 1920), and the Banksons and the Lepharts (1833 to 1950). To read
them, run this and open http://localhost:4330:

```bash
npm run web:dev -- --port 4330
```

The front page lists every chapter and links to the story map, and the top of
each page leads back to it. See
[WORKFLOW.md](WORKFLOW.md#the-new-chapters), which also lists the
[planned chapters](WORKFLOW.md#planned-chapters).

Ideas for later: a family tree that links each person to their places, and
photos in the stories.

Ground rules for anything family can open online:

- No exact birth dates or other private details for living people.
- Embed primary record scans, clippings, and photographs directly in chapters
  alongside source links and citations.
- Guesses should look different from documented facts.
