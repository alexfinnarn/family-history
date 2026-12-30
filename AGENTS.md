# Family History Repo

Non-commercial family history site tracing the Finnarn, Knee, Kelman, Bankson, and Lephart lines to Darke County, Ohio. It has two sides: `research/` finds out what happened, and `web/` tells it. Read [`docs/purpose.md`](docs/purpose.md) before changing how either works.

## Skills

Project workflows live in `.agents/skills/` (`.claude/skills` symlinks there):

- **Research & archiving:** [`.agents/skills/family-research/SKILL.md`](.agents/skills/family-research/SKILL.md) — finding and verifying primary records, resolving leads, and promoting facts into `research/archive/`.
- **Writing Astro chapters:** [`.agents/skills/family-chapter/SKILL.md`](.agents/skills/family-chapter/SKILL.md) — turning verified sources into scrolling chapters in `web/`.

## Layout

- `research/archive/` — canonical JSON (`people.json`, `places.json`, `sources.json`, `events.json`, `leads.json`).
- `research/records/` — saved scans, clippings, and photographs. Each must be listed in the `files` of a source.
- `research/transcripts/` — the words of long records and recordings. `research/evals/` — tests of AI models and their results, which never go in `docs/`.
- `research/log.md` — what was checked and found. `research/next.md` — the only list of open research tasks.
- `research/sources.md` — generated from `sources.json`; never edit it by hand. `research/story.md` — narrative prose.
- `research/build/` — archive build, source list, GEDCOM reader, and repo checks.
- `research/private-records/` — gitignored dropbox for raw `.ged` exports and private files.
- `web/` — Astro site reading `dist/archive.json` (Node 22.23.4+), with `web/tools/` and `web/tests/`.
- `web/story-map/` — the story map, which follows the family year by year. `stops.json` is written by hand and `site-data.js` is generated. When a chapter or the archive changes, update the stop that covers it.
- `docs/` — purpose and workflow. `plans/` — `chapters.md` and work plans; move finished ones to `plans/archive/`, and open tasks out of them first.

## Commands

- `npm run check` — rebuilds `dist/archive.json`, `research/sources.md` and `web/story-map/site-data.js`, and runs privacy, link, and JS syntax checks. Run after any `research/archive/` or doc edit.
- `npm run web:dev` / `npm run web:build` / `npm run web:check` — preview, build, and type-check the site.
- `npm run test:e2e` — Playwright desktop and mobile checks.

## Guardrails

- **Living-person privacy:** Never commit `private-records/`, `.ged` files, SSNs, or exact `YYYY-MM-DD` dates for anyone marked `"living": true` (`npm run check` fails if violated).
- **Scans & photos:** Save primary record scans, clippings, and photos in `research/records/` and embed them directly alongside source citations and links.
- **One home per fact:** `web/` reads the archive and holds no facts of its own. Don't copy facts, sources, or tasks into a second file.
- **Markdown:** Don't wrap lines to a set length. Write each paragraph and list item as one long line, in generated Markdown too, and let the editor wrap it.
