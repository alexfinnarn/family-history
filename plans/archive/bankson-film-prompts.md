# Prompts for the Bankson film

**Finished December 25, 2026.** The film is [on Vimeo](https://vimeo.com/1257967335) and in [the Banksons and the Lepharts](../../web/content/chapters/bankson-lephart.mdx). [Its own notes](../../web/trailer/bankson/README.md) say how it was made. This page is kept as it was written.

First three pictures, to find out if real drawings work in the [film](bankson-film.md). Then [the rest](#the-rest-of-the-film), for a full pass. Each prompt is whole, so copy the block and paste it as it is.

## How to run them

1. **Make the three main pictures first,** each in its own chat. Attach [the water boy](../../web/drawings/water-boy.png) and say: “Match the line work of this picture. Don’t copy anything in it.”
2. **Try each a few times and keep the best one.** Ask for the widest shape it has, 21:9 if it can, and the largest size. 16:9 is fine, because the film trims the top and bottom.
3. **Stop there and look at the three together.** If the style is wrong, fix it now.
4. **Then ask for the layers in the same chat,** so they match. The layers are what let the film move. These three scenes already move with theirs. `film-door-room.png` is the only one the film doesn’t need, because the main picture has Murphy’s shadow in it.

Save them as PNG in `web/trailer/bankson/drawings/`, with the names below. Don’t put them in `web/drawings/`, because everything there is printed for the website. `npm run bankson` keeps each one as it arrived in `web/trailer/bankson/originals/`, which git ignores, and leaves a smaller gray copy in its place.

**Don’t attach** a still from a film or a photograph of anyone in the family, and don’t name an actor.

## 1. The boy at the window

Save as `film-window.png`. It replaces the gray shapes at 0:12.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

Inside a dim, bare plank room in Ohio in the winter of 1833. In the middle of the picture is a plain wooden window with four panes, two over two, with snow lying on the sill outside. A very small boy, two years old, stands in front of it with his back to us. We see only the back of his head, with fine short hair, and his plain linen smock, which hangs almost to his ankles. The sill is level with his chin. He reaches up with his right hand and rests it flat on the glass. He is completely still.

Outside in bright snow, small and a little way off, an older child in a warm coat and cap walks from right to left, pulling a carved wooden horse on wheels by a string. Behind the child are two low frame houses with snow on their roofs.

The room is dark and the window is bright, so the boy stands out as a dark shape against it. Quiet and lonely, but not sentimental. The wall on both sides of the window is empty.

The boy's face can't be seen, not even in profile or as a reflection in the glass. No other person in the room. No Christmas tree, wreath, stockings, candles or presents. No falling snow. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

Layers, one at a time in the same chat:

| Save as | Ask for |
|---|---|
| `film-window-room.png` | Same picture, same size and position. Take out the boy and everything outside the window. Leave the four panes pure white and empty. Keep the wall, the frame and the sill exactly as they are. |
| `film-window-boy.png` | Only the boy, in the same pose, from behind, whole from his hair to his feet. Pure white background, no floor and no shadow. |
| `film-window-horse.png` | Only the older child pulling the wooden horse, seen from the side, walking to the left, whole, with the string. Pure white background, no ground and no shadow. |
| `film-window-snow.png` | Only the view outside: snow, the two houses and a pale sky, filling the whole wide frame. No window frame and no people. |

## 2. The trustee in spectacles

Save as `film-trustee-2.png`. It replaces the gray shapes at 0:20 and 0:29, where he says “He’ll want feeding tomorrow, same as today.” That line is ours.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

A farmer of about forty in Ohio in 1833, serving as a township trustee, sits facing us across a table. We see his head, shoulders and chest, large in the middle of the picture. He has a round, plain, weathered face, small round wire spectacles, dark hair combed forward, and short side whiskers. He is clean-shaven otherwise, with no beard and no mustache. He wears a dark wool coat with a high collar, a waistcoat, and a white neckcloth tied at the throat.

He looks straight at us. He is tired and uneasy about what he has to do. He is a practical man, not a cruel one. His mouth is closed.

Behind him is a bare plank wall. In front of him, along the bottom edge, is the top of a dark table with one blank sheet of paper on it. Soft winter light falls from a window on the left. The space on both sides of him is empty.

An ordinary, invented face that doesn't look like anyone famous. No one else in the picture. No writing on the paper. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

Layers, one at a time in the same chat:

| Save as | Ask for |
|---|---|
| `film-trustee-2-man.png` | Only the man, the same size and pose, down to his waist. Pure white background. No table, wall or shadow. |
| `film-trustee-2-down.png` | The same man, exactly the same, but his eyes look down and a little to his right. Pure white background. |
| `film-trustee-2-speaks.png` | The same man, exactly the same, but his mouth is slightly open in the middle of a word. Pure white background. |
| `film-trustee-wall.png` | The same picture without the man: only the plank wall, the table edge and the blank paper. |

## 3. Murphy in the doorway

Save as `film-door.png`. It replaces the gray shapes at 0:38. We never see his face.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

We are inside a dark plank room, looking straight at an open door in the middle of the far wall. The heavy wooden door has swung inward to the left. Outside is dazzling white snow under a pale sky, with one low house far off.

A man stands in the doorway, facing us, whole from his hat to his boots. The light is behind him, so he is almost solid black. He wears a heavy woven poncho that hangs to his thighs, with a few thin stripes just visible near the hem, a flat-crowned hat with a wide, flat brim, and tall boots. His boots are planted apart. His arms are under the poncho. A short, thin cigar sticks out from the corner of his mouth. His head is tipped slightly down, and the brim hides his eyes. He is in no hurry.

The rest of the room is almost black, with the planks just showing. A wedge of light falls from the door across the floor toward us. The man fills most of the height of the doorway, and the doorway fills about three quarters of the height of the picture. Tense, still and a little larger than life, like the first sight of a stranger in an old Western.

His face is in black shadow with no features at all. He doesn't look like any actor or real person. No gun, no holster, no horse. No one else in the picture. No smoke and no falling snow. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

Layers, one at a time in the same chat:

| Save as | Ask for |
|---|---|
| `film-door-room.png` | Same picture, same size and position. Take out the man and everything outside. Leave the doorway pure white and empty. Keep the door, the wall and the light on the floor. |
| `film-door-man.png` | Only the man, in the same pose, whole from his hat to his boots, with the cigar. Pure white background, no floor and no shadow. |

The snow behind him can be `film-window-snow.png` again.

## The rest of the film

For trying the whole film in one go. With the three above, that is 38 main pictures. The 21 follow-ups are the same picture with one thing changed, asked for in the same chat.

- **Main pictures first.** With only those, the film can already run from end to end with real drawings. The follow-ups make people move, and only the first three scenes use layers.
- **Go in this order.** Later pictures ask you to attach earlier ones, so that the boy, the farmyard and the room stay the same.
- **Skip what won’t come out.** The film keeps its gray shape for any picture that is missing.
- **To see them in the film,** run `npm run bankson`. Every picture in the folder with the right name takes the place of its gray shapes.
- **To make them move,** use [the handoff for the animated version](bankson-film-animated.md). It has a longer prompt for every clip, in place of the **Movement** lines here.

### The opening

#### The square

Save as `film-square.png`. In the film at 0:00. Attach the [1846 square](../../web/public/papers/square-1846.webp), for the shape of the courthouse only.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

The public square of a very small town in western Ohio on Christmas Day, 1833, under deep snow. Left of the middle stands a two-story brick courthouse with a hipped roof and a small cupola. A few low frame houses stand around it. A horse pulls a sleigh with two people across the square. Men and women in cloaks and heavy coats carry baskets, evergreen branches and a goose, and two children throw snowballs. Close to us on the right is the plank wall of another building with one lit four-pane window, and in the window the small dark shape of a very young child.

No Christmas tree, wreaths, ribbons, streetlamps or falling snow. Everyone is small, with no detailed faces. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** The sleigh crosses from left to right. Slow drift toward the lit window.

#### The bald trustee

Save as `film-trustee-1.png`. In the film at 0:16 and 0:32. Attach the finished `film-trustee-2.png`, for the room and the light.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

A tradesman of about sixty in Ohio in 1833, serving as a township trustee, sits facing us across a table. We see his head, shoulders and chest, large in the middle of the picture. He is bald on top, with gray hair at the sides and gray side whiskers, and a heavy, lined face. He is otherwise clean-shaven. He wears a dark wool coat with a high collar and a white neckcloth. He looks straight at us as if waiting for someone to answer. Bare plank wall behind him, and the top of a dark table with one blank sheet of paper along the bottom edge.

An ordinary, invented face that doesn’t look like anyone famous. No beard. No one else in the picture. No writing on the paper. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** Very slow push in. He looks up, and waits.

#### The old trustee

Save as `film-trustee-3.png`. In the film at 0:22. Attach the finished `film-trustee-2.png`, for the room and the light.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

A thin farmer of about seventy in Ohio in 1833, serving as a township trustee, sits across a table from us. We see his head, shoulders and chest, large in the middle of the picture. He has white hair, a narrow, hollow-cheeked face, and no beard. He wears a worn dark coat with a high collar and a white neckcloth. He has turned his eyes away from us, toward a window out of the picture on the left, and he is sorry for what he sees there. Bare plank wall behind him, and the top of a dark table with one blank sheet of paper along the bottom edge.

An ordinary, invented face that doesn’t look like anyone famous. No one else in the picture. No writing on the paper. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** He turns his eyes toward the window.

#### The table

Save as `film-table.png`. In the film at 0:42 and 2:35. Attach the finished `film-window.png`, `film-door.png` and the three trustees.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

The whole of a bare plank room in Ohio in winter, 1833, seen from one side. At the left is a four-pane window full of bright snow light, with an empty yard outside, and in front of it a very small boy of two in a long linen smock stands with his back to us. At the right, three men in dark coats sit along the far side of a plain table with one sheet of paper, a quill and an inkwell. At the far right stands a man in a long poncho and a flat-crowned, wide-brimmed hat, all in shadow. There is a wide stretch of empty floor between the men and the boy.

The boy’s face can’t be seen. The man in the poncho has no visible face. The three men are small, but each has a plain face with eyes, nose and mouth. No child and no wooden horse outside. No writing on the paper. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** Slow pull back from the boy until the whole room shows.

### The work

#### Chopping, about 5

Save as `film-chop-05.png`. In the film at 0:55 and 2:56.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

A farmyard in western Ohio in winter in the 1830s. In the middle of the picture is a chopping block with a split log standing on it, and a small woodpile to its right. A boy of about five stands to the left of the block with his back mostly to us, holding a small hatchet raised over his head in both hands. He is much too small for the work. He wears a loose shirt and trousers that are too big for him. Behind him are a split-rail fence, a small cleared field under snow, and bare woods.

His face can’t be seen, not even in profile. No one else in the picture. No blood and no injury. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** He brings the hatchet down.

- **Then, in the same chat, `film-chop-05-down.png`:** Exactly the same picture, but the hatchet has just come down into the log.

#### Chopping, about 9

Save as `film-chop-09.png`. In the film at 0:59 and 2:58. Attach the finished `film-chop-05.png`.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

The same farmyard, the same view, the same block, fence and woodpile as the attached picture, four years later, in spring. The field behind the fence is freshly plowed. The same boy, now about nine, stands in the same place with his back mostly to us, an axe raised over his head in both hands. He wears a plain hat, and a shirt and trousers a little too short for him.

His face can’t be seen, not even in profile. No one else in the picture. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** He brings the axe down.

- **Then, in the same chat, `film-chop-09-down.png`:** Exactly the same picture, but the axe has just come down into the log.

#### Chopping, about 13

Save as `film-chop-13.png`. In the film at 1:02 and 3:02. Attach the finished `film-chop-05.png`.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

The same farmyard, the same view, the same block, fence and woodpile as the attached picture, in summer. Haycocks stand in the field behind the fence. The same boy, now about thirteen and thin, stands in the same place with his back mostly to us, an axe raised over his head. He wears a plain hat and work clothes with a patch on them.

His face can’t be seen, not even in profile. No one else in the picture. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** He brings the axe down.

- **Then, in the same chat, `film-chop-13-down.png`:** Exactly the same picture, but the axe has just come down into the log.

#### Chopping, 17

Save as `film-chop-17.png`. In the film at 1:16 and 3:00. Attach the finished `film-chop-05.png`.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

The same farmyard, the same view, the same block, fence and woodpile as the attached picture, at harvest. Shocks of corn stand in rows in the field behind the fence. The same boy, now seventeen and nearly grown, stands in the same place with his back mostly to us, an axe raised over his head. He wears a plain hat and mended work clothes.

His face can’t be seen, not even in profile. No one else in the picture. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** He brings the axe down.

- **Then, in the same chat, `film-chop-17-down.png`:** Exactly the same picture, but the axe has just come down into the log.

#### Chopping, 21

Save as `film-chop-21.png`. In the film at 1:19 and 3:10. Attach the finished `film-chop-05.png`.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

The same farmyard, the same view, the same block, fence and woodpile as the attached picture, in early spring. Green rows are just coming up in the field behind the fence. The same person, now a strong man of twenty-one, stands in the same place with his back mostly to us, an axe raised over his head. He wears a plain hat and a worn coat with patches, its sleeves too short for him.

His face can’t be seen, not even in profile. No one else in the picture. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** He brings the axe down.

- **Then, in the same chat, `film-chop-21-down.png`:** Exactly the same picture, but the axe has just come down into the log.
- **Then, in the same chat, `film-chop-21-done.png`:** The same picture, but the axe is left standing in the block and the man stands beside it with his arms at his sides, looking out over the field, with his back to us.

### What he was owed

#### Meat

Save as `film-meat.png`. In the film at 1:06.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

Close on a rough plank table in a farmhouse kitchen in the 1840s: a small roast joint on a pewter plate, with a bone-handled knife beside it.

No people. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** A quick push in.

#### Drink

Save as `film-drink.png`. In the film at 1:07.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

Close on a wooden water bucket with iron hoops, full to the brim, with a long-handled dipper resting in it, on a rough bench in the 1840s.

No people. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** The water trembles.

#### Washing

Save as `film-washing.png`. In the film at 1:08.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

Close on a wooden washtub on a bench in the 1840s, with a plain ribbed wooden washboard standing in it and a wet work shirt hanging over the rim.

No people. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** Water drips from the shirt.

#### Lodging

Save as `film-lodging.png`. In the film at 1:09.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

A sleeping loft under a steep farmhouse roof in the 1840s: bare rafters, one narrow straw bed on the floor with a thin blanket and a small pillow, and one tiny four-pane window at the end.

No people. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** A quick push in toward the bed.

#### Wearing apparel

Save as `film-apparel.png`. In the film at 1:11.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

One plain work shirt hanging alone on a clothesline against an empty sky in the 1840s. It has been mended many times, with square patches in large, clear stitches.

No people and no other clothes. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** The shirt moves in the wind.

#### Summer

Save as `film-summer.png`. In the film at 1:13.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

A small hayfield in western Ohio in high summer in the 1840s, under a fierce sun. One young man, small in the picture and with his back to us, swings a scythe. A split-rail fence and woods beyond.

His face can’t be seen, not even in profile. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** One swing of the scythe.

#### Winter

Save as `film-winter.png`. In the film at 1:14. Attach the finished `film-summer.png`.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

The same field, the same view, the same fence and woods as the attached picture, in deep winter snow. The same young man, small in the picture and with his back to us, walks through the snow with an armful of split wood.

His face can’t be seen, not even in profile. No falling snow. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** He walks away from us.

### The cross

#### The bed and the pegs

Save as `film-bed.png`. In the film at 1:25.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

A bare plank bedroom wall in a farmhouse in 1852, seen straight on, just before sunrise. At the left is a simple wooden bed. A young man lies on his back on it, only a black shape. At the right, a row of five empty wooden pegs is fixed to the wall at head height. The wall between the bed and the pegs is plain, dim and empty.

His face can’t be seen. No clothes on the pegs, no window, no cross, no shelf and no books. No patch of light on the wall. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** He sits up. The film makes the cross of light itself.

- **Then, in the same chat, `film-bed-up.png`:** Exactly the same picture, but he is sitting up in the bed, still only a black shape, facing the wall on the right.

### The hearing

#### The hearing

Save as `film-hearing.png`. In the film at 1:42.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

A plain room in a small Ohio town in November 1852, used for a hearing. At the right, a justice of the peace sits behind a simple desk, with a man in a dark coat standing near him holding his hat. At the left, about eight people in winter clothes sit on two rows of benches. In the middle, a woman of about seventy in a black dress and a white frilled cap stands facing the desk, with her back to us. At the end of the front bench nearest her sits a young man of twenty-one in a worn, patched coat, also with his back to us.

The young man’s face can’t be seen. Everyone else is small, with no detailed faces. Not a grand courtroom: no high bench, no flag, no railing. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** The young man gets up from the bench. Slow push toward the woman.

- **Then, in the same chat, `film-hearing-up.png`:** Exactly the same picture, but the young man has stood up from the bench, still with his back to us.

#### Margaret

Save as `film-widow.png`. In the film at 2:14 and in the jury scene.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

The face of a farmer’s widow of about seventy in Ohio in 1852, large in the middle of the picture, facing us. She wears a white cap with a frilled edge, tied under the chin, and a plain black dress. Her face is deeply lined, strong and worn out. She has just been asked a question she doesn’t want to answer. Her eyes look down and her mouth is closed. She is holding her grief in. The wall behind her is plain and dim.

An ordinary, invented face that doesn’t look like anyone famous. No one else in the picture. Not sobbing. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** Very slow push in. She looks up. One tear.

- **Then, in the same chat, `film-widow-up.png`:** The same woman, exactly the same, but she has raised her wet eyes and looks straight at us.
- **Then, in the same chat, `film-widow-tear.png`:** The same as the last one, but a single tear has run halfway down one cheek, and her mouth is slightly open in the middle of a word.

#### The justice of the peace

Save as `film-justice.png`. In the film at 2:24.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

A justice of the peace in a small Ohio town in 1852, a farmer of about fifty, sits behind a plain desk facing us. We see his head, shoulders and chest, large in the middle of the picture. He has a square, sunburned face, dark hair and thick dark side whiskers. He wears a plain dark coat and neckcloth. He has made up his mind, and he is fair about it.

An ordinary, invented face that doesn’t look like anyone famous. No robe, no gavel. No one else in the picture. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** He nods once.

### The argument

#### The estate’s lawyer

Save as `film-lawyer.png`. In the film at 2:31 and 2:45.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

A sharp, well-dressed lawyer of about thirty-five in an Ohio courtroom in 1853 stands facing us. We see him from the waist up, in the middle of the picture. He has smooth dark hair parted at the side and a narrow, clean-shaven face. He wears a fine black coat, a waistcoat and a silk neckcloth. He holds up an old folded paper in one hand and looks pleased with his own argument. A plain wall and a tall window are behind him.

An ordinary, invented face that doesn’t look like anyone famous. No writing on the paper. No one else in the picture. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** He lifts the paper a little higher.

#### The Bible by the fire

Save as `film-hearth.png`. In the film at 3:05.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

The dark kitchen of a log farmhouse at night in the 1840s. A fire burns in a wide stone fireplace at the right. A boy of about nine sits on the floor in front of it with his back mostly to us, with a thick open book on his knees tilted to the firelight. A small four-pane window is at the left, with night outside. The room beyond the firelight is almost black, and he is alone.

His face can’t be seen, not even in profile. The pages show only faint gray lines, no letters. No one else in the picture. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** The firelight flickers. He turns a page.

#### The man he became

Save as `film-man.png`. In the film at 3:16, 3:41 and in the jury scene.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

A plain Ohio courtroom in 1853, from behind a young man of twenty-one. He stands with his back to us, large in the middle of the picture, seen from the knees up, his arms at his sides. His coat is worn thin, patched in three places with large stitches, and its sleeves end well above his wrists. He stands up straight. Past him, small and far off, a judge sits behind a desk. A tall window lights the empty wall.

His face can’t be seen, not even in profile. The judge is small, with no detailed face. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** Slow push in on his back. He lifts his head.

#### The judge

Save as `film-judge.png`. In the film at 3:22 and 3:30.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

An Ohio county judge of about sixty-five in 1853, seen from slightly below, behind a high paneled wooden bench. We see his head and shoulders in the middle of the picture. He has white hair, a long, dry, clean-shaven face and small wire spectacles. He wears a black coat and a white neckcloth. He looks to our left over the top of his spectacles, unimpressed.

An ordinary, invented face that doesn’t look like anyone famous. No wig, no gavel, no flag. No one else in the picture. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** He turns his head from left to right.

- **Then, in the same chat, `film-judge-right.png`:** Exactly the same picture, but he looks to our right and a little down, with one eyebrow raised and his mouth slightly open in the middle of a word.

### The jury

#### The bench

Save as `film-jury.png`. In the film at 3:28 and 3:58.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

Twelve men of an Ohio farm town in August 1853, sitting on two rows of benches, six in front and six behind, facing us from a little distance. In front of them is a long bare table. They wear dark coats, waistcoats and neckcloths. They are different ages and builds, and most are clean-shaven. They sit stiffly and nobody looks at anybody. A tall window is behind them.

Exactly twelve men. No women. Small, with no detailed faces. Nothing on the table. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** All at once they start digging in their pockets.

- **Then, in the same chat, `film-jury-pockets.png`:** The same room and the same twelve men, but now half of them are standing, digging in their coat pockets and reaching toward the table, and the empty white linings of their pockets hang inside out. A pile of coins has grown on the table.

#### The watch

Save as `film-watch.png`. In the film at 3:43 and in the jury scene.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

Close on a young man’s work-worn hand holding a plain pocket watch, against a worn, patched coat. The lid is open. The dial has twelve simple marks and two hands. A chain runs up out of the picture.

No numbers on the dial, nothing engraved on the case, and no picture inside the lid. Only one hand, with five fingers. No face. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** The lid springs open.

- **Then, in the same chat, `film-watch-shut.png`:** Exactly the same picture, but the lid of the watch is closed.

#### The last coins

Save as `film-last.png`. In the film at 4:05.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

Close on the edge of a bare wooden table in 1853 with a heap of plain old coins on it. A man’s hand is open above the heap, and one last coin is falling from it. Beside the hand hangs a coat pocket turned inside out, empty.

The coins are plain disks with no faces, eagles, words or dates on them. Only one hand, with five fingers. No face. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

**Movement:** The coin drops onto the heap.

#### The eight jurors

One prompt, eight times. Save as `film-juror-1.png` to `film-juror-8.png`, and put each man’s line from the table where the prompt says `[THE MAN]`. Attach the finished `film-jury.png` to all of them.

```text
Black-and-white wood engraving in the manner of an American book illustration of the 1880s. Fine parallel lines and cross-hatching carved in black for all the shading, crisp solid blacks, no gray wash and no color. The drawing fills the whole wide frame, right to every edge, with no border and no fading out. Very wide landscape, 21:9.

One juror in an Ohio courtroom in August 1853, a man [THE MAN], sits facing us across a bare table. We see his head, shoulders and chest, large in the middle of the picture. He wears a dark coat, a waistcoat and a neckcloth. One hand rests on the table, holding a single plain coin he doesn’t want to give up. He looks sideways, to see what the man beside him will do. The wall behind him is plain.

An ordinary, invented face that doesn’t look like anyone famous. No one else in the picture. The coin is a plain disk. No text, lettering, numbers, signs, signature or watermark. No sepia, paper texture, stains or aging. Not a photograph.
```

| Juror | In the film | [THE MAN] |
|---|---|---|
| 1 | 3:49 | about fifty, broad, with graying hair and a thick beard |
| 2 | 3:52 | about sixty, bald, with small round spectacles and a clean-shaven face |
| 3 | 3:55 and 4:04 | about twenty-five, thin, with black hair and a clean-shaven face |
| 4 | 3:56 | about forty, long-faced, with dark side whiskers, wearing a tall black hat |
| 5 | 3:57 | about seventy-five, with long white hair and white side whiskers |
| 6 | 4:03 | about forty-five, bald and round-faced, clean-shaven |
| 7 | 4:04 | about thirty-five, with brown hair, wire spectacles and a clean-shaven face |
| 8 | 3:45 | about fifty-five, heavy and double-chinned, with gray side whiskers and no beard, wearing a low, round-crowned hat |

**Movement:** he looks down, and puts in the coin.

- **Then, in the same chat, `film-juror-1-down.png` and so on:** The same man, exactly the same, but he looks down at the coin.

## To make again

Everything here was made on December 24, 2026. Two would be better for another try, with the prompts above, which have been changed since:

- **`film-juror-8.png` and `film-juror-8-down.png`:** he came out looking like Abraham Lincoln.
- **`film-table.png`:** the three trustees have no faces, and the horse is back outside the window after it has gone by.

## Before you keep one

- **Abraham, at every age:** no face, not even from the side.
- **The boy:** no face, one hand on the glass, five fingers, and about the size of a two-year-old.
- **The trustee:** no beard, nothing written on the paper, both sides of the spectacles alike, and nobody you recognize.
- **Murphy:** no eyes, nose or mouth showing. The poncho reads as a poncho and not a cloak.
- **All three:** they look printed by the same shop as the [water boy](../../web/drawings/water-boy.png). No gray wash, and no writing anywhere.
- **The layers:** pure white around the figure, nothing cut off, and the same size and pose as the main picture.

## What happens next

Once they are saved, the shots at 0:12 to 0:42 swap their gray shapes for these. The film adds the falling snow, the cigar smoke, the movement and the old-film color. Any of the other pictures you have made go in the same way, each in place of its gray shape.
