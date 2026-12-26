# Handoff: the animated Bankson film

**Finished December 25, 2026.** The film is [on Vimeo](https://vimeo.com/1257967335) and in [the Banksons and the Lepharts](../../web/content/chapters/bankson-lephart.mdx). [Its own notes](../../web/trailer/bankson/README.md) say how it was made. This page is kept as it was written.

For whoever makes the next version, a person or an agent, with no need to have seen the work so far. The job is to turn the rough cut into a fully animated film. The story, the order of the shots, the words and the 69 drawings are done. A video generator makes the drawings move and speaks the lines. The film’s own code still puts it together.

## What it should be

The same film, 4:34 long, where every picture is alive: the snow, the axe, the fire, faces that speak. It should look like an old wood engraving that woke up. It shouldn’t look like a cartoon, a photograph or a video game.

**Try four clips first,** then stop and show Alex. They test the four hard things, and most of the money is spent after them.

| Clip | What it tests |
|---|---|
| `window` | Movement with nobody speaking, and a drawing that stays a drawing |
| `trustee-2-feeding` | A face speaking our words, in time |
| `chop-09` | Starting on one picture and ending on another |
| `widow` | Six seconds of silence, one tear, and then a voice |

## What you have

| What | Where |
|---|---|
| The rough cut: the timing, the cuts and the order | bankson-rough-cut.mp4 |
| The story, what’s in the record, and what isn’t | [bankson-film.md](bankson-film.md) |
| Every spoken line, who says it and when | [lines.json](../../web/trailer/bankson/lines.json) |
| The drawings, all named `film-….png` | `web/trailer/bankson/drawings/` |
| How the drawings were made, to match one or make one again | [bankson-film-prompts.md](bankson-film-prompts.md) |
| The film’s code: pictures, sound, and the maker | [shots.js](https://github.com/alexfinnarn/family-history/blob/41d61dd/web/trailer/bankson/shots.js), [sound.js](https://github.com/alexfinnarn/family-history/blob/41d61dd/web/trailer/bankson/sound.js), [render.mjs](../../web/trailer/render.mjs) |
| The music, which Git ignores | `web/trailer/theme.mp3`, with a copy in Google Drive |

## Rules that don’t bend

- **Abraham’s face is never seen,** at any age, not even from the side or in a reflection. He is family. Generators like to turn people around, so watch every clip of him to the end.
- **The record’s words are said exactly.** Those lines have a `page` in `lines.json`. Don’t let the tool fix their grammar. If a voice changes one word, make it again.
- **Our own words stay marked.** The captions with asterisks, the note at the start and the closing card all stay.
- **No letters or numbers made by the generator.** Captions, cards, dates and dollar amounts come from the code.
- **Abraham is the one suing, and the estate owes the money.** The jurors’ pockets are a joke about how close they shaved it, and the small line under the coins says so.
- **Murphy has no face, and the voice is nobody’s.** Don’t name an actor or a film in a prompt, and don’t ask for a voice like a real person’s.
- **Nothing cruel and nothing cozy** in the farm scenes. We don’t know how Murphy treated him.
- **No parents, no Christmas tree, no Santa Claus.** The rest of what we mustn’t suggest is in [the shot list](bankson-film.md#what-we-dont-know-and-mustnt-suggest).

## Before you start

1. **Make three drawings again:** `film-table.png`, `film-juror-8.png` and `film-juror-8-down.png`. The reasons and the new prompts are in [the prompts](bankson-film-prompts.md#to-make-again).
2. **Fit the drawings to the tool.** They are about 21:9. If the tool makes 21:9, use them as they are. If it makes 16:9, put each on a black 1920 × 1080 picture, 1920 wide and in the middle, so the tool doesn’t cut off the sides. Leave the line about black bars out of the prompts if there are none.
3. **Choose the tool** with the four test clips, on two tools if you can.

### What the tool must do

- **Start from a picture, and end on another.** 20 of the 49 clips have both.
- **Speak a line we give it,** with the mouth in time.
- **Make 10 seconds or more in one clip.** The longest speaking clip is `judge-question`, at 11 seconds. With a shorter limit, split it before “Or shall.”
- **Keep a voice from clip to clip,** best of all from a recording you give it. This is the thing most likely to go wrong.

What we found in December 2026, by reading and not by trying them:

| Tool | Longest clip | Start and end pictures | Speech | Takes a voice to match | 21:9 |
|---|---|---|---|---|---|
| FLUX 3.1 Video | 20 s | Not stated | Yes, with lips in time | Takes sound clips as guides | Yes |
| Seedance 2.5 | 30 s | Not stated | Yes | Takes sound clips as guides | Not stated |
| Kling 4.0 | 30 s | Takes up to 10 key pictures | Yes | Not stated | Not stated |
| Veo 3.1 | 8 s | Yes | Yes, with lips in time | Not stated | No |

**Test FLUX 3.1 and Seedance 2.5 first.** They are the two that say they take sound as a guide, and that is the hardest part. Veo is the one we know takes a start and an end picture, but its clips are too short for the widow and the judge. This comes from [one comparison](https://agentscamp.com/guides/comparisons/best-ai-video-generators-2026) updated December 17, [another](https://pixo.video/blog/seedance-vs-veo-vs-kling) updated November 8, and [Google’s page on Veo](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/video/generate-videos-from-first-and-last-frames). These tools change every few weeks, so check the maker’s own page before paying.

## Voices

The voices are made with the pictures. Paste each description the same way every time, because a changed word can change the voice. They are already in the prompts below.

| Speaker | Voice to ask for | Clips |
|---|---|---|
| The clerk | A man of about fifty with a clear, even voice, reading aloud from a ledger with no feeling in it | `voice-clerk-1`, `voice-clerk-2`, `voice-clerk-3`, `voice-clerk-4`, `voice-clerk-5` |
| The bald trustee | A heavy man of about sixty with a slow, gravelly voice | `trustee-1-left`, `trustee-1-speaks` |
| The trustee in spectacles | A man of about forty with a tired, plain, middle-pitched voice | `trustee-2-forward`, `trustee-2-feeding` |
| The old trustee | A thin man of about seventy with a soft, cracked voice | `trustee-3-two` |
| Murphy | A man with a very low, dry, quiet voice, who says no more than he has to | `door` |
| The estate’s man | A brisk man of about forty-five with a hard, clear voice | `hearing-clothed` |
| Margaret | A woman of about seventy with a worn, steady country voice | `hearing-clothed`, `widow` |
| Abraham | A young man of twenty-one with a plain, quiet country voice, who does not raise it | `hearing-stands`, `voice-abraham-1`, `voice-abraham-2` |
| The justice of the peace | A farmer of about fifty with a deep, kind, unhurried voice | `hearing-ever`, `justice` |
| The estate’s lawyer | A man of about thirty-five with a smooth, bright voice, pleased with himself | `lawyer-appeal`, `lawyer-promise`, `voice-lawyer` |
| The judge | A man of about sixty-five with a dry, thin, precise voice | `judge-ruling`, `judge-question` |
| The jury’s foreman | An old man with a rough, careful voice, reading something out in public | `voice-jury` |

- **Get each voice right once, then keep it.** Choose the best clip of each speaker, and give its sound to the tool as a guide for all their others.
- **Abraham first.** He has six lines and we never see his mouth, so the voice is all there is of him. His line at the hearing and his long speech have to be one person.
- **If a voice won’t hold still,** make all of that speaker’s lines in one take and use only the sound. For the faces we see, that needs a tool that can move a mouth to a recording.
- **Relatives’ voices** are set aside for this version. [The notes on them](bankson-film-voices.md) still say how each line should sound.

## What the film adds afterward

Don’t ask the generator for any of these:

- **Captions, cards, the running total and the money cards.**
- **The cross of light** that comes over the bed and goes to the pegs.
- **The watch chimes.** They start on the click of the watch and end the film, and the jury’s cuts are timed to them.
- **The old-film color and grain,** which also hides small changes between clips.
- **Slow moves in and out.** The code makes them, except in `square` and `widow`.
- **The dedication,** which stays as it is, still, for the last ten seconds.

## The clips

There are 49 clips and 9 voice takes. Together the clips need about 3.6 minutes of picture, before second tries. “It needs” is the longest piece the film uses, so make each clip at least that long and trim it. Many are shorter than any tool will make: ask for the shortest it has, and keep the best part. Some are used in more than one place.

Save each as `web/trailer/bankson/clips/<name>.mp4`. Git ignores that folder, so keep a copy in Google Drive. The start and end pictures are in `web/trailer/bankson/drawings/`.

### The opening

#### `square`

**Start:** `film-square.png`. **In the film at** 0:00. **It needs** 12.0 s. If 12 seconds is too long for the tool, make two, and start the second from the last frame of the first.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

A small town square on Christmas Day, 1833, in light falling snow. The sleigh crosses from left to right. The children throw snowballs. People walk by with their baskets and greenery. The camera drifts slowly toward the lit window at the right, and ends close on the small dark shape of the child in it, who does not move.

Sound: only sleigh bells, boots in snow, and people talking far off with no clear words.

Nobody speaks, and no mouth moves. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `window`

**Start:** `film-window.png`. **In the film at** 0:12, 0:26. **It needs** 6.5 s. One take, cut in two: the horse is in view for the first part and leaves in the second.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

Seen from inside. Outside the window, the older child walks from right to left pulling the wooden horse, passes behind the frame, and is gone by the end, leaving only the snow. The very small boy inside keeps one hand on the glass and turns his head a little to follow it. Light snow falls outside. The camera does not move.

Sound: only the street outside, muffled by the glass.

Nobody speaks, and no mouth moves. We never see the small boy’s face, not even in the glass. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `trustee-1-left`

**Start:** `film-trustee-1.png`. **In the film at** 0:16. **It needs** 3.3 s. **Speaks:** `left`.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

He looks at us, waits a moment, and speaks. The camera does not move.

Sound: A heavy man of about sixty with a slow, gravelly voice, says: “Is there no one left to take him?” Say only those words, exactly, and nothing else. Behind it, only a quiet room.

No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `trustee-2-forward`

**Start:** `film-trustee-2.png`. **In the film at** 0:19. **It needs** 2.8 s. **Speaks:** `forward`. `film-trustee-2-down.png` and `film-trustee-2-speaks.png` show his eyes and his mouth. They have no wall behind him, so they are guides and not end pictures.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

He speaks, and then looks down at the paper. The camera does not move.

Sound: A man of about forty with a tired, plain, middle-pitched voice, says: “No one who’ll come forward.” Say only those words, exactly, and nothing else. Behind it, only a quiet room.

No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `trustee-3-two`

**Start:** `film-trustee-3.png`. **In the film at** 0:22. **It needs** 4.0 s. **Speaks:** `two`.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

He speaks without taking his eyes off the window we can’t see, at the left. The camera does not move.

Sound: A thin man of about seventy with a soft, cracked voice, says: “He’s two years old. And it’s Christmas Day.” Say only those words, exactly, and nothing else. Behind it, only a quiet room.

No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `trustee-2-feeding`

**Start:** `film-trustee-2.png`. **In the film at** 0:28. **It needs** 4.1 s. **Speaks:** `feeding`.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

He blinks, speaks, and looks down when he has said it. The camera does not move.

Sound: A man of about forty with a tired, plain, middle-pitched voice, says: “He’ll want feeding tomorrow, same as today.” Say only those words, exactly, and nothing else. Behind it, only a quiet room.

No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `trustee-1-speaks`

**Start:** `film-trustee-1.png`. **In the film at** 0:32. **It needs** 2.5 s. **Speaks:** `speaks`.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

He looks slowly to one side and then the other, and speaks. The camera does not move.

Sound: A heavy man of about sixty with a slow, gravelly voice, says: “Who speaks for the boy?” Say only those words, exactly, and nothing else. Behind it, only a quiet room.

No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `window-alone`

**Start:** the last frame of `window`. **In the film at** 0:35, 2:49. **It needs** 6.6 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

Seen from inside. The very small boy stands with one hand on the glass, looking out at the empty snow. He breathes. Light snow falls outside. Nothing else happens. The camera does not move.

Sound: only a very quiet room.

Nobody speaks, and no mouth moves. We never see the small boy’s face, not even in the glass. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `door`

**Start:** `film-door.png`. **In the film at** 0:38. **It needs** 3.9 s. **Speaks:** `take`.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

Wind moves the hem of the poncho, snow blows past the man, and smoke rises from his cigar. He slowly lifts his head an inch and speaks. He doesn’t come in. The camera does not move.

Sound: A man with a very low, dry, quiet voice, who says no more than he has to, says: “I’ll take him.” Say only those words, exactly, and nothing else. Behind it, only wind.

His face stays in black shadow, with no features at all. We hear him, but don’t see his mouth. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `table`

**Start:** `film-table.png`. **In the film at** 0:42, 2:34. **It needs** 13.0 s. Make this picture again first. The voices over it are takes `voice-clerk-1` and `voice-lawyer`.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

One trustee slides the paper across the table, and another dips the quill and signs. The man in the poncho stands and waits. The very small boy at the window doesn’t turn around. The camera does not move.

Sound: only a pen scratching on paper.

Nobody speaks, and no mouth moves. We never see the boy’s face. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

### The work

#### `chop-05`

**Start:** `film-chop-05.png`. **End:** `film-chop-05-down.png`. **In the film at** 0:55, 2:56. **It needs** 3.6 s. The film plays one swing every 1.8 seconds, so play it twice and trim it so the axe lands on the sound.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

A small boy of about five, much too small for the job, holds a hatchet over his head. He brings it down and splits the log in one clean swing, and stops there. The camera does not move.

Sound: only one axe blow in wood, as it lands.

Nobody speaks, and no mouth moves. We never see the boy’s face, not even from the side. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `chop-09`

**Start:** `film-chop-09.png`. **End:** `film-chop-09-down.png`. **In the film at** 0:58, 2:58. **It needs** 3.6 s. The film plays one swing every 1.8 seconds, so play it twice and trim it so the axe lands on the sound.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

A boy of about nine holds an axe over his head. He brings it down and splits the log in one clean swing, and stops there. The camera does not move.

Sound: only one axe blow in wood, as it lands.

Nobody speaks, and no mouth moves. We never see the boy’s face, not even from the side. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `chop-13`

**Start:** `film-chop-13.png`. **End:** `film-chop-13-down.png`. **In the film at** 1:02, 3:02. **It needs** 3.6 s. The film plays one swing every 1.8 seconds, so play it twice and trim it so the axe lands on the sound.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

A thin boy of about thirteen holds an axe over his head. He brings it down and splits the log in one clean swing, and stops there. The camera does not move.

Sound: only one axe blow in wood, as it lands.

Nobody speaks, and no mouth moves. We never see the boy’s face, not even from the side. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `chop-17`

**Start:** `film-chop-17.png`. **End:** `film-chop-17-down.png`. **In the film at** 1:15, 3:00. **It needs** 3.6 s. The film plays one swing every 1.8 seconds, so play it twice and trim it so the axe lands on the sound.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

A boy of seventeen holds an axe over his head. He brings it down and splits the log in one clean swing, and stops there. The camera does not move.

Sound: only one axe blow in wood, as it lands.

Nobody speaks, and no mouth moves. We never see the boy’s face, not even from the side. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `chop-21`

**Start:** `film-chop-21.png`. **End:** `film-chop-21-down.png`. **In the film at** 1:19. **It needs** 3.6 s. The film plays one swing every 1.8 seconds, so play it twice and trim it so the axe lands on the sound.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

A strong young man of twenty-one holds an axe over his head. He brings it down and splits the log in one clean swing, and stops there. The camera does not move.

Sound: only one axe blow in wood, as it lands.

Nobody speaks, and no mouth moves. We never see the young man’s face, not even from the side. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `chop-done`

**Start:** `film-chop-21-done.png`. **In the film at** 1:22, 3:10. **It needs** 5.7 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

The axe stays in the block. The young man stands with his arms at his sides, looking over the field. He breathes out, and lifts his head a little. The grass moves. The camera does not move.

Sound: only light wind.

Nobody speaks, and no mouth moves. We never see the young man’s face, not even from the side. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `meat`

**Start:** `film-meat.png`. **In the film at** 1:05. **It needs** 1.2 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

A little steam rises from the meat. The camera does not move.

No sound.

No people. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `drink`

**Start:** `film-drink.png`. **In the film at** 1:07. **It needs** 1.2 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

The water trembles, and light moves on it. The camera does not move.

No sound.

No people. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `washing`

**Start:** `film-washing.png`. **In the film at** 1:08. **It needs** 1.2 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

Water drips from the wet shirt. The camera does not move.

No sound.

No people. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `lodging`

**Start:** `film-lodging.png`. **In the film at** 1:09. **It needs** 1.2 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

Dust drifts in the light from the small window. The camera does not move.

No sound.

No people. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `apparel`

**Start:** `film-apparel.png`. **In the film at** 1:10. **It needs** 2.0 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

The mended shirt swings on the line in the wind. The camera does not move.

No sound.

No people. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `summer`

**Start:** `film-summer.png`. **In the film at** 1:12. **It needs** 1.5 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

The man with his back to us swings the scythe once, and the grass falls. The camera does not move.

No sound.

Nobody speaks, and no mouth moves. We never see the young man’s face, not even from the side. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `winter`

**Start:** `film-winter.png`. **In the film at** 1:14. **It needs** 1.5 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

The man walks away from us through the snow with the wood in his arms. The camera does not move.

No sound.

Nobody speaks, and no mouth moves. We never see the young man’s face, not even from the side. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `bed`

**Start:** `film-bed.png`. **End:** `film-bed-up.png`. **In the film at** 1:25. **It needs** 17.0 s. The film lays the cross of light over this, so it must not make its own. Hold the last frame to fill the 17 seconds.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

The young man lies still, only a black shape. After a moment he wakes, slowly sits up in bed, and stays there, looking at the wall. He never gets up. The camera does not move.

Sound: only a quiet room before sunrise.

Nobody speaks, and no mouth moves. We never see the young man’s face, not even from the side. No light moves on the wall. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

### The hearing

#### `hearing`

**Start:** `film-hearing.png`. **In the film at** 1:42. **It needs** 12.4 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

People on the benches shift and settle. The man at the desk writes. The old woman in the white cap stands with her back to us and folds her hands. The camera does not move.

Sound: only a quiet room, a chair, a cough.

Nobody speaks, and no mouth moves. We never see the face of the young man in the patched coat. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `hearing-clothed`

**Start:** `film-hearing.png`. **In the film at** 1:54. **It needs** 11.0 s. **Speaks:** `clothed`, `cold`.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

The standing man with the hat turns to the old woman and asks his question. She lifts her head and answers him, with her back to us. The camera does not move.

Sound: A brisk man of about forty-five with a hard, clear voice, says: “Mrs. Murphy. Did your husband keep this boy clothed?” A woman of about seventy with a worn, steady country voice, says: “Benjamin did. That boy never went cold in my house.” Say only those words, exactly, and nothing else. Behind it, only a quiet room.

We never see the face of the young man in the patched coat. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `hearing-stands`

**Start:** `film-hearing.png`. **End:** `film-hearing-up.png`. **In the film at** 2:05. **It needs** 6.2 s. **Speaks:** `leave`.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

The young man in the patched coat gets up from the bench and speaks, with his back to us. Everyone turns to look at him. The camera does not move.

Sound: A young man of twenty-one with a plain, quiet country voice, who does not raise it, says: “Clothed to work, ma’am. He promised me two suits to leave in.” Say only those words, exactly, and nothing else. Behind it, only a quiet room.

We never see the young man’s face, not even from the side. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `hearing-ever`

**Start:** `film-hearing.png`. **In the film at** 2:11. **It needs** 2.8 s. **Speaks:** `ever`.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

The man behind the desk puts down his pen, looks up at the old woman, and asks her quietly. The camera does not move.

Sound: A farmer of about fifty with a deep, kind, unhurried voice, says: “Mrs. Murphy. Did he ever get them?” Say only those words, exactly, and nothing else. Behind it, only a quiet room.

We never see the face of the young man in the patched coat. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `widow`

**Start:** `film-widow.png`. **End:** `film-widow-tear.png`. **In the film at** 2:14. **It needs** 9.3 s. **Speaks:** `never`.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

She looks down and says nothing for about six seconds. Her eyes fill. She raises them to us, and one tear runs down one cheek. Only then does she speak, very quietly. The camera moves in on her face, very slowly.

Sound: A woman of about seventy with a worn, steady country voice, says: “No, sir. He never did.” Say only those words, exactly, and nothing else. Behind it, only a quiet room.

She doesn’t sob. The silence before she speaks matters more than the words. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `justice`

**Start:** `film-justice.png`. **In the film at** 2:23. **It needs** 7.3 s. **Speaks:** `asks`, `pays`. The film cuts to $60.12 after about two seconds, and his voice goes on under it.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

He looks at us, nods once, and speaks. He pauses between the two sentences. The camera does not move.

Sound: A farmer of about fifty with a deep, kind, unhurried voice, says: “The young man asks for sixty dollars and twelve cents.” Then the same voice says: “The estate will pay him.” Say only those words, exactly, and nothing else. Behind it, only a quiet room.

No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

### The argument

#### `lawyer-appeal`

**Start:** `film-lawyer.png`. **In the film at** 2:31. **It needs** 3.8 s. **Speaks:** `appeal`.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

He lifts the paper a little higher and speaks to someone at the left. The camera does not move.

Sound: A man of about thirty-five with a smooth, bright voice, pleased with himself, says: “Your Honor, the estate appeals.” Say only those words, exactly, and nothing else. Behind it, only a quiet room.

No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `lawyer-promise`

**Start:** `film-lawyer.png`. **In the film at** 2:44. **It needs** 4.7 s. **Speaks:** `promise`.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

He lowers the paper, spreads his other hand, and speaks as if it were obvious. The camera does not move.

Sound: A man of about thirty-five with a smooth, bright voice, pleased with himself, says: “He can’t sue on a promise nobody made to him.” Say only those words, exactly, and nothing else. Behind it, only a quiet room.

No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `hearth`

**Start:** `film-hearth.png`. **In the film at** 3:04. **It needs** 5.7 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

The fire flickers, and its light moves over the boy and the stones. He turns one page. The camera does not move.

Sound: only a wood fire.

Nobody speaks, and no mouth moves. We never see the boy’s face, and there are no letters on the pages. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `man`

**Start:** `film-man.png`. **In the film at** 3:15, 3:41, 3:54, 4:04. **It needs** 6.4 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

The young man in the patched coat stands with his back to us. He breathes, straightens, and lifts his head. The camera does not move.

Sound: only a large quiet room.

Nobody speaks, and no mouth moves. We never see the young man’s face, not even from the side. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `judge-ruling`

**Start:** `film-judge.png`. **End:** `film-judge-right.png`. **In the film at** 3:22. **It needs** 5.7 s. **Speaks:** `ruling`, `heard`.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

Looking to our left, he speaks the first two words flatly. Then he turns to our right, looks down at someone, and says the rest more gently. The camera does not move.

Sound: A man of about sixty-five with a dry, thin, precise voice, says: “Demurrer overruled”. Then the same voice says: “The young man may be heard.” Say only those words, exactly, and nothing else. Behind it, only a quiet room.

No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

### The judge and the jury

#### `jury`

**Start:** `film-jury.png`. **In the film at** 3:28. **It needs** 2.5 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

Twelve men sit stiffly. One swallows. One looks sideways at another. Nobody moves much. The camera does not move.

Sound: only a large quiet room.

Nobody speaks, and no mouth moves. There are always exactly twelve men. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `judge-question`

**Start:** `film-judge.png`. **End:** `film-judge-right.png`. **In the film at** 3:30. **It needs** 11.0 s. **Speaks:** `gentlemen`, `pay`, `tales`.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

Looking to our left at the jury, he says the first two sentences. Then he turns slowly to our right, raises one eyebrow, and says the last one dryly. The camera does not move.

Sound: A man of about sixty-five with a dry, thin, precise voice, says: “Gentlemen of the jury.” Then the same voice says: “How much shall the estate pay, say you?” Then the same voice says: “Or shall this young man pay the estate, for his tall tales?” Say only those words, exactly, and nothing else. Behind it, only a quiet room.

No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `watch`

**Start:** `film-watch-shut.png`. **End:** `film-watch.png`. **In the film at** 3:43, 3:51, 4:01, 4:04. **It needs** 2.6 s. The chimes start on the click. The later cuts use the end of this clip.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

The thumb presses, and the lid of the pocket watch springs open. Then only the hands of the watch move. The camera does not move.

Sound: only one small click as the lid opens.

No numbers on the dial. One hand, with five fingers. No face. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `widow-watching`

**Start:** `film-widow-up.png`. **In the film at** 3:47, 4:00, 4:03. **It needs** 1.7 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

She watches something in front of her, blinks once, and holds her mouth tight. The camera does not move.

No sound.

Nobody speaks, and no mouth moves. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `juror-1`

**Start:** `film-juror-1.png`. **End:** `film-juror-1-down.png`. **In the film at** 3:49. **It needs** 2.9 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

He looks sideways at the man beside him. Then he looks down at the coin and puts it on the table, slowly, as if it hurts. The camera does not move.

Sound: only one coin on wood.

Nobody speaks, and no mouth moves. The coin is a plain disk. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `juror-2`

**Start:** `film-juror-2.png`. **End:** `film-juror-2-down.png`. **In the film at** 3:52. **It needs** 1.5 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

He looks sideways at the man beside him. Then he looks down at the coin and puts it on the table, with a small sigh. The camera does not move.

Sound: only one coin on wood.

Nobody speaks, and no mouth moves. The coin is a plain disk. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `juror-3`

**Start:** `film-juror-3.png`. **End:** `film-juror-3-down.png`. **In the film at** 3:55, 4:04. **It needs** 1.3 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

He looks sideways at the man beside him. Then he looks down at the coin and puts it on the table, quickly, before he can change his mind. The camera does not move.

Sound: only one coin on wood.

Nobody speaks, and no mouth moves. The coin is a plain disk. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `juror-4`

**Start:** `film-juror-4.png`. **End:** `film-juror-4-down.png`. **In the film at** 3:56. **It needs** 1.0 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

He looks sideways at the man beside him. Then he looks down at the coin and puts it on the table, without a flicker. The camera does not move.

Sound: only one coin on wood.

Nobody speaks, and no mouth moves. The coin is a plain disk. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `juror-5`

**Start:** `film-juror-5.png`. **End:** `film-juror-5-down.png`. **In the film at** 3:57. **It needs** 0.8 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

He looks sideways at the man beside him. Then he looks down at the coin and puts it on the table, with a shaking hand. The camera does not move.

Sound: only one coin on wood.

Nobody speaks, and no mouth moves. The coin is a plain disk. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `juror-6`

**Start:** `film-juror-6.png`. **End:** `film-juror-6-down.png`. **In the film at** 4:03. **It needs** 0.3 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

He looks sideways at the man beside him. Then he looks down at the coin and puts it on the table, and pats his empty pocket. The camera does not move.

Sound: only one coin on wood.

Nobody speaks, and no mouth moves. The coin is a plain disk. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `juror-7`

**Start:** `film-juror-7.png`. **End:** `film-juror-7-down.png`. **In the film at** 4:04. **It needs** 0.2 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

He looks sideways at the man beside him. Then he looks down at the coin and puts it on the table, and pushes up his spectacles. The camera does not move.

Sound: only one coin on wood.

Nobody speaks, and no mouth moves. The coin is a plain disk. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `juror-8`

**Start:** `film-juror-8.png`. **End:** `film-juror-8-down.png`. **In the film at** 3:45. **It needs** 1.7 s. Make both pictures again first.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

He looks sideways at the man beside him, then down at the coin in his hand, but doesn’t let go of it yet. The camera does not move.

No sound.

Nobody speaks, and no mouth moves. The coin is a plain disk. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `jury-pockets`

**Start:** `film-jury.png`. **End:** `film-jury-pockets.png`. **In the film at** 3:58, 4:02. **It needs** 1.5 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

All at once the men in the back row stand, dig in their pockets, pull the white linings inside out, and drop coins on the table. The heap grows. It is a little funny, and they are serious about it. The camera does not move.

Sound: only many coins on wood.

Nobody speaks, and no mouth moves. There are always exactly twelve men. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `last`

**Start:** `film-last.png`. **In the film at** 4:00, 4:05. **It needs** 0.9 s.

```text
Animate this picture. It is a black-and-white wood engraving, and it stays one from the first frame to the last: fine black lines and cross-hatching on white, no color, no gray wash, nothing photographic or three-dimensional. Keep the drawing, the people, their clothes and the room exactly as they are. The black bars at the top and bottom stay black and empty.

The last coin drops from the open hand onto the heap, rolls, and lies flat. The hand stays open, and it is empty. The camera does not move.

Sound: only one coin landing on other coins.

The coins are plain disks. One hand, with five fingers. No face. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

### Voices with no mouth to match

These people speak over other pictures, so only the sound is kept. Make each as a clip on a picture where nobody’s mouth shows, and throw the picture away. If the tool can make speech by itself in the same voice, use that.

#### `voice-clerk-1`

**Start:** `film-table.png`. **Speaks:** `bound`.

```text
Animate this picture. Nothing in it moves, and the camera does not move.

Sound: a voice from outside the picture. A man of about fifty with a clear, even voice, reading aloud from a ledger with no feeling in it, says: “Abraham Bankson a poor boy was then and there bound an apprentice to the said Benjamin Murphy, to learn and be taught the art trade or mystery of farming”. Say only those words, exactly, and nothing else. No room noise.

No mouth moves. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `voice-clerk-2`

**Start:** `film-chop-05.png`. **Speaks:** `habits`, `allow`.

```text
Animate this picture. Nothing in it moves, and the camera does not move.

Sound: a voice from outside the picture. A man of about fifty with a clear, even voice, reading aloud from a ledger with no feeling in it, says: “to train him to habits of obedience, industry, and Morality”. Then the same voice says: “and to provide for and allow him”. He waits a second between the two parts. Say only those words, exactly, and nothing else. No room noise.

No mouth moves. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `voice-clerk-3`

**Start:** `film-meat.png`. **Speaks:** `meat`, `drink`, `washing`, `lodging`, `apparel`, `summer`, `winter`.

```text
Animate this picture. Nothing in it moves, and the camera does not move.

Sound: a voice from outside the picture. A man of about fifty with a clear, even voice, reading aloud from a ledger with no feeling in it, says: “meat”. Then the same voice says: “drink”. Then the same voice says: “washing”. Then the same voice says: “lodging”. Then the same voice says: “and wearing apparel”. Then the same voice says: “for summer”. Then the same voice says: “and winter”. He leaves a full second of silence after each one. Say only those words, exactly, and nothing else. No room noise.

No mouth moves. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `voice-clerk-4`

**Start:** `film-bed.png`. **Speaks:** `bible`, `suits`.

```text
Animate this picture. Nothing in it moves, and the camera does not move.

Sound: a voice from outside the picture. A man of about fifty with a clear, even voice, reading aloud from a ledger with no feeling in it, says: “to give to the said apprentice one new Bible”. Then the same voice says: “and at least two suits of Common wearing apparel”. He waits a second between the two parts. Say only those words, exactly, and nothing else. No room noise.

No mouth moves. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `voice-clerk-5`

**Start:** `film-hearing.png`. **Speaks:** `sworn`.

```text
Animate this picture. Nothing in it moves, and the camera does not move.

Sound: a voice from outside the picture. A man of about fifty with a clear, even voice, reading aloud from a ledger with no feeling in it, says: “John Wharry, John H. Martin, John Glines, and Margaret Murphy, sworn and Examined as witnesses”. Say only those words, exactly, and nothing else. No room noise.

No mouth moves. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `voice-lawyer`

**Start:** `film-table.png`. **Speaks:** `signed`, `party`.

```text
Animate this picture. Nothing in it moves, and the camera does not move.

Sound: a voice from outside the picture. A man of about thirty-five with a smooth, bright voice, pleased with himself, says: “Three trustees signed this paper, and Benjamin Murphy signed it.” A brisk man of about forty-five with a hard, clear voice, says: “Abraham Bankson was and is not a party to the same”. He reads the second part slowly, from the paper. Say only those words, exactly, and nothing else. No room noise.

No mouth moves. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `voice-abraham-1`

**Start:** `film-man.png`. **Speaks:** `sign`, `wood`.

```text
Animate this picture. Nothing in it moves, and the camera does not move.

Sound: a voice from outside the picture. A young man of twenty-one with a plain, quiet country voice, who does not raise it, says: “I was two years old. I couldn’t sign my name. I couldn’t say it.” Then the same voice says: “I cut his wood. I broke his ground. I brought his harvests in, every year I could stand.” He waits a second after each sentence. Say only those words, exactly, and nothing else. No room noise.

No mouth moves. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `voice-abraham-2`

**Start:** `film-man.png`. **Speaks:** `nights`, `side`, `man`.

```text
Animate this picture. Nothing in it moves, and the camera does not move.

Sound: a voice from outside the picture. A young man of twenty-one with a plain, quiet country voice, who does not raise it, says: “Nights, I had a Bible. That was all the comfort there was.” Then the same voice says: “I kept my side of it. Every day, for eighteen years.” Then the same voice says: “And I walked out of there a man, without a proper suit to my name.” He waits two seconds between the three parts. Say only those words, exactly, and nothing else. No room noise.

No mouth moves. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

#### `voice-jury`

**Start:** `film-jury.png`. **Speaks:** `oaths`, `assess`, `fifty`.

```text
Animate this picture. Nothing in it moves, and the camera does not move.

Sound: a voice from outside the picture. An old man with a rough, careful voice, reading something out in public, says: “upon their oaths do say”. Then the same voice says: “they assess the damages of the said Abraham Bankson”. Then the same voice says: “fifty Eight dollars and seventy five cents”. He waits two seconds between the three parts. Say only those words, exactly, and nothing else. No room noise.

No mouth moves. No music. No captions, subtitles, letters or numbers anywhere. Nobody new comes into the picture.
```

## Putting it together

1. **Teach the film to read clips.** In `shots.js`, `still()` shows the first drawing it finds from a list of names. Have it look for a clip first, then the drawing, so the film runs at every step with whatever has been made. Clips are used by scene, not only by drawing, since `film-hearing.png` starts four of them.
2. **Put every frame through `inkOnly`,** as the drawings are. It keeps only the ink, so any color or gray the generator adds is gone.
3. **Load a few frames at a time.** The renderer asks for one frame at a time and must get the same one every time. Loading 35 large pictures at once crashed Chrome, and a clip is hundreds.
4. **Cut each line’s sound out** as `web/trailer/bankson/voices/<line>.wav`, over the computer’s voice of that name. For a clip where we see the mouth, set `in` in `lines.json` so the sound starts exactly where it does in the clip. The film stops with an error if two lines overlap.
5. **Let good silences run long.** If a clip is better slower, change the times in `AT` and `CUTS` and keep it. Two places can’t move: the chimes start as the watch opens, and the swell comes 20.63 seconds later.
6. **Turn off the mouths, snow and smoke the code draws** wherever a clip has its own, and its slow moves over `square` and `widow`, where the clip’s camera already moves.
7. **Use a clip’s own sounds** where they are good: the bells, the axe, the fire, the coins. Take out the made-up effect in `sound.js` when you do.
8. **Change the closing card.** “The pictures are made with AI” becomes “The pictures and the voices are made with AI.”
9. **Save it as `web/trailer/bankson-animated.mp4`,** beside the rough cut and not over it. Git ignores it.

## Before you call it done

- [ ] Watch it once with the sound off. Every shot moves, and nothing melts, flickers or grows an extra finger.
- [ ] Listen once without the picture. Each person sounds like one person all the way through.
- [ ] Look at every clip of Abraham, one frame at a time. No face.
- [ ] Read the record’s lines along with the voices, word for word.
- [ ] Count the jurors. Twelve.
- [ ] Look for letters or numbers the generator slipped in: on the paper, the Bible, the watch and the coins.
- [ ] $60.12, $58.75 and “For a few dollars less” still land on the music.
- [ ] `npm run check` passes, and the trailer still renders the same.
- [ ] Alex has seen it before it goes anywhere public. The music isn’t ours.

## For Alex to decide

- **How much to spend** after the four test clips.
- **Whether the finished film goes in the repository,** which is public, or only in Google Drive with the trailer’s videos.
