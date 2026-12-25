# Planned chapters

In the order to make them. Each has to pass the test for being substantial enough, step 3 of the [chapter skill](../.agents/skills/family-chapter/SKILL.md), before it is built. Any that falls short is combined with a neighbor. The stops are ids in `web/story-map/stops.json`.

| Chapter | Stops on the map | Have | Still need |
|---|---|---|---|
| **The livery on Public Square**, 1893–1949 (built) | `fever`, `livery`, `book`, `garage` | Four fire maps, 1897 notice, 1914 book, ads from 1910 and 1916, family photographs of Theodore in uniform, the firehouse and Ted on a pony, the county’s 1910 livery bills, 1920 census, 1921 racing news | A clear photograph of the family’s gravestone, and anything showing the stable or garage |
| **Thomas: Ireland, the railroads, and the farm**, 1839–1920 (built, with gaps) | `roscommon`, `crossing`, `railroad`, `south`, `darke`, `knee`, `teacher` | 1914 book, 1890 county history, 1863 marriage, 1865 naturalization, 1850 and 1880 census sheets, 1920 death certificate | The 1863 marriage and 1865 naturalization from somewhere that lets us show them, the passenger list, a period railroad map, a county atlas naming landowners |
| **The Banksons and the Lepharts**, 1833–1950 (built) | `bound`, `sevens`, `suits`, `brazill`, `farms`, `juanita`, `bankson-lephart`, `brown`, `directions`, `chorus`, `contest` | Census sheets from 1850, 1860, 1900, 1910, 1930 and 1950, 1910 directory, 1900 Lephart biography, 1919 marriage application, Abraham Bankson’s 1853 court case and [a short film of it](../web/trailer/bankson/README.md), 5th Infantry Chorus site, Chic’s discharge paper, letter, photograph and portrait, the 1946 speaking contest clipping, and two recordings of Mary Evelyn | The 1853 court record and the 1861 and 1919 marriages from somewhere that lets us show them, and original 1940 sheets |
| **Aberdeen and the war**, 1917–1946 (built, with gaps) | `aberdeen`, `missions`, `wedding` | Obituaries, Helen Post’s citizenship petition, 1941–42 Aberdeen street directory page, 1943 bomb group reports with the August 1 page saved, the 1945 troop roster and Navy photograph, the 1946 war brides article, passenger list, the Queen Mary’s docking chronology and Ora’s 1983 estate transfer | Birth and marriage records from Scotland’s People, the draft card and passenger list from somewhere that lets us show them, and a photograph of Jeannie |
| **One family in Darke County**, 1946–2022 (built, with gaps) | `farm`, `ohio`, `homecoming`, `taxi`, `farmers`, `wagon-years`, `together` | Obituaries, 1946 passenger list, 1950 Greenville census sheets, the farm deeds from 1925 to 1979, three recordings of Mary Evelyn, and *Daily Advocate* clippings (1947 radio cab ad, 1966 barn fire, 1974 Chuck Wagon sale, 1980 Farmers Union photograph, 2003 obituary) | Photographs of the farm and the chuck wagon |

Every stop on the story map has a chapter, and the map stays, as a way to follow the same events year by year. When a chapter changes, update its stops as well. [How it works](../docs/workflow.md#the-story-map).

The site tells them in a different order, set by `order` in each chapter: Thomas, the livery and Aberdeen for the Finnarn side, then the Banksons and the Lepharts, then One family, where the two sides meet.

## Still to do on built chapters

- **Records we can’t show:** Thomas and Aberdeen print our notes from five FamilySearch pages (`web/components/Noted.astro`), and the Banksons quote the 1853 court record in our type. If one can be shown, list it in the source’s `files` and it takes the place of the notes. See [Scans to save](../research/next.md#scans-to-save).
- **Photographs only the family has:** the Chuck Wagon shows a 1974 sale notice, with a link asking for a picture. The Finnarn gravestone in the livery chapter keeps an empty frame, and the ward and radio taxi drawings have their own links asking for real photographs. When a picture arrives, save it, show it in place of the frame or scene, and delete it from the chapter’s `gaps`.
- **The Chuck Wagon scene:** if no photograph turns up, there is a prompt for a drawing in the [finished pictures plan](archive/illustrations.md#catering-chics-chuck-wagon).
- **Not in any chapter:** the Reeds, Riggins and Brandons, beyond Georgia’s marriage to Ora.
