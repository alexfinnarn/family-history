# Pictures for passages with little to look at

Thirteen scenes are built. The Chuck Wagon illustration is waiting on the decade. The [chapter work](#the-chapter-work) describes how to fit a new picture on the page.

## The rules for these

- **A generated picture shows a kind of scene, never evidence.** It can say “a water boy on a railroad in the 1850s.” It can’t say “this is Thomas.”
- **They match the real engravings, and an asterisk tells them apart.** Alex chose this on December 23, 2026, over a style of our own. Real ones give the year they were engraved and open the scanned page. Ours have an asterisk that leads to one note at the end of the chapter, never an engraving date, and don’t open anything.
- **No faces for family members.** Show them from behind, at a distance or in shadow. Leave out anyone living.
- **No documents, signs or lettering.** An invented page or shop sign is a fake record, and generators misspell them anyway.
- **Don’t draw what a relative remembers.** The real farm, taxi and chuck wagon had a look, and someone knows it. Draw what happened around them, and keep the “Do you have this?” link under the picture.
- **A real picture always wins.** When a relative sends a photograph, or we find an engraving or photograph from the time, it replaces ours.

**No picture for these:** Tommy’s notice, which stands alone on purpose. Gunskirchen, where an invented picture would be wrong. Ploesti, where the report says it best. The livery chapter has its fire maps and two real engravings, and most Bankson and Lephart passages show a real scan.

## Style, to paste in front of every scene

> Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, a sky of thin horizontal lines, crisp solid blacks, no gray wash and no color. Pure white background, with the edges of the drawing fading out unevenly and no border. Quiet and observational, seen from a little distance. People are small or turned away, with no detailed faces. No text, lettering, numbers, signs, logos, flags, signature, engraver’s mark or watermark. No sepia, paper texture, stains or aging. Not a photograph. Landscape, 4:3.

If the generator takes a reference picture, give it our own [Broadway, 1886](../web/public/papers/broadway.webp) and [Public Square, 1846](../web/public/papers/square-1846.webp), for the line work only. Both are in the public domain. Tell it not to copy the buildings. Use the same style for the 1940s and later scenes, so the whole book looks printed by one shop.

Give the generator the finished [water boy](../web/drawings/water-boy.png) too, as the reference for all the others. Save each at 1152 pixels wide or more, as PNG, named as below.

## Thomas

### `cottage`: “Noch Crow”

Built.

### `quay`: The father who went ahead

Built.

### `water-boy`: Fifty cents a day

Built.

### `wedding`: March 12, again

Built.

### `school`: “Daddy” Holbrook

Built.

## Aberdeen

### `ward`: A nurse in wartime

Built.

### `dance`: A dance somewhere

Built, in a passage of its own.

### `rail`: The Queen Mary

Built.

## The Banksons and the Lepharts

### `directions`: “Germans Give Directions”

Built.

## One family in Darke County

### `taxi`: “Runs taxi service”

Built.

### `car`: “You go with him”

Built.

### `grocery`: Across town

Built.

### `catering`: Chic’s Chuck Wagon

- **Goes:** in place of the empty frame. The “Do you have this?” link stays under it.
- **Scene:** A long folding table set up outdoors for a big gathering in Ohio in the 1960s or 1970s. A white tablecloth, tall stacks of plates, covered roasting pans, a big coffee urn. Behind it, a man in an apron, seen from behind, lifts the lid off a pan and steam rises. Rows of empty folding chairs on the grass, and a barn far off.
- **Alt text:** A long outdoor table with stacked plates, covered pans and a coffee urn, and a man in an apron lifting a lid
- **Caption:** Dinner for a crowd. Do you have a picture of the real chuck wagon?
- **Check:** no wagon, truck or trailer. We don’t know what Chic’s looked like, or which years he ran it, so ask Holly about the decade first.
- **In the chapter:** `media="wagon"`, already there. Replaces `Wanted`.
- **Turn:** “Dinner for a crowd”
- **Words:** No change.

### `hall`: The Farmers Union

Built.

## The chapter work

### Now, before any picture exists

Do this on a branch, one chapter at a time. Keep the Chuck Wagon photograph frame until the family confirms the decade.

1. **Put in a `Drawing`.** `web/components/Drawing.astro` takes the picture’s name, alt text and caption, and adds the asterisk. Put `drawings: true` in the chapter so its note appears in “How we know.” Until `web/public/papers/<name>.webp` exists it draws an empty 4:3 box. The GitHub builds stop on an empty box, so a half-finished chapter can’t be published.
2. **Fit it.** A picture is at most 512 pixels wide on the page. Where it shares the stage, set `leave` to the height the rest needs: 6rem for three lines of a book page, 11rem for our notes. The tightest sizes in the tests are 1000 by 560, 320 by 640 and 568 by 320.
3. **Change the words and turns** listed under each scene, and read them against the source again. Update the count of drawings in `journeys.spec.js`.
4. **For `catering` and `hall`,** give the `Drawing` a `wanted`, as `ward` has in Aberdeen. It adds the link that asks for the real photograph, and the frame test in `help.spec.js` still counts it.

### As each picture arrives

1. Save the original in `web/drawings/`, never in `research/records/`, which is for real records only.
2. Compare it with its **Check** line, and count the fingers.
3. Run `node web/tools/cut_papers.mjs`, and set the contrast by eye beside a real engraving. One that needs its own setting goes in `INK` there.
4. Rewrite the alt text to match what was really drawn. The page takes the picture’s real shape, so check the fit again if it isn’t 4:3.
5. Cut the scene here down to its name and “built.”

### Before publishing a chapter

Run `npm run web:check`, `npx playwright test` and `npm run check`, then look at every passage with `web/tools/shoot_chapter.mjs` on desktop and phone. A chapter can go out with some of its scenes. For any without a picture yet, take the `Drawing` out and put back the old `turn`, and the map if it had one.
