# What this project is for

This is a place for our family to find the records behind our history, and to follow where the family was, year by year, until everyone ended up in Greenville and Darke County, Ohio. It is for family, and it isn't commercial.

It is also a Christmas 2026 present attempted to be finished before Christmas Day 2026 by Alex. 

It does two jobs, and the folders follow them:

- **Research** (`research/`) finds out what happened and how we know.
- **The website** (`web/`) tells it, through the records themselves.

## What we hold to

**Every claim leads back to a record.** A reader can go from a sentence in a chapter to the page it rests on. If we've only seen an index or someone else's tree, it stays a lead until the original has been read.

**A guess never looks like a fact.** Each event says how sure we are, and the site draws the difference. When we work something out, the reason is written beside it.

**Stop at the grandparents.** The story is how we got to Greenville, and it ends with Theodore Lincoln, Jeannie, Chic and Mary Evelyn. Their children and grandchildren get a mention where the story needs one, never a passage of their own, and we don't ask readers for more about them. Growing up in Greenville is a different project.

**Say what we don't know.** Searches that found nothing are logged, conflicts between records are left in view, and a chapter ends with what is still open and what a relative could add.

**Tell the truth plainly.** Divorces, a child bound out by the township and other hard facts about people who have died are part of the story. They get a source like anything else.

**Protect the living.** No exact birth or marriage dates, Social Security numbers or other private details for anyone living. The checks catch exact dates and Social Security numbers in the archive, and the rest is up to us.

**Let the documents speak.** Show the real scan. Never fake a document or age one, and never let our words pass for its words. Where there is nothing to show, a picture made with AI can set the scene. It always has an asterisk, and a note at the end of the chapter says what that means. It is never evidence.

## How the two sides fit together

```text
research/archive  ──checks──▶  dist/archive.json  ──▶  web/
```

- Facts go one way. The website reads only `dist/archive.json`, which is written only after the link and privacy checks pass, and the scans in `research/records/`.
- Nothing in `research/` depends on how the site looks. A fact belongs in the archive whether or not a chapter uses it.
- The website holds no facts of its own. A chapter names the events and sources it relies on, and an unknown one fails the build.
- Each thing is written down once. If it has to appear in two places, one is generated from the other.

## Where things go

| You have | It goes in |
|---|---|
| A fact with a source | `research/archive/`, and the scan in `research/records/` |
| A claim nobody has proved | `research/archive/leads.json` |
| What a search found, or didn't | `research/log.md` |
| Something still to look up | `research/next.md` |
| A chapter, or how one looks | `web/` |
| A plan for a piece of work | `plans/` |
| Why or how the project works | `docs/` |
