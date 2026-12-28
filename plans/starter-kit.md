# The starter kit

An open source kit taken from this site, so other families can tell their story through their records. It is its own project, in `family-history-starter` beside this one, with none of this repo's history or family in it.

## What the first version has

- The two-page chapter, with the story on one side and the documents on the other, and the way the two take turns on a phone.
- `Excerpt`, `Source`, `Noted`, `Wanted` and the viewer, for showing and marking records.
- The menu and search, the front page, “Help fill the gaps”, “How we found it”, and “How we know” with its brick, frame and outline.
- The family tree, with a page for each person, linked to the passages that name them.
- A guide to making a trailer or a short film, `docs/making-a-film.md`, from the [Bankson film plans](archive/bankson-film.md) and `web/trailer/`.
- A smaller archive (people, places, sources, events) and one check for links and privacy that every build runs.
- Five short sample chapters about a made-up family, with records that say they are samples.

## What it does differently

- Nobody has to write code to make a chapter. What a passage shows is written inside the passage, so there is no `looks/` folder. Here each chapter has its own.
- An excerpt is a box on the full scan, cut by the browser. Here `web/tools/cut_papers.mjs` cuts files ahead of time.
- A passage says who it names with `people` on its `<Scene>`, not in a list at the top of the chapter. Leaving someone out doesn’t stop the build.
- The tree can hold people who aren’t a child or spouse of an ancestor, with a `relation` in our own words.
- It needs Node only, not Python.
- Its title, email address and web address are all in `family.config.ts`.

## The five chapters

The kit's default is one chapter for each grandparent's line, then one where all four meet. This site doesn't quite do that. The Finnarns have two chapters, Aberdeen brings the Kelmans to them, the Banksons and Lepharts share one, and then comes the union. The number came from what the records could fill, by the test in step 3 of the [chapter skill](../.agents/skills/family-chapter/SKILL.md). So the kit offers five as a place to start and takes any number.

## Still to bring over

In the order that would help another family most:

1. The map of a journey (`web/components/PaneStage.astro`, `web/lib/routes.ts`, `web/scripts/journey.ts`), written in a chapter like everything else.
2. A way to find an excerpt's box by dragging on the scan in the preview.
3. The chapter and research skills, without our names in them.
4. Family recordings and a video player (`web/components/Listen.astro`, `web/components/Video.astro`).
5. A rough cut maker, with a very short sample film, from the reusable half of `web/trailer/` (`render.mjs`, `encode.js`, `mp4.js`, `clips.js`, `stage.js`).

Left out on purpose: the story map, the films themselves, the fire maps, the AI drawings, and the page about surnames.

## Before it is published

- Alex adds to step 4 of the film guide: the tools, how faces and voices were kept the same, how many tries it took and what it cost.
- Read the sample chapters and the README.
- Agree to the MIT license, or choose another.
- Pick a name, and make the repository on GitHub as a template.
