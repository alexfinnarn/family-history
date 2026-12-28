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

- **Look for the relatives, not only the person.** A sister’s, brother’s or in-law’s papers often answer what the person’s own don’t. A petition for citizenship gives the wedding date and place, the spouse’s birthplace, and the ship and day of arrival. A Social Security file names both parents.
- **Rosters and passenger lists often leave the ship off the page.** Go to the first image of the volume for the cover sheet, then check that no other ship’s papers start before your page. If you can’t rule that out, it’s a guess: say so in the chapter’s `guesses`.
- **Match people by number where you can.** An Army serial number, a certificate number or a street address ties two records together better than a name does.
- **Directories have advertisements.** Look for an index to advertisers near the front, since machine-read text often skips display ads. Check whether another business has the same words or picture before saying the wording is the family’s.
- **Newspapers:**
  - The Library of Congress is free, but its search turns away fast or repeated requests. Ask for one page of results at a time, wait between requests, and stop if it refuses.
  - Its machine-read text is poor. Search for likely misreadings of the surname too, and for the street or the business.
  - Papers from after about 1920 are mostly on paid sites.
- **Sites that check for robots** (Newspapers.com, the British Newspaper Archive and the Silver City Vault so far): don’t try to get past the check. Put the search in `next.md` with the link and the exact words to look for, so a person can do it by hand. A relative who is signed in may offer their own browser: see “Searching Newspapers.com” below.
- **A search result is only a lead,** even when it quotes the page. Log it as “seen only in search results.”

### When a relative saves clippings

- Ask for the paper, date and page in the picture or the file name. If they’re missing, say so in the citation, and explain any date you worked out from the article.
- Join the pictures of one article into a single `.jpg` named by year, since the site can’t open a `.png`. Keep the originals in `private-records/`.
- Check every chapter the article touches, not only the one you’re working on. An obituary can settle a guess made somewhere else.
- When a clipping and a family memory disagree, give both and say where each comes from.

### When a relative shares a recording

- Transcribe it on their own computer, not with an outside service. On a Mac, Apple’s speech recognition can do it. Say in the source that nobody has checked it by ear.
- Listen for what can’t be published: a living person’s birthday, address or health. Keep the whole recording in `private-records/` and cut those seconds from the copy in `records/`.
- Look up the names and places in it. A business or a date in the newspaper can show how good the memory is.

### Searching Newspapers.com

- It blocks the app’s own browser. It works in the relative’s signed-in browser, through Claude in Chrome, if they offer it.
- Search one paper at a time, by its `publication-ids`, with quoted names and a date range, oldest first. Search for the farm or business by name too. “Finnarn farm” found an obituary, a fire and a family who farmed there, which the people’s names had missed.
- The page’s address has its image id. Link to `https://www.newspapers.com/image/<id>/`, and note the date and page.
- To save a clipping, clear the search first so its yellow marks go, then take pictures of the page. Join them where they overlap if it’s a long one. Leave out the part of an obituary that names living relatives.
- It has British papers too. Check which years it holds for the town before searching, on its [list of papers](https://www.newspapers.com/papers/).
- Decide what you’re looking for, and stop when the passage has enough to stand on. Log what you didn’t find.

### Before you write what a source says

- **Find the words.** Before saying a source states something, find the words in that source that say it. Credit only the source that has them, even when another one agrees with the rest. A census that gives relationships gives them to the head of the household and to nobody else. An age on a certain date allows two birth years, unless the record says that date was the birthday.
- **Ask for a record so that someone else can find it.** When a relative or a library has to look, give them the place, year, collection and full reference. Add other ways the name might be spelled, and the chance that a child was entered without a name. List what to compare, such as the exact date, ages, birthplaces, parents and spouse. Say what to do if the page won’t open or doesn’t match.

### Before you cite a clipping

1. Open the page image, not the machine-read text, and read the words around the ones you want.
2. Find the heading the item sits under. In long lists it may be columns away.
3. Write down the paper, date and page from the image itself.
4. Check that a day of the week and a date agree.
5. Say how you saw it in the log: **Read** (the page), **Transcript**, **Index**, or **Seen only in search results**.
6. Before committing, check page numbers, sheet numbers and counts against the image once more.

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
