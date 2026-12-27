# How We Got to Greenville

A place for our family to find the records behind our history, and to follow where the family was, year by year, until everyone ended up in Greenville and Darke County, Ohio.

## Where to look

- **The chapters** — the story told through the records themselves. Five are built, from a farm in Roscommon in 1839 to one family in Darke County. Four of them still have empty places for records and photographs. See [Reading the site](#reading-the-site).
- **The family tree** — a page for each person: their family, where they come into the chapters, and what we know.
- **The story map** — follow the family across the map, year by year.
- **What our names mean** — where eight family surnames probably come from, and how our records spell them.
- **The videos** — *Two Suits of Clothes*, a short film of Abraham Bankson’s court case, and the trailer.
- **[The story](research/story.md)** — who everyone was and how they got here.
- **How we found it** — where the records came from, what the search taught us, and how to start your own.
- **[The records](research/sources.md)** — every source, what it shows, and where to see it.
- **[Research log](research/log.md)** — what has been checked and what it showed.
- **[What to look for next](research/next.md)** — what is still unknown.

## How it's organized

| Folder | What's in it |
|---|---|
| [`research/`](research/) | What we know and how we know it: facts, scans, notes |
| [`web/`](web/) | The website: chapters and the story map |
| [`docs/`](docs/) | [What the project is for](docs/purpose.md) and [how to work on it](docs/workflow.md) |
| [`plans/`](plans/) | [Planned chapters](plans/chapters.md) and past plans |

## The families

| Family | Where the trail starts | How far along |
|---|---|---|
| Finnarn | County Roscommon, Ireland, 1839 | Followed from Roscommon through the livery, the war, the farms and the Farmers Union. The Reed, Riggin and McClellan lines reach 1850 or earlier. |
| Knee | Pennsylvania, then Germantown, Ohio | In German Township by 1850, with court and vital records |
| Kelman | Aberdeen, Scotland, 1922 (obituary) | Jeannie crossed on the Queen Mary, which docked in New York on February 10, 1946. Earlier records wait on Scotland’s People. |
| Bankson | Darke County, 1833 (Abraham bound out at two) | Blanche Robbins’s line goes back past 1850. Abraham’s parents are still open. |
| Lephart | Pennsylvania, 1843 (reported in the 1900 census) | Two households in Darke County by 1850. The biography recounts Augustus’s 1836 crossing. Alice Dunham’s parents named, and her life followed to 104 in the *Daily Advocate*. |

## How sure are we?

Every place in the data carries one of these labels:

- **record** — written down at the time by someone outside the family, such as a newspaper report.
- **published** — printed later, such as an obituary.
- **family account** — the family's own telling, including the 1914 county history sketch.
- **family memory** — something remembered by the family, still to be checked against records.
- **inferred** — worked out from other facts. The note says how.

## Adding something

Photos, letters, stories, and corrections are all welcome. The most useful things to include are who, where, roughly when, and how you know.

## Reading the site

```bash
npm install
npm run web:dev -- --port 4330
```

Then open http://localhost:4330. The front page lists every chapter and links to the videos, the story map, the family tree, what our names mean, how we found it all, and what’s still missing, and the top of each page leads back to it. The Menu button on every page goes anywhere else, including straight to a passage of the chapter you’re reading, and searches the whole site. For search to work in this preview, run `npm run web:build` once first.

In the story map, choose both sides or follow one family at a time. Move through the years with the slider, the arrows, or Play, and the map flies to wherever the family was. Click an object, on the map or in the side panel, to open the story behind it. To see only the map, open `web/story-map/index.html`. The map and lettering need an internet connection.

Ideas for later: links from each person to their places on a map.
