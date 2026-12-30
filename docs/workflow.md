# How to work on it

[purpose.md](purpose.md) says what the project is for and where things go. This is how to run it.

## Folders

**`research/`**

- `archive/` — the facts and their proof:
  - `people.json` — people, family line, `parents`/`spouses`, vital years, `living` flag. `called` is the name the family used, when it isn't the first name. `likelySame` joins two entries we think are one person.
  - `places.json` — coordinates, pin type, and map display hints (`unplaced`, `labelFlip`).
  - `sources.json` — citations, links, notes, and the saved copies of each source.
  - `events.json` — every documented event and its confidence label, on the site or not.
  - `leads.json` — unproven claims and known tree errors. These stay out of the website.
- `records/` — the scans, clippings and photographs. Each one belongs to a source.
- `transcripts/` — the words of the long court records and family recordings.
- `evals/` — tests of how well AI models handle our records, with their results, and a [review of the archive](../research/evals/archive-review.md).
- `log.md` — what has been checked and what it showed.
- `next.md` — everything still to look up or save.
- `sources.md` — the readable list of sources. Generated, so edit `sources.json` instead.
- `story.md` — the whole story in prose.
- `private-records/` *(gitignored)* — a place to drop raw GEDCOM exports and private files.
- `build/` — the scripts that check the archive and write `sources.md`.

**`web/`**

- `pages/`, `content/`, `components/`, `layouts/`, `looks/`, `menu/`, `styles/`, `scripts/`, `lib/`, `public/` — the [Astro](https://astro.build) site.
- `story-map/` — the story map, which follows the family year by year.
- `tools/` — scripts that cut pictures for the site and photograph chapters.
- `tests/` — browser tests.

`plans/` holds plans, with finished ones in `plans/archive/`. `dist/` *(gitignored)* is everything generated along the way.

## Commands

Python 3 and Node 22.23.4 or newer. Run `npm install` once.

| To | Run |
|---|---|
| Rebuild and check everything after an edit | `npm run check` |
| Rebuild without the checks | `npm run build` |
| Write and preview chapters | `npm run web:dev` |
| Build the finished pages into `dist/web/` | `npm run web:build` |
| Check types | `npm run web:check` |
| Run the browser tests | `npm run test:e2e` |
| Count what has a source, with the starter kit beside this folder | `npm --prefix ../family-history-starter run eval -- ../family-history` |

`npm run check` rebuilds the archive, `research/sources.md` and the story map's data, then runs the privacy, link and JavaScript checks. Commit the regenerated files along with your edit. The preview is at http://localhost:4321 (add `-- --port 4330` if that's taken). The browser tests need `npx playwright install chromium` once.

## Adding a record

1. Save the scan in `research/records/`.
2. Add the source to `research/archive/sources.json`:

   ```json
   "census-1850-moyer": {
     "title": "1850 U.S. Census, Michael, Margaret, and Sarah J. Moyer household",
     "kind": "census",
     "group": "lephart",
     "citation": "Washington Township, Darke County, Ohio, M432 roll 674, page 446B",
     "url": "https://…",
     "files": [{ "path": "records/1850-census-moyer.jpg", "caption": "Page 446B, listing …" }],
     "note": "What it says, and what it gets wrong."
   }
   ```

   `files` can list several pages, and a source opens the first one. `links` adds more links, and `text` holds a transcript. The groups are in `research/build/build_sources.py`.
3. Add what it proves to `events.json` and `people.json`.
4. Write what you looked for and found in `log.md`, and delete the task from `next.md`.
5. Run `npm run check`.

The [research skill](../.agents/skills/family-research/SKILL.md) covers where to look and what counts as proof.

## Working with an Ancestry GEDCOM

1. Export the `.ged` file into `research/private-records/`. Never commit it.
2. Inspect it. This hides likely-living people and Social Security numbers:

   ```bash
   python3 research/build/extract_gedcom.py "research/private-records/Your Tree.ged"
   ```

3. Put census, vital and obituary records into `sources.json` and `events.json`, and unsourced tree claims and suspected errors into `leads.json`.
4. Delete the `.ged` file.
5. Run `npm run check`.

## Chapters

