# Planned chapters

In the order to make them. Each has to pass the test for being substantial enough, step 3 of the [chapter skill](../.agents/skills/family-chapter/SKILL.md), before it is built. Any that falls short is combined with a neighbor. The stops are ids in `web/story-map/stops.json` whose story the chapter takes over.

| Chapter | Takes over | Have | Still need |
|---|---|---|---|
| **The livery on Public Square**, 1893–1920 (built) | `fever`, `livery`, `book` | Four fire maps, 1897 notice, 1914 book | City directories, 1914–1920, for when Theodore gave it up |
| **Thomas: Ireland, the railroads, and the farm**, 1839–1893 | `roscommon`, `crossing`, `railroad`, `south`, `darke`, `knee`, `teacher` | 1914 book, 1863 marriage, 1865 naturalization, 1850 and 1880 census sheets | Passenger list, a period railroad map, a county atlas naming landowners |
| **The Banksons and the Lepharts**, 1833–1950 (built) | `juanita`, `bankson-lephart`, `brown` | Census sheets from 1850, 1900, 1910, 1930 and 1950, 1910 directory, 1900 Lephart biography, 1919 marriage application, Abraham Bankson’s 1853 court case | Scans of the 1853 court record and the 1861 and 1919 marriages, original 1940 sheets, and how Chic and Mary Evelyn met |
| **Aberdeen, the war, and the chorus**, 1922–1946 | `aberdeen`, `wedding`, `chorus` | Obituaries, 5th Infantry Chorus site | Birth and marriage records from Scotland’s People |
| **One family in Darke County**, from 1945 | `ohio`, `homecoming`, `together` | Obituaries, 1946 passenger list and 1950 Greenville census sheets | The dates of the Neave Township farm |

Until these are all built, the story map covers the years that don't have a chapter yet, and the contents page links to it. After that the story map can go: delete `web/story-map/`, `web/pages/story-map/` and `web/tests/story-map.spec.js`, and the lines that use them in `package.json`, `playwright.config.js` and `research/build/check_repo.py`.

## Still to do on built chapters

- **The Banksons and the Lepharts:** once the 1853 court record, the 1861 Clawson and Cole marriage and the 1919 Bankson and Robbins marriage are saved, show them in the passages that quote them ([outline](archive/bankson-lephart-chapter.md), passages 1, 2, 6 and 8). They are in [Scans to save](../research/next.md#scans-to-save).
