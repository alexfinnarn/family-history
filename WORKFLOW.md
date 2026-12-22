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

Run the Playwright end-to-end smoke tests (requires Node 20+, e.g. `nvm use 20`):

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