- `web/pages/index.astro` — the contents page. A new chapter lists itself there, by its `order`: the Finnarn side, then the Bankson side, then both together.
- `web/content/chapters/*.mdx` — one file per chapter: the prose, plus the events, sources and guesses it relies on.
- `web/components/Source.astro` — links words in the story to the page they rest on.
- `web/components/PaneStage.astro` — the stage for a chapter that moves between a map of a journey and other things. `web/lib/routes.ts` and the chapter's `routes.ts` say what the map shows.
- `web/components/Noted.astro` — our notes from a record we've read but can't show, taken from the source's `note`. It shows the scan by itself once the source lists one in `files`.
- `web/components/Wanted.astro` — an empty frame for a photograph only a relative could have, with a link to email it.
- `web/pages/videos.astro` — the short film and the trailer, which play from Vimeo. Their Vimeo numbers, pictures and lengths are in `web/lib/videos.ts`, and `web/components/Video.astro` shows one, here or in a chapter.
- `web/pages/how-we-found-it.astro` — where we searched and what we learned, written by hand from `research/log.md`. Its links name sources like a chapter’s do, so an unknown one fails the build. It leaves the full list to `research/sources.md`.
- `web/pages/names.astro` — what the eight surnames behind the four grandparents mean, and how our records spell them, written by hand. Its links name sources like a chapter’s do, and its excerpts are listed in `web/looks/names/`.
- `web/pages/help.astro` — “Help fill the gaps”, made from the `gaps` in each chapter's frontmatter. The few with a `most` go in “Most wanted” at the top, by `place`. The email address and the wording of the emails are in `web/lib/contact.ts`.
- `web/pages/family/` — the family tree, and a page for each person at `/family/<id>/` with a breadcrumb back to a grandparent. Both are made from `people.json`, `events.json` and the `people` in each chapter's frontmatter, by `web/lib/family.ts`. Nobody marked living gets a page.
- `web/menu/` — the menu every page opens, the story map included, and the search in it. `html.ts` lists the pages it links to, so add a new page there. The chapters and the passages of the one being read list themselves. `npm run web:build` indexes the finished pages with [Pagefind](https://pagefind.app), and `npm run web:dev` borrows the index from the last build. Run `npm run web:build` once to have search there, and again to find words changed since. Only what is inside `data-pagefind-body` can be found, less anything marked `data-pagefind-ignore`.
- `web/looks/<id>/` — what makes one chapter look like its source: its title, and the stage beside the story.
- `web/looks/livery/sheets.ts` — lines the old fire maps up with today's streets, and names the views a chapter's scenes can move to.
- `web/tools/cut_papers.mjs` — cuts excerpts and engravings out of the scans, and prints the AI pictures saved in `web/drawings/`.
- `web/tools/cut_grain.mjs` — makes the paper every page is printed on, from the blank margins of a page in `research/records/`.
- `web/tools/fetch_sheets.mjs` — downloads the map crops again if `web/looks/livery/sheet-crops.json` changes.
- `web/tools/shoot_chapter.mjs` — photographs every passage on desktop and phone.

To make a chapter, follow the [chapter skill](../.agents/skills/family-chapter/SKILL.md) (`/family-chapter` in Claude Code). The ones planned are in [plans/chapters.md](../plans/chapters.md).

## The story map

The map follows the same events as the chapters, in order of year. `web/story-map/stops.json` holds its stops, objects and words, and `web/story-map/build.py` combines them with the archive into `site-data.js`. Dates, places, people and sources come from the archive, so those stay right by themselves. The words and the choice of events are written by hand. When a chapter changes, or research adds an event worth showing, update the stop too. Each stop names its `chapter`, and the published map links to it. Open `web/story-map/index.html` to see it alone. `web/pages/story-map/` serves it beside the chapters, with a link back and the site’s menu.

## Checks on GitHub

- `.github/workflows/archive-check.yml` — runs `check_repo.py`, and fails if a generated file is out of date.
- `.github/workflows/e2e.yml` — type checks and browser tests on desktop and mobile. It can be run by hand for one `project` or test title.
- `.github/workflows/pages.yml` — builds and publishes the site on each push to `main`.

## Privacy

- Never commit anything in `private-records/`, a `.ged` file, a Social Security number, or an exact birth or marriage date for a living person.
- Mark living people `"living": true` in `people.json`. The build fails if one has an exact `YYYY-MM-DD` date, or if anything looks like a Social Security number.
