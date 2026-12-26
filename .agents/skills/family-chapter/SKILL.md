---
name: family-chapter
description: Research, write, design, and test a chapter of the family history in web/ (the Astro site). Use when adding a new chapter, converting a stop from the old story map into a chapter, or reworking an existing chapter's story, look, or sources.
---

# Making a chapter

A chapter covers a stretch of someone's life through several real documents. The livery chapter is the model: twenty-seven years of Theodore Finnarn's life, told with four fire maps, a newspaper notice, and a county history. Read it before starting another: `web/content/chapters/livery.mdx` and `web/looks/livery/`.

Work through the steps in order. Each ends with something you can point to.

## 1. Read the source itself

Open the scan, not the summary of it. Zoom in until you can read every word.

- Write down what it says, what it leaves out, and what it gets wrong. The gaps often carry the story: the 1897 notice never names Tommy's mother or brother, and the 1914 book never names Tommy.
- Gather what the project already holds on the same people and years: `people.json`, `events.json` and `sources.json` in `research/archive/`, `research/log.md`, `research/story.md`, and `web/story-map/stops.json`.
- Read what we hold to in `docs/purpose.md`. Photos, scans, clippings, and book pages can be embedded directly in chapters alongside source links and citations.

**Done when** you can list the chapter's facts, each with the source it came from.

## 2. Look for a second source

Look for something from the same place and time that shows what the first one can't: fire maps, directories, laws, census pages. Prefer public-domain scans from a library.

