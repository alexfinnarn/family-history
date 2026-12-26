# The Bankson film

A short film, 5:44 long, of Abraham Bankson’s court case. It is [on Vimeo](https://vimeo.com/1257967335) and plays on [the videos page](../../pages/videos.astro) and in [the Banksons and the Lepharts](../../content/chapters/bankson-lephart.mdx). The story comes from the [1853 court record](../../../research/transcripts/1853-bankson-v-hiller.md). What we imagined, and what we mustn’t suggest, is in the [shot list](../../../plans/archive/bankson-film.md).

## What is here

| What | Where |
|---|---|
| The edit: every shot, how long it lasts and what is said over it | [cut.js](cut.js) |
| The film: dissolves, close-ups, cards and captions | [final.js](final.js) |
| Its sound | [final-sound.js](final-sound.js) |
| Every line, who says it and its page in the record | [lines.json](lines.json) |
| The narrator’s, lawyers’, foreman’s and Abraham’s readings, made with AI | `readings/` |

Git leaves out two things it needs:

- **The clips,** 60 files and about 580 MB, go in `clips/`. A copy is in Alex’s private film repository, with the voice auditions and the first rough cut. `justice-close-01` came later, so add it there. It takes the place of `justice`, who was a younger man than the one at the hearing.
- **The music,** `web/trailer/theme.mp3`, is “Watch Chimes” from *For a Few Dollars More*. It isn’t ours, so it stays out of the repository. A copy is in Google Drive.

## To make it again

`npm run bankson:final` takes about two and a half minutes and needs Google Chrome. It writes three sizes to `web/trailer/`: `bankson-final.mp4` at 1080p, `bankson-final-small.mp4` at 720p, and `bankson-final-phone.mp4`, which is under 30 MB. To look at single moments, use `node web/trailer/render.mjs bankson-final --stills <folder> [seconds ...]`.

The first rough cut, and gray copies of the drawings the clips were made from, were taken out once the film was finished. They are in git [as of December 26, 2026](https://github.com/alexfinnarn/family-history/tree/41d61dd/web/trailer/bankson). The color originals are only in `originals/` on Alex’s Mac, which git ignores.

## Rules that don’t bend

- **Abraham’s face is never seen,** at any age, not even from the side. In the bed clip his outline shows as he sits up, so the film dissolves past it.
- **Murphy has no face.**
- **The record’s words are said exactly.** Lines with a `page` in `lines.json` are from the record. The rest are ours, and are captioned with an asterisk.
- **No letters or numbers made by the generator.** Captions, cards and sums come from the code.
- **The music isn’t moved.** The coins, the swell and the dedication’s bell are cut to it.
