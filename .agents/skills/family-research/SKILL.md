---
name: family-research
description: >-
  Find, verify, and archive primary genealogy records for the family history
  project. Use when looking up vital records, censuses, directories, or county
  histories, checking leads in research/archive/leads.json, extracting GEDCOM exports,
  or promoting verified facts into research/.
---

# Family Research Workflow

Research and verify records, then promote confirmed facts into `research/archive/` without mixing unverified leads into the published site. For build internals and GEDCOM extraction details, see `docs/workflow.md`. Paths below are inside `research/` unless they say otherwise.

## 1. Check current state first

Read `next.md` for what to look for, `archive/leads.json` for the evidence so far, and `log.md` for what has been tried. Do not repeat searches already logged as checked or negative.

## 2. Evidence & privacy rules

- **Original scan before promotion:** Indexes, OCR transcriptions (such as `ldsgenealogy.com`), and Ancestry user trees stay in `archive/leads.json` until checked against an original page image.
- **Confidence labels** (enforced by `build/build_archive.py`):
  - `record` — contemporary primary record (vital certificate, census schedule, draft card, period map).
  - `published` — printed later (obituary, published notice).
  - `family account` — family-supplied biography (such as the 1900/1914 county histories).
  - `family memory` — remembered by family without a written record yet.
  - `inferred` — deduced from other records; always note why.
- **Log negative searches:** If a record is checked and yields nothing (or rules out a lead), record it in `log.md`.
- **Media & privacy:** Save record scans, clippings, and photos in `records/` with citations/links. Keep raw `.ged` files in `private-records/` (gitignored), inspect via `python3 research/build/extract_gedcom.py <file>`, and delete the raw `.ged` after extraction. Never commit SSNs or exact `YYYY-MM-DD` dates for people with `"living": true`.

## 3. Search order & archive gotchas

Work highest-leverage records first—one marriage application or death certificate often unlocks 1–3 generations faster than browsing censuses.

- **Zero-login public archives (run anytime):**
  - **Archive.org / HathiTrust:** original scans of pre-1929 Darke County histories (1900, 1914), directories, and NARA census microfilms.
  - **1950 U.S. Census:** free, no login at `1950census.archives.gov`.
  - **Library of Congress / Ohio Memory:** historic maps, Sanborn sheets, county atlases.
- **FamilySearch (free login required):**
  - Pause for user login if needed rather than relying on index snippets alone.
  - **Read there, but don't save its images in the repo.** Its terms don't allow posting them on another site, and the repo is public. Look for census pages on Archive.org: `populationschedu0674unix` is Darke County in 1850, `populationschedu956unit` in 1860 and `10thcensus1010unit` in 1880. A page is at `/page/n412/mode/1up`.
  - Darke County catalog `37784` ends at **1911**. For post-1911 marriages, search *Ohio, County Marriages, 1789–2016*.
  - *Ohio Deaths, 1908–1953* includes original death certificate scans; post-1953 Ohio deaths are index-only online.
  - County deeds and probate films are often unindexed or affiliate-library restricted—skip when under a tight deadline unless essential.
- **ScotlandsPeople (login + paid credits required):**
  - Pause for the user to sign in and unlock images (or drop downloaded files into `private-records/` / `records/`).
  - Online image cutoffs: births >100 yrs, marriages >75 yrs, deaths >50 yrs.
  - Pull a Scottish **birth certificate first**: it gives the parents' exact marriage date and address, which makes pulling their marriage certificate (naming both sets of parents and mothers' maiden surnames) and disambiguating common surnames like `Kelman` in censuses much faster.

## 4. Promote verified records

1. Save original scans/photos into `records/` using descriptive kebab-case filenames (e.g., `1905-lephart-clawson-marriage.jpg`).
2. Update `archive/people.json`, `archive/places.json`, `archive/sources.json`, and `archive/events.json`, matching existing ID and field conventions.
   - `build/build_archive.py` validates: valid lat/lng, parent age 12–70, `born <= died`, `from <= to`, valid `confidence`, existing local `files` with captions, a source for every saved record, a known `group`, no duplicate IDs, and no SSNs or exact dates on living people.
3. Mark resolved leads in `archive/leads.json` (update `status` and add brief resolution notes).
4. Log findings and negative searches in `log.md`, delete finished tasks from `next.md` and add new ones there, and update `story.md`, `README.md` (family table), and `plans/chapters.md` when coverage changes. `sources.md` is generated from `sources.json`, so never edit it.

## 5. Verify

```bash
npm run check
```

Confirm exit code 0: `dist/archive.json`, `research/sources.md` and `web/story-map/site-data.js` rebuild cleanly, privacy gate is clean, all local Markdown links resolve, and JS syntax checks pass.