- Open anything you mean to rely on. A search result is a lead, not a source.
- If you looked for something and didn't find it, say so in `research/log.md`, and don't let the chapter imply it. (We found no Ohio law requiring private funerals, so the passage about Tommy doesn't mention one.)
- Never send living people's details or anything from `research/private-records/` to a website.

**Done when** new sources are in `research/archive/sources.json`, new facts are in `research/archive/events.json`, and `npm run build` passes.

## 3. Decide whether it's a chapter

One document is a passage, not a chapter, however moving it is. A chapter needs all of these:

- **Something changes** between the start and the end: a place, a job, a family.
- **At least three different documents**, not three quotes from one.
- **At least four really different things to look at** beside the story. Marking another line of the same page doesn't count as different.
- **Five or more passages**, each with something of its own to say.

If it falls short, make it a passage in the chapter it belongs to, or combine it with the years before or after. If it belongs nowhere yet, leave it in `plans/chapters.md` with what would fill it out. Don't stretch it.

We learned this from Tommy Finnarn's death notice. As its own chapter it was one article with a new line highlighted at each scroll. As a passage in his father's chapter, it explains the years around it.

The planned chapters, and what each still needs, are in `plans/chapters.md`. Keep that table current as sources turn up and chapters are built.

**Done when** you can list the passages with a different thing to look at for most of them. Show that list to the user before building.

## 4. Sort what we know from what we think

| It is | Write it as | Where it goes |
|---|---|---|
| In a record or published notice | Plain fact | `events`, confidence `record` or `published` |
| In the 1914 book | Plain fact, or "the county history says" | `events`, `family account` |
| Remembered by the family | "The family says" | `events`, `family memory`, or `guesses` |
| Worked out by us | "Most likely", "almost certainly", with the reason beside it | `guesses`: the claim and why |
| Unknown | Say we don't know | The last passage |

A map showing a stable at an address doesn't prove whose it was. Say what the document shows, then what we make of it.

## 5. Decide what the reader looks at

Every chapter shares one frame: story on one side, a **stage** beside it holding the source. As the reader reaches each passage, the stage shows the part it is about.

On a phone the two sides take turns: each passage's words fill the screen, then its picture does. `web/layouts/Chapter.astro` does this for every chapter. The words come first, because a picture with no story yet confused readers. The foot of each page names what comes next, as old books did, so give every `<Scene>` a `turn` of two to six words (“The fire map, 1898”). They can't be seen together, so write "This is Broadway", never "beside this" or "above".

Choose the stage by asking what the document is good for:

- **Many versions of one place:** move between them, like the livery's maps.
- **A journey:** follow the route on a map from the time. Until we have one, `web/components/PaneStage.astro` draws the route on a plain map, dashed where the source doesn't say how they traveled. See `web/looks/thomas/`.
- **Several papers or photographs:** change from one to the next as the story reaches them.
- **A single short document:** show it on the stage while its passage is read, like Tommy's notice, then go back to the map. See `Media.astro` in `web/looks/livery/`.
- **A record we've read but can't show:** use `web/components/Noted.astro`. It prints the source's `note` from the archive, says the words are ours, links to the original, and shows our scan by itself once one is saved. Look for the same page on Archive.org first.
- **A photograph only a relative could have:** add it to the chapter's `gaps` and keep its place with `web/components/Wanted.astro`, an empty frame with a “Do you have this?” link that starts an email. Use a few, not a chapter of them.
- **Anything else a relative could tell us:** add it to `gaps` too, with the title of its passage. The “Help fill the gaps” page lists them all. Ask only about the grandparents and the people before them (`docs/purpose.md`), and never for something Alex can answer.
- **No document yet:** no stage and no special look. Leave the chapter out of `LOOKS` and it becomes a plain page of the book.

Match the mood too. Tommy's notice stands alone, with no picture.

## 6. Take the look from the document

The same in every chapter: Libre Caslon Text (chosen by comparing 13 typefaces with the 1914 page), the page layout, the ledger, and brick / frame / outline for how sure we are.

Different in each: how the title is drawn, the stage, and a color or two from the source. The livery's title is a stable as the map draws one.

- **Never fake a document.** No made-up telegrams or imitation forms. If we set a source's words in our own type, say so and link to the original.
- **Real paper, no fake aging.** Every page is printed on the grain of a real one, page 531 of Howe, cut by `web/tools/cut_grain.mjs`. The picture's side is a shade darker (`--leaf`) so the two read as two pages. Don't add stains, torn edges or sepia. The real scans do that.
- **Keep rules above and below every excerpt**, so readers can see where the source's words stop and ours start.
- **Mark one phrase per excerpt.** More than that and the marking means nothing.
- **Excerpts open the full page** when selected, with a visible link saying so.

**The story goes on the left and everything to look at goes on the right.** Never put pictures under the story's words.

**Engravings.** Where a passage has only words for its source, set a real engraving from a book of the time above them, like a plate in an old book, with `web/components/Plate.astro`. See `Court.astro` in `web/looks/bankson-lephart/`.

- Use engravings printed near the year of the passage, from a public-domain scan. Look for a real one before making one.
- Say in the caption when it was engraved, and that it doesn't show the person.
- A picture of the family's own town beats any other. Howe's *Historical Collections of Ohio* has them for most counties.
- Leave a map or record alone where the story is pointing at it.
- Save the whole page in `research/records/` (ask before downloading), and list the crop in `plates.json`. `web/tools/cut_papers.mjs` keeps the ink and drops the paper.

**Scenes made with AI.** Where we can find no scan or engraving, Alex can have a scene generated to match the engravings. Use `web/components/Drawing.astro`. The style to ask for and the steps are in [drawings.md](drawings.md).

- The component puts an asterisk after the caption, which leads to a note in “How we know.” Add `drawings: true` to the chapter so the note is there. Don't repeat “made with AI” in the caption, and never give it an engraving date or a link to a page.
- It shows a kind of scene, never evidence, and never “this is Thomas.” Show family members from behind or far off. Leave out anyone living.
- No documents, signs or lettering, and nothing a relative would remember the real look of.
- Leave Tommy's notice, Gunskirchen and Ploesti without one.
- Save originals in `web/drawings/`, never in `research/records/`. Until one is made, an empty box keeps its place. The GitHub build fails while a box is left.
- A real photograph or engraving replaces it as soon as we have one.

## 7. Write it

- One idea per passage, 40 to 90 words, present tense, short plain sentences.
- Title a passage with the document's own words in quotation marks when they're good.
- Start from what the reader can see beside the text.
- Don't tell the reader how to feel. The facts will do it.
- Link the words that make a claim to their source with `<Source id="…">`. It opens our saved page, or the archive's if we have none. Add `page="…"` when the source has several pages in its `files`, and check that the page says it. Give each guess its `sources` too.
- Explain a term where it first appears ("The crossed lines are how these maps mark a stable").
- A passage's title is also its address (`#daddy-holbrook`), and emails link to it, so don't rename one after it's published without a reason.
- End with what we don't know and what a relative could send us, and link to `/help/#<id>`. Credit whoever found the source.
- No exact birth or marriage dates, or other private details, for living people.

## 8. Build it

1. `web/content/chapters/<id>.mdx`: frontmatter (`title`, `years`, `order`, `description`, `events`, `guesses`, `sources`, `gaps`, `people`), then `<Scene title="…" data-…>` passages. Unknown ids fail the build, on purpose. `people` lists who each passage names, by its title, and the family tree links to the passage from their pages. Use `[]` when it names nobody.
2. `web/looks/<id>/Title.astro` and `Stage.astro`. Give the stage the class `stage`. Use `onReading` from `web/scripts/reading.ts` to follow the reader.
3. Add both to `LOOKS` in `web/pages/chapters/[id].astro`. The stage's script adds `has-stage` to `<html>` once it can run. Until then readers get the story in one column, so give each passage a still picture to fall back on.
4. Excerpts from other scans: cut small files from `research/records/` with a script like `web/tools/cut_papers.mjs`, and use `Excerpt.astro` in `web/looks/bankson-lephart/` as the pattern. If a map or scan is sold or watermarked, draw the few parts you need, say it is our drawing, and link to the original.
5. Excerpts from the 1914 book: `<PageCrop>`. Boxes are x, y, width, height on a page 1490 units wide. A width of about 1020 fills the column and matches our type size.

6. For a short text clipping or excerpt you prefer to typeset rather than embed as a scan: set its words line for line, as `web/looks/livery/Notice.astro` does, and link to the original.

Only put something in `web/components/` once two chapters use it. Links between chapters appear by themselves, by `order`.

## 9. Look at it

```bash
npm run web:build
npm run web:preview                        # leave running
node web/tools/shoot_chapter.mjs <id>      # dist/shots/<id>-*.png
```

Open both sheets and go through every passage. Ask:

- Scrolling through, does what's beside the story really change? If not, go back to step 3.
- Is the marked phrase or map view the one this passage talks about?
- Do highlights sit exactly on their words?
- Is anything cut off, overlapping, or cramped on the phone?
- Would a reader mistake our words for the document's, or a guess for a fact?

Then read the text once more against the source, word by word.

## Going over a finished chapter

When a reader sends notes on a chapter that’s already built:

1. List every “we don’t know” in it, along with its `gaps`, `guesses` and the reader’s notes. That list is the research plan.
2. Research with the `family-research` skill and log each batch as you go, including what you didn’t find.
3. Rewrite the passages the findings change, and keep their titles. Add a passage only for something new to look at.
4. A relative’s “I’m pretty sure” goes in as family memory, in their words, beside what the records say.
5. When only a person can go further, name the places to ask in the last passage, with links.
6. Move anything found about another chapter’s people to the log and `next.md`, and fix that chapter’s facts if they are now wrong.
7. Update the counts in the tests (passages, facts, links), then look at desktop and phone before running everything.

## 10. Test it

Add `web/tests/<id>.spec.js`; Playwright picks it up by itself. Copy from `livery.spec.js`. Cover: the stage follows the story, quoted words match what's on file, nothing is cut off on short or narrow screens, facts and guesses are listed, axe finds nothing, and the story reads without JavaScript.

```bash
npm run web:check
npx playwright test
npm run check
```

## 11. Hand it over

Show the chapter on desktop and phone. Say what is new, which parts are our guesses, what we looked for and didn't find, and what only the family can answer. Don't commit or publish until asked.

If this chapter taught you something the steps above don't cover, add it here.
