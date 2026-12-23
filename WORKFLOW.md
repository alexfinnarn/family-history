# Data & Build Workflow

This project separates **genealogy research** from **storytelling and rendering**,
so the archive can grow without cluttering the map or risking private details.

## Folders

- **`private-records/`** *(gitignored)* — Temporary dropbox for raw GEDCOM exports,
  private downloads, and files that should never be committed. Delete raw GEDCOMs
  after extracting what you need.
- **`archive/`** — Phase 1 source of truth (UI-agnostic facts & proof):
  - `people.json` — people, family line, `parents`/`spouses`, vital years, `living` flag.
  - `places.json` — coordinates, pin type, and map display hints (`unplaced`, `labelFlip`).
  - `sources.json` — citations, URLs, local `records/` file paths, `kind`, Ancestry APIDs.
  - `events.json` — every documented event and its confidence label (does *not* need to be on a map stop).
  - `leads.json` — unverified Ancestry tree hints and tree-error warnings (excluded from the published site).
- **`records/`** — Shareable primary-source images and PDFs cited by `archive/sources.json`.
- **`narrative/`** — Phase 2 editorial layer (`stops.json`, ready to evolve into chaptered stories).
- **`dist/`** *(gitignored)* — Generated intermediate archive (`dist/archive.json`).
- **`site/`** — Frontend rendering (`app.js`, `style.css`, `icons.js`, generated `site-data.js`).

## Two-Phase Build

Run Phase 1 (validate `archive/` and check privacy rules):

```bash
python3 build/build_archive.py
```

Run Phase 2 (combine `dist/archive.json` + `narrative/stops.json` into `site/site-data.js`):

```bash
python3 build/build_site.py
```

Or run both at once:

```bash
python3 build.py
```

## Working with a New Ancestry GEDCOM or Record

1. Export the `.ged` file into `private-records/` (never commit it).
2. Inspect it safely (automatically redacts likely-living individuals and SSNs):

   ```bash
   python3 build/extract_gedcom.py "private-records/Your Tree.ged"
   ```

3. Promote **primary-index records** (censuses, vital indexes, obituaries) into
   `archive/sources.json` and `archive/events.json`.
4. Put **unsourced user-tree claims** and suspected tree errors into `archive/leads.json`
   until verified against an original image.
5. Delete the raw `.ged` file from `private-records/` once extracted.
6. Run `python3 build.py` to validate links, enforce privacy checks, and rebuild the site.

## The New Chapters

`web/` is an Astro site that reads `dist/archive.json`, so everything it shows has
passed the archive's link and privacy checks. It needs Node 22.23.4 or newer.

```bash
npm install
npm run web:dev     # write and preview at http://localhost:4321 (add -- --port 4330 if that's taken)
npm run web:build   # finished pages in dist/web/
npm run web:check   # type checks
```

- `web/pages/index.astro` — the contents page at the front address. A new chapter lists
  itself there, in order of the year it starts.
- `web/pages/story-map/` — serves the story map (`index.html` and `site/`) beside the
  chapters, with a link back. Edit the originals, not a copy.
- `web/content/chapters/*.mdx` — one file per chapter: the prose, plus the events,
  sources, and guesses it relies on. Unknown ids fail the build.
- `web/components/Source.astro` — links words in the story to the page they rest on.
- `web/looks/<id>/` — what makes one chapter look like its source: its title, and the
  stage beside the story.
- `web/looks/livery/sheets.ts` — lines the old fire maps up with today's streets, and names
  the views a chapter's scenes can move to.
- `build/fetch_sheets.mjs` — downloads the map crops again if
  `web/looks/livery/sheet-crops.json` changes.
- `build/shoot_chapter.mjs` — photographs every passage on desktop and phone.

To make a chapter, follow
[.agents/skills/family-chapter/SKILL.md](.agents/skills/family-chapter/SKILL.md), from
reading the source to testing the page (`.claude/skills` symlinks there for Claude Code,
where `/family-chapter` starts it).

### Planned chapters

In the order to make them. Each has to pass the skill's test for being substantial
enough (step 3) before it is built. Any that falls short is combined with a neighbor.
The stops are ids in `narrative/stops.json` whose story the chapter takes over.

| Chapter | Takes over | Have | Still need |
|---|---|---|---|
| **The livery on Public Square**, 1893–1920 (built) | `fever`, `livery`, `book` | Four fire maps, 1897 notice, 1914 book | City directories, 1914–1920, for when Theodore gave it up |
| **Thomas: Ireland, the railroads, and the farm**, 1839–1893 | `roscommon`, `crossing`, `railroad`, `south`, `darke`, `knee`, `teacher` | 1914 book, 1863 marriage, 1865 naturalization, 1850 and 1880 census sheets | Passenger list, a period railroad map, a county atlas naming landowners |
| **The Banksons and the Lepharts**, 1833–1950 (built) | `juanita`, `bankson-lephart`, `brown` | Census sheets from 1850, 1900, 1910, 1930 and 1950, 1910 directory, 1900 Lephart biography, 1919 marriage application, Abraham Bankson’s 1853 court case | Scans of the 1853 court record and the 1861 and 1919 marriages, original 1940 sheets, and how Chic and Mary Evelyn met |
| **Aberdeen, the war, and the chorus**, 1922–1946 | `aberdeen`, `wedding`, `chorus` | Obituaries, 5th Infantry Chorus site | Birth and marriage records from Scotland’s People |
| **One family in Darke County**, from 1945 | `ohio`, `homecoming`, `together` | Obituaries, 1946 passenger list and 1950 Greenville census sheets | The dates of the Neave Township farm |

The contents page is the front page of the new site. It links to the story map, which
covers the years that don't have a chapter yet, until these are all built.

## Local Server & Testing

Serve the site locally over HTTP (needed as the project grows beyond a single file):

```bash
python3 -m http.server 8000
# or: npm run serve
```

Run all build, privacy, link, and JS syntax checks:

```bash
python3 build/check_repo.py
```

Run the Playwright end-to-end smoke tests (requires Node 22.23.4+, e.g. `nvm use 22`):

```bash
npm install
npx playwright install chromium
npm run test:e2e
```

CI runs as two separate, SHA-pinned GitHub Actions workflows (kept updated by
`.github/dependabot.yml`):

- `.github/workflows/archive-check.yml` — archive build, privacy gate, local
  Markdown link check, JS syntax check, and `site/site-data.js` freshness check.
- `.github/workflows/e2e.yml` — Playwright desktop and mobile smoke tests
  (supports manual `workflow_dispatch` filtering by `project` and `grep`).

## Privacy Rules

- Never commit `private-records/`, Social Security numbers, or exact birth/marriage
  dates for living people.
- Mark any living person with `"living": true` in `archive/people.json`; `build_archive.py`
  fails if an exact `YYYY-MM-DD` date is attached to them or if an SSN pattern appears
  anywhere in `archive/*.json`.
