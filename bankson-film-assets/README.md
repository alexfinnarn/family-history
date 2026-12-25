# Bankson film — assembly handoff package

Everything needed to stitch the Abraham Bankson film, packaged
2026-12-25 for assembly by another agent (or a human editor).
The film: Abraham Bankson, bound out at age 2 on Christmas Day 1833
to Benjamin Murphy; at 21 he sued Murphy's estate and won $60.12
(verdict $58.75). Black-and-white wood-engraving style, about 21:9.

## What is here

- `clips/` — the 57 keeper clips, named by shot (`square.mp4`,
  `hearing-stands.mp4`, ...). THE deliverable: the film is to be
  assembled from these scenes. Rejected takes exist but are
  deliberately not included.
- `SCENES.md` — the scene manifest: all 73 segments in film order
  with target durations and trim points, plus the full voice cue
  table. This, not any earlier assembly, is the timing authority
  together with `reference/lines.json`.
- `voices/` — 23 finished voice lines as `line-<id>.mp3`, plus the
  audition files that document the casting. One voice per speaker,
  locked (see Cast).
- NOTE on assemblies: rough stitched versions (five reels and two
  full cuts) were made during production, but their timing drifts
  and they are NOT included here on purpose. Do not use them as a
  reference; build from the clips and the cue table.
- `drawings/` — the 69 engravings the clips were animated from,
  plus `film-poncho.png` (the poncho/hat start drawing) and
  `man-with-no-name-engraved.png` (the dedication portrait).
- `theme.mp3` — the music cue ("Watch Chimes" from *For a Few
  Dollars More*). REFERENCE ONLY: it is not ours and must not be
  published with the film. It marks where the score goes.
- `reference/` — the film's own production files from the repo:
  `lines.json` (every line, who speaks it, its page in the record,
  and its exact cue time `in` inside its scene), `shots.js` (the
  scene/cut structure and timings), `sound.js`.
- `scripts/` — the ffmpeg/Python build that produced the reels:
  `assemble.py` (segment builder + edit decision list), `reels.py`
  (reel-by-reel assembly), `fix_segments.py`, `fix_bed.py`
  (the cross-of-light composite). Working, not sacred — any tool
  that reaches the same cut is fine.
- `PROGRESS.md` — the full production log: every decision, keeper
  standard, and correction. Read it before changing anything.

## Rules that do not bend

- Abraham's face is NEVER seen, at any age, not even in profile or
  reflection. Check every clip of him to the end before using it.
- Murphy has no face (black shadow), and the stogie is in his mouth
  whenever he lights it — in `door-match.mp4` and, when made, in
  the finale bookend.
- The record's words are spoken exactly. Lines with a `page` in
  `lines.json` are verbatim from the record. Invented lines stay
  marked as invented (in the finished film they get an asterisk /
  mustard caption, added by the film's own code, not by hand).
- No generated letters or numbers on screen. Captions, the $60.12 /
  $58.75 cards, the closing card and the dedication are added by
  the film's own renderer, never baked into clips.
- Nothing cruel and nothing cozy in the farm scenes. No parents, no
  Christmas tree, no Santa in the opening.

## Cast (voices/, locked)

- Narrator (the clerk's readings): "Seasoned Walnut" — Muse TTS
  voice `avocado_v2:qvd_02331`, speed 93.
- Abraham: "Impassive Mallet" — `avocado_v2:qvd_04565`, speed 90.
  A Clint Eastwood register on purpose: he walks out of the
  courtroom as the Man With No Name.
- Jury foreman: "Brooding Boulder" — `avocado_v2:qvd_01376`, 90.
- Lawyer 1: "Warm Pebble" — `avocado_v2:chip`, 98.
- Lawyer 2: "Prudent Seed" — `avocado_v2:vdc_3756`, 98.
- On-camera dialogue (trustees, Murphy, the widow, the judge,
  Abraham standing in the hearing) lives in the clips' own audio
  and stays as generated. The two voice families do not need to
  match exactly.

## Music placement (both are the same piece)

- First watch scene (reel 1): the theme's opening starts as Murphy
  opens the watch (`door-watch`), plays under the deliberation and
  the flash to the boy, ducks to ~1/3 volume when the narration
  starts over the signing table, and stops as the watch closes
  (`watch-close`).
- Finale (reel 5): the theme starts at the jury watch opening and
  plays WHOLE (all 74 seconds) under the verdict, the coins, the
  poncho beats and the walk-out. The swell 20.63s after the start
  and the $60.12 landing at ~23s are anchors; do not move them.

## Timing method

Build scene by scene, never one long chain: each scene's voices
and music are timed from that scene's own zero, using the cue
times in `lines.json` (scene-relative) anchored to the picture
each line belongs to, then join finished scenes. Measure each
voice file's real duration and leave air between lines of the
same reading. Segment durations must be enforced exactly (pad
with a held last frame when a clip runs short) — an early
single-pass assembly drifted 8 seconds by the end for exactly
this reason, which is why the rough assemblies are excluded.

## The ending shots (made 2026-12-25, after the first push)

- `poncho-3` — Abraham takes the flat-brimmed hat from the railing
  and puts it on, one settling adjustment, then still. Runway
  keeper (the built-in generator rebuilt the room twice; Runway
  held it). On the branch as a lighter encode, same as square,
  poncho-2 and hearing-stands.
- `abraham-stogie` — right after the hat: match struck, stogie
  lit in his mouth, match shaken out, smoke curling as he stands
  still; then `walk-out`. The bookend to `door-match`. Runway
  keeper, filed trimmed: the raw take re-played the hat action in
  its first 5 seconds, so the clip starts at the light itself.
  The full raw take stays in the production folder's remakes.

## Still missing (optional)

- `poncho-1` — a small reach-for-the-poncho beat; one attempt
  exists and was rejected (the lift does not read). The finale
  goes straight to `poncho-2`. A re-shoot is optional.

## Still to come from the film's own renderer

Captions and invented-line asterisks, the $ cards, the closing
card, the dedication ("Dedicated to The Man With No Name,
1930 – 2026" over the engraved portrait), the ink-only grade, and
final deflicker. The reels are a picture-and-sound assembly, not
the publishable render.

## Status

Parked by Alex's decision, 2026-12-25: pieces complete, assembly
handed off. The finished film goes to Vimeo only after Alex has
seen and approved the final cut.
