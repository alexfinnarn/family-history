# Family History Repo

Non-commercial family history site tracing the Finnarn, Knee, Kelman, Bankson, and Lephart lines to Darke County, Ohio. Genealogy data (`archive/`) is kept separate from presentation (`site/` story map and `web/` Astro chapters).

## Skills

Project workflows live in `.agents/skills/` (`.claude/skills` symlinks there):

- **Research & archiving:** [`.agents/skills/family-research/SKILL.md`](.agents/skills/family-research/SKILL.md) — finding and verifying primary records, resolving leads, and promoting facts into `archive/`.
- **Writing Astro chapters:** [`.agents/skills/family-chapter/SKILL.md`](.agents/skills/family-chapter/SKILL.md) — turning verified sources into scrolling chapters in `web/`.

## Layout

- `archive/` — canonical JSON (`people.json`, `places.json`, `sources.json`, `events.json`, `leads.json`).
- `records/` — saved record scans, clippings, and photographs cited by `sources.json`.
- `private-records/` — gitignored dropbox for raw `.ged` exports and private files.
- `narrative/` & `site/` — story map stops and generated `site/site-data.js`.
- `web/` — Astro chapter site reading `dist/archive.json` (Node 22.23.4+).
- `plans/active/` — current work plans; move to `plans/archive/` when done.
- `WORKFLOW.md`, `research-log.md`, `sources.md`, `story.md` — workflow notes, research log, citations, and narrative prose.

## Commands

- `python3 build/check_repo.py` — rebuilds `dist/archive.json` and `site/site-data.js`, and runs privacy, link, and JS syntax checks. Run after any `archive/` or doc edit.
- `npm run web:dev` / `npm run web:build` / `npm run web:check` — preview, build, and type-check Astro chapters.
- `npm run test:e2e` — Playwright desktop and mobile checks.

## Guardrails

- **Living-person privacy:** Never commit `private-records/`, `.ged` files, SSNs, or exact `YYYY-MM-DD` dates for anyone marked `"living": true` (`build/check_repo.py` fails if violated).
- **Scans & photos:** Save primary record scans, clippings, and photos in `records/` and embed them directly alongside source citations and links.
