# Research log

Working notes: what has been checked, what is weak, and what to look for next.

## Checked so far

- **The 1914 Finnarn sketch.** The story was compared with the page images on
  Dec 22, 2026 and matches. That shows we copied it correctly, not that the
  family's account was right.
- **The Knee family.** Read on the page image of p. 346.
- **Jeannie's dates.** Her obituary and the Social Security index agree.
- **Surname spelling.** Bankson, not Banskon.
- **The parents' generation.** The 2000 family query agrees with the family on
  names, places, and marriage. Its one slip is a birth year for Theodore Ora
  that looks swapped with Holly's.
- **Starter Ancestry GEDCOM (Dec 22, 2026).** Extracted 6 primary-index
  citations and unverified tree leads, then deleted the raw GEDCOM from
  `private-records/` to avoid keeping living people's dates or SSNs around.
  Notable confirmations:
  - **1910 U.S. Census** (APID `1,7884::141021555`, indexed as "Finnan") places
    William Ora (b. ~1896) in Theodore and Martha's household in Greenville
    Ward 1 — the first contemporary primary record linking Ora to Theodore.
  - **1930 U.S. Census** (APID `1,6224::73050704`, Roll 1788, p. 3A, ED 10)
    places Boyce Bankson in Brown Township, Darke County.
  - **Theodore Lincoln Finnarn** exact birth date (**Aug 7, 1918**, Greenville)
    and death place (**Good Samaritan Hospital, Dayton**, Feb 8, 2003 — the
    same hospital where Jeannie worked as a nurse) confirmed by Ohio Deaths
    (APID `1,5763::7086951`), SSDI (`1,3693::70011125`), and Ohio Obituary Index
    (`1,1671::1384586`).

## Bankson and Lephart Christmas timeline

The [source notes](sources.md) document Blanche Robbins through Juanita’s obituary and Chic’s identification of his sister. The 1940 Brown Township transcription has **Bankon** and **Evelyn Lephart**. The matching names, ages and township support the identifications. Check original pages before making claims about households or proximity. The 5th Infantry association identifies Chic in two photographs. Its concert itinerary and recordings belong to the group.

### The missing generation

These leads stay off the map. See [the lead entries](archive/leads.json) for spelling variants and verification steps.

