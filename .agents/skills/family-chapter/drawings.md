# Making a scene with AI

When a scene is allowed at all, and what it may show, is in [step 6 of the skill](SKILL.md#6-take-the-look-from-the-document). This is the style to ask for and how to put the picture on the page.

## Style, to paste in front of every scene

> Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, a sky of thin horizontal lines, crisp solid blacks, no gray wash and no color. Pure white background, with the edges of the drawing fading out unevenly and no border. Quiet and observational, seen from a little distance. People are small or turned away, with no detailed faces. No text, lettering, numbers, signs, logos, flags, signature, engraver’s mark or watermark. No sepia, paper texture, stains or aging. Not a photograph. Landscape, 4:3.

If the generator takes a reference picture, give it our own [Broadway, 1886](../../../web/public/papers/broadway.webp) and [Public Square, 1846](../../../web/public/papers/square-1846.webp), for the line work only. Both are in the public domain. Tell it not to copy the buildings. Give it the finished [water boy](../../../web/drawings/water-boy.png) too, so all the scenes match. Use the same style for the 1940s and later, so the whole book looks printed by one shop.

Save each at 1152 pixels wide or more, as PNG.

## Before the picture exists

1. **Put in a `Drawing`.** `web/components/Drawing.astro` takes the picture’s name, alt text and caption, and adds the asterisk. Put `drawings: true` in the chapter so its note appears in “How we know.” Until `web/public/papers/<name>.webp` exists it draws an empty 4:3 box. The GitHub builds stop on an empty box, so a half-finished chapter can’t be published.
2. **Fit it.** A picture is at most 512 pixels wide on the page. Where it shares the stage, set `leave` to the height the rest needs: 6rem for three lines of a book page, 11rem for our notes. The tightest sizes in the tests are 1000 by 560, 320 by 640 and 568 by 320.
3. **Read the passage’s words and `turn` against the source again,** and update the count of drawings in `web/tests/journeys.spec.js`.
4. **If a relative might have a real photograph,** give the `Drawing` a `wanted`, as `ward` has in Aberdeen. It adds the link that asks for one.

## When it arrives

1. Save the original in `web/drawings/`, never in `research/records/`, which is for real records only.
2. Compare it with what was asked for, and count the fingers.
3. Run `node web/tools/cut_papers.mjs`, and set the contrast by eye beside a real engraving. One that needs its own setting goes in `INK` there.
4. Rewrite the alt text to match what was really drawn. The page takes the picture’s real shape, so check the fit again if it isn’t 4:3.
