# How We Got to Greenville

A place for our family to find the records behind our history, and to follow
where the family was, year by year, until everyone ended up in Greenville and
Darke County, Ohio.

## Where to look

- **The story map** (`index.html`) — follow the family across the map, year by
  year.
- **[The story](story.md)** — who everyone was and how they got here.
- **[The records](sources.md)** — every source, what it shows, and where to
  see it.
- **[Places by year](data/places.json)** — the data behind the map and
  timeline.
- **[Research log](research-log.md)** — what has been checked, what is still
  unknown, and what to look for next.

## The families

| Family | Where the trail starts | How far along |
|---|---|---|
| Finnarn | County Roscommon, Ireland, 1839 | Well covered to 1914, thinner after |
| Knee | Pennsylvania, then Germantown, Ohio | One source |
| Kelman | Aberdeen, Scotland, 1922 | One main source |
| Bankson | Darke County, 1924 | Just started |
| Lephart | Brown Township, Darke County, 1928 | Just started |

## How sure are we?

Every place in the data carries one of these labels:

- **record** — written down at the time by someone outside the family, such as
  a newspaper report.
- **published** — printed later, such as an obituary.
- **family account** — the family's own telling, including the 1914 county
  history sketch.
- **family memory** — something we know but have not found written down.
- **inferred** — worked out from other facts. The note says how.

## Adding something

Photos, letters, stories, and corrections are all welcome. The most useful
things to include are who, where, roughly when, and how you know.

## The story map

Open `index.html` in a browser. Double-clicking the file works, though the map
and lettering need an internet connection.

Move through the years with the slider, the arrows, or Play, and the map flies
to wherever the family was. Click an object, on the map or in the side panel,
to open the story behind it.

To change it:

- **`data/stops.json`** holds the stops: the text, the objects, and their
  stories.
- **`data/places.json`** holds who was where, and how we know.
- Run `python3 build.py` after editing either one. It checks for mistakes and
  updates the page.
- `site/` holds the page's design, drawings, and map behavior.

Ideas for later: a family tree that links each person to their places, and
photos in the stories.

Ground rules for anything family can open online:

- No exact birth dates or other private details for living people.
- Show the 1914 book pages in full. For obituaries, summarize and link. For the
  1897 newspaper notice, show the words and link to the image.
- Guesses should look different from documented facts.
