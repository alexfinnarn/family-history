# Planned chapters

In the order to make them. Each has to pass the test for being substantial enough, step 3 of the [chapter skill](../.agents/skills/family-chapter/SKILL.md), before it is built. Any that falls short is combined with a neighbor. The stops are ids in `web/story-map/stops.json` whose story the chapter takes over.

| Chapter | Takes over | Have | Still need |
|---|---|---|---|
| **The livery on Public Square**, 1893–1920 (built) | `fever`, `livery`, `book` | Four fire maps, 1897 notice, 1914 book | City directories, 1914–1920, for when Theodore gave it up |
| **Thomas: Ireland, the railroads, and the farm**, 1839–1893 (built, with gaps) | `roscommon`, `crossing`, `railroad`, `south`, `darke`, `knee`, `teacher` | 1914 book, 1863 marriage, 1865 naturalization, 1850 and 1880 census sheets | Scans of the 1850 census, 1863 marriage and 1865 naturalization, the passenger list, a period railroad map, a county atlas naming landowners |
| **The Banksons and the Lepharts**, 1833–1950 (built) | `juanita`, `bankson-lephart`, `brown`, `chorus` | Census sheets from 1850, 1900, 1910, 1930 and 1950, 1910 directory, 1900 Lephart biography, 1919 marriage application, Abraham Bankson’s 1853 court case, 5th Infantry Chorus site, and Chic’s discharge paper, letter, photograph and portrait | Scans of the 1853 court record and the 1861 and 1919 marriages, and original 1940 sheets |
| **Aberdeen and the war**, 1917–1946 (built, with gaps) | `aberdeen`, `wedding` | Obituaries, 1943 bomb group reports with the August 1 page saved, passenger list and the Queen Mary’s docking chronology | Birth and marriage records from Scotland’s People, scans of the draft card, 1930 census and passenger list, and a photograph of Jeannie |
| **One family in Darke County**, 1946–2022 (built, with gaps) | `ohio`, `homecoming`, `together` | Obituaries, 1946 passenger list, 1950 Greenville census sheets and a recording of Mary Evelyn | Deeds for the Neave Township farms, and photographs of the chuck wagon and the Farmers Union |

Every stop on the story map now has a chapter. Once the chapters have been read through and approved, the map can go: delete `web/story-map/`, `web/pages/story-map/` and `web/tests/story-map.spec.js`, and the lines that use them in `package.json`, `playwright.config.js`, `web/pages/index.astro`, `web/tests/contents.spec.js`, `web/tests/livery.spec.js` and `research/build/check_repo.py`.

The site tells them in a different order, set by `order` in each chapter: Thomas, the livery and Aberdeen for the Finnarn side, then the Banksons and the Lepharts, then One family, where the two sides meet.

## Still to do on built chapters

- **The Banksons and the Lepharts:** once the 1853 court record, the 1861 Clawson and Cole marriage and the 1919 Bankson and Robbins marriage are saved, show them in the passages that quote them ([outline](archive/bankson-lephart-chapter.md), passages 1, 2, 6 and 8). They are in [Scans to save](../research/next.md#scans-to-save).
- **Thomas, Aberdeen, and One family:** each has empty mounts (`web/components/Mount.astro`) for records we've read but not saved, and for photographs only the family has. What they're waiting for is in [Scans to save](../research/next.md#scans-to-save) and [To ask the family for](../research/next.md#to-ask-the-family-for).
- **Not in any chapter:** the Reeds, Riggins and Brandons, beyond Georgia's marriage and divorce.