1. **Frederick’s marriage application** could settle both sides of the Lephart question. The [Clawson profile](https://ancestors.familysearch.org/en/KC4B-15G/mary-othello-clawson-1887-1968) suggests April 20, 1905. Check for Henry Lephart and Sarah J. Moyer as his parents and Henry A. Clawson and Alice Ann Dunham as hers. The [1910 directory](https://ldsgenealogy.com/OH/books/Robinsons-Darke-County-Ohio-rural-directory-1910-part-20.htm) associates a Lephart family with Clawson land, but the transcription reads F **M**, not N. Mary’s birth year also conflicts across derivative sources.
2. **A possible second crossing.** A [1900 biography](https://ldsgenealogy.com/OH/books/A-Biographical-history-of-Darke-County-Ohio-compendium-of-national-biography-part-31.htm) traces Augustus Lephart from Hesse-Cassel to Baltimore on the *Henrietta* in 1836. It describes canal work, a Pennsylvania home and a move to Darke County around 1849. His son Henry made bricks for local schools. The [continuation](https://ldsgenealogy.com/OH/books/A-Biographical-history-of-Darke-County-Ohio-compendium-of-national-biography-part-32.htm) names a musically gifted son Fred N. Establish his identity before treating this as Mary Evelyn’s ancestry.
3. **Roy and Blanche’s marriage application** could identify both of their parents. The [Greenville Township directory](https://ldsgenealogy.com/OH/books/Robinsons-Darke-County-Ohio-rural-directory-1910-part-25.htm) places Roy alongside four siblings from the starter tree and a fifth name, Charles. The adults appear as Brazillian and Mina. Verify the scan and census before equating them with Barzilia and Peninnah.

## Handle with care

- **Ora's place in the line.** The **1910 U.S. Census** (`census-1910-finnarn`)
  now puts William Ora (b. ~1896) in Theodore Finnarn's household in Greenville
  Ward 1, confirming the 1914 "W. Ora" link. The link from William Ora down to
  Theodore Lincoln still rests on the 2000 query and family email; no vital
  record (birth/marriage certificate) has been saved yet.
- **Ancestry tree errors caught in starter GEDCOM** (logged in
  [archive/leads.json](archive/leads.json)):
  - **Peninnah E. Harris (b. 1861)** was attached as mother of Boyce Bankson
    (b. 1924) — age 63, and Boyce's 2014 obituary names Blanche as his mother.
    Barzilia & Peninnah are almost certainly Roy Bankson's parents instead.
  - **Martha L. Harthan** (married Theodore in 1907) was attached as William
    Ora's mother from the 1910 census; his mother was Mary E. (Death) Finnarn
    (d. 1900).
  - **Georgia Reed** appeared twice: once undated as `georgia reed` and once
    as `Georgia Monna Reed` (b. 1897, Auburn, KS; d. 1989, Greenville, OH).
- **The second sick child in 1897.** The newspaper does not name him. He is
  Ora by inference: the 1914 book gives the couple two children, one who died
  young and W. Ora, and the family email agrees.
- **Tommy's death date.** The paper is dated Thursday, Sep 30, but reports a
  Thursday death and a Friday funeral, so probably Thursday, Sep 23.
- **Tommy in the 1914 book.** Page 526 says Mary had two children, "one who died in
  childhood; and W. Ora." It does not give Tommy's name.
- **The private funeral.** The state's 1892 health law manual says scarlet fever must be
  reported, but has no rule about funerals. Greenville's own board of health may have
  had one; not checked.
- **The middle name Ora.** Theodore Ora is probably named for his grandfather.
  That is a guess from the pattern, not something we have in writing.
- **"Noch Crow."** That is how the 1914 book prints Thomas's birthplace.
  Knockroe is a candidate, though there is none in
  [Elphin civil parish](https://www.townlands.ie/roscommon/elphin2/), only
  elsewhere in Roscommon. The nearest name on that list is Knockavurre.
  Knockcroghery is another candidate, on sound alone.
- **The livery address.** Page 524 calls it "No. 20 Northeast Public Square"
  (the book misprints it "Spuare"). The 1910 Sanborn map shows a livery at 19–21,
  on the north corner by the Fire Department, so the pin moved there. The map
  does not name Theodore.
- **The West Third Street livery.** The 1905 Sanborn map marks one livery on
  West Third between Elm and Broadway, near No. 128. It is probably the one
  Theodore bought from H. H. Davis, but no name is given.
- **March 12, twice.** The sketch gives that date for both Thomas's 1856
  arrival and his 1863 wedding.
- **1855–56 is crowded.** Mississippi at sixteen plus a year in Cincinnati
  barely fits before March 1856.
- **Mary Evelyn's birthplace.** Family says Woodington; her obituary says Brown
  Township. Woodington is on the
  [township border](https://en.wikipedia.org/wiki/Greenville_Township,_Darke_County,_Ohio).
- **German Township's name.** The 1914 book puts Palestine in German Township.
  Modern maps put it in Liberty Township, so the township seems to have been
  renamed. Search under both.
- **No source yet** for Theodore Lincoln's Army Air Corps service or his Neave
  Township farm. Jeannie's obituary describes their Farmers Union work, which
  supports farming but not the place.

## Open questions

- When did Theodore give up the livery? By March 1920 the Sanborn map shows a
  25-car garage at 19–21 Public Square. Greenville city directories and newspaper
  ads from 1914 to 1920 could show whether he ran it.
- Where did the Banksons and Lepharts come from, and when? Start with Roy and
  Blanche Bankson, and Frederick N. and Mary O. Lephart.
- When were William Ora Finnarn and Georgia Reed born, married, and buried?
- When and how did Jeannie cross to Ohio after the May 1945 wedding?
- Who was Elizabeth Knee's first husband? He was a McCabe, possibly a brother
  of her sister's husband, Samuel.
- Where in Pennsylvania did the Knee and Harp families come from?
- Was Mary (McClellan) Death related to Ora O. McClellan? He was born in German
  Township and served in the Greenville fire department alongside Theodore.

## Unverified leads from Ancestry tree

Tracked in [archive/leads.json](archive/leads.json) (not yet shown on the map):

- **William Ora Finnarn:** b. Jul 10, 1895 (Darke Co., OH), d. Oct 28, 1982
  (Greenville, OH). APID `1824315293:1030:23175233`.
- **Georgia Monna Reed:** b. Oct 12, 1897 (Auburn, Shawnee Co., KS), d. Nov 6,
  1989 (Greenville, OH). APID `1475465295:1030:23175233`.
- **Roy Bankson:** b. Sep 19, 1896 (Darke Co., OH), d. Jul 13, 1970 (Greenville,
  OH). APIDs `591298523:1030:18009983`, `975656828:1030:20666274`.
- **Barzilia Hendrickson Bankson** (b. Mar 23, 1857 OH, d. Nov 5, 1929 Darke
  Co., OH) m. 1883 **Peninnah E. Harris** (b. Sep 15, 1861 OH, d. Oct 3, 1939
  Greenville, OH). Children listed: Irvin (b. Aug 1883 OH), Virgil J (b. May 15,
  1887 OH), Hazel C (b. ~1904 OH), Harold (b. Aug 5, 1907 OH, d. Dec 14, 2001
  Bakersfield, CA). Roy (b. 1896) fits right in the 1887–1904 gap.
- **Ray Harris & Caroline Merrick:** listed as parents of Peninnah E. Harris.

## Where to look next

1. **Save original census images already found:**
   - 1910 U.S. Census, Greenville Ward 1 (`1,7884::141021555`, indexed "Finnan").
   - 1930 U.S. Census, Brown Township (`1,6224::73050704`, Roll 1788, p. 3A, ED 10).
2. **Bankson and Lephart:** 1900/1910 censuses for Barzilia Bankson (confirm
   Roy belongs there), Ohio death certificates for Barzilia (1929) and Peninnah
   (1939), plus 1930–1950 censuses for Roy & Blanche Bankson and Frederick N. &
   Mary O. Lephart.
3. **Ora and Georgia:** WWI draft registration for Ora (verify Jul 10, 1895),
   1900 census (should show Ora at home with Theodore), 1900–1920 censuses for
   Georgia Monna Reed in Auburn, Shawnee County, KS, and Ohio marriage/death
   records (1982, 1989).
4. **Darke County births, marriages, and deaths, 1817–1911:**
   [FamilySearch catalog](https://www.familysearch.org/search/catalog/37784).
   Tommy (born about 1892, died 1897), Mary (Death) Finnarn (died 1900), and
   the 1863 marriage. Not searched yet.
5. **Thomas and Theodore:** death certificates and obituaries.
6. **Jeannie:** 1922 birth and 1945 marriage on ScotlandsPeople, then passenger
   lists.
7. **Thomas's baptism:**
   [Elphin Catholic registers](https://registers.nli.ie/parishes/0556),
   1825–1843. The dates come from search results; the registers have not been
   opened yet.
8. **Greenville city directories** for addresses between 1893 and 1920, and
   **fire department records** for Theodore.
9. **Mother's / Holly's fuller Ancestry tree**, if there is a larger version
   beyond the 20-person starter GEDCOM.

## Ask the family

- Holly: photos, documents, and what she has already found.
- Theodore and Holly: Theodore Lincoln's service papers and the Neave Township
  farm.
- Permission to include photos or stories about living people.

## Housekeeping

- Save copies of the obituaries and the 2000 query. We only have links, or in
  some cases just a citation.
