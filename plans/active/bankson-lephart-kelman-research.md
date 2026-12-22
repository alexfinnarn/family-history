# Research Plan: Evening Up the Bankson, Lephart, and Kelman Lines

## Goal

Bring the **Bankson**, **Lephart**, and **Kelman** lines back into the 1800s with primary-sourced records, scans, and period maps so all four grandparent lines reach roughly the same starting depth as the Finnarn line and meet the chapter bar in [SKILL.md](../../.claude/skills/family-chapter/SKILL.md) (step 3).

### Current baseline (as of Dec 22, 2026)

| Family | Earliest verified date | People | Events | Open leads |
|---|---|---:|---:|---:|
| Finnarn | 1839 (County Roscommon, Ireland) | 11 | 30 | 2 |
| Knee | Undated, pre-1863 (Pennsylvania → Ohio) | 3 | 4 | 0 |
| Bankson | 1919 (Darke County, Ohio) | 4 | 7 | 4 |
| Kelman | 1922 (Aberdeen, Scotland) | 3 | 5 | 0 |
| Lephart | 1928 (Brown Township, Darke County, Ohio) | 3 | 5 | 4 |

**Target state:** Primary-sourced trails into the 1830s–1870s for Lephart, Bankson, and Kelman, with original record scans and public-domain period maps ready for chapters.

## Working rules

- **Read the original scan.** Indexes, OCR transcriptions, and Ancestry user trees stay in [archive/leads.json](../../archive/leads.json) until checked against an original image.
- **Keep private files out of git.** Put raw GEDCOMs and private downloads in `private-records/` (gitignored). Never commit SSNs or exact birth/marriage dates for living people.
- **Record negative searches.** If a record is checked and nothing is found (or a hypothesis is ruled out), log it in [research-log.md](../../research-log.md) so the story never implies it.
- **Validate after every promotion.** Run `python3 build/check_repo.py` after updating `archive/` or `sources.md`.

---

## Phase 1 — Three keystone records

These three records have the highest leverage: each one can jump a line back one to three generations in a single step.

### Lephart (`1928 → potentially 1836`)
- [ ] Pull **Frederick N. Lephart & Mary O. Clawson’s marriage application and return** (~April 20, 1905, Darke County; see [FamilySearch catalog 37784](https://www.familysearch.org/search/catalog/37784) / Ohio County Marriages).
- [ ] Pull **Frederick N. Lephart’s Ohio death certificate** (check ~1948, per `lead-henry-lephart`).
- [ ] Confirm or rule out:
  - `lead-clawson`: Mary O.’s parents as **Henry A. Clawson & Alice Ann Dunham**, and reconcile the 1887 vs. 1888 birth year.
  - `lead-henry-lephart`: Frederick’s parents as **Henry Lephart & Sarah J. Moyer**.
  - If confirmed, this unlocks `lead-henrietta` (**Augustus Lephart**, Hesse-Cassel → Baltimore aboard the *Henrietta* in **1836** → James River canal work → Somerset County, PA, 1843 → Darke County ~1849).

### Bankson (`1919 → potentially 1857`)
- [ ] Pull **Roy Bankson & Blanche Robbins’s marriage application** (Darke or adjacent county, before Juanita’s 1919 birth; `lead-robbins`).
- [ ] Record **Blanche Robbins’s parents** from the application.
- [ ] Confirm whether **Roy’s parents** are **Barzilia Hendrickson Bankson (b. 1857) & Peninnah E. Harris (b. 1861)** (`lead-barzilia-peninnah-bankson`). This also cleanly closes the starter GEDCOM error that attached Peninnah as Boyce’s mother at age 63.

### Kelman (`1922 → potentially 1850s–1870s`)
- [ ] On **ScotlandsPeople**, pull **Jeannie Kelman’s September 29, 1922 statutory birth record (Aberdeen)**. Note:
  - The Aberdeen street address and James Kelman’s occupation.
  - The **exact date and place of James Kelman & Isabelle MacDonald’s marriage** (included on Scottish birth certificates).
- [ ] Use that marriage date to pull **James Kelman & Isabelle MacDonald’s statutory marriage certificate** on ScotlandsPeople. Scottish marriage records list **both parents’ full names (including mothers’ maiden surnames)** and occupations for both bride and groom.

---

## Phase 2 — Primary census, vital & crossing scans (1836–1946)

### Bankson
- [ ] Save original page image of the **1930 U.S. Census** already indexed as `census-1930-bankson` (Brown Township, Roll 1788, p. 3A, ED 10, Image 1041.0).
- [ ] Save original page image of the **1940 U.S. Census** for Brown Township (`brown-1940`, indexed as **Bankon**) to confirm household relationships, neighbors, and road.
- [ ] Pull **1900 and 1910 U.S. Censuses** for Barzilia Bankson (Greenville Township) and compare against the 1910 rural directory listing `Brazillian (Mina) Bankson` with Irvin, Virgil, Charles, Roy, Hazel, and Harold.
- [ ] Pull **1920 U.S. Census** for Roy & Blanche Bankson.
- [ ] Pull **WWI draft registration** and **1970 Ohio Death Index / certificate** for Roy Bankson (`lead-roy-bankson`, b. Sep 19, 1896).
- [ ] Pull **Ohio death certificates** for **Barzilia Bankson (Nov 5, 1929)** and **Peninnah E. Harris (Oct 3, 1939)**, plus **1870/1880 U.S. Censuses**, to verify `lead-harris-merrick` (Ray Harris & Caroline Merrick) and trace Barzilia’s parents earlier in Ohio.

### Lephart
- [ ] Save original page images of the **1930 and 1940 U.S. Censuses** for Brown Township (`Evelyn Lephart`, Frederick N., Mary O.) to establish households and proximity to the Banksons.
- [ ] Pull **1910 and 1920 U.S. Censuses** for Frederick N. & Mary O. Lephart, plus the printed 1910 directory page scan and Section 28 deeds, to resolve the `F M Lephart` vs. `F N Lephart` OCR discrepancy (`lead-section-28`) and the H. A. Clawson land link.
- [ ] *If `lead-henry-lephart` confirms:*
  - [ ] Save original page scans of the **1900 Darke County biographical history** entries for Henry and Augustus Lephart (do not rely on the LDS OCR text alone).
  - [ ] Check **Henry Lephart’s probate** for married children and addresses.
  - [ ] Pull **1850–1900 U.S. Censuses** (Ohio) for Augustus and Henry Lephart.
  - [ ] Search **1836 Baltimore passenger lists** under `Lepphardt` / `Liephardt` and **Somerset County, PA** baptism/naturalization records (`lead-henrietta`).

### Kelman
- [ ] Pull the **1921 Scotland Census** (ScotlandsPeople) for James & Isabelle Kelman in Aberdeen to capture the household just before Jeannie’s birth (older siblings William, James, Nancy, Andy, Betty, Helen, and parents’ birth parishes).
- [ ] Step back through the **1911, 1901, and 1891 Scotland Censuses** (and statutory birth/death records) to trace James Kelman and Isabelle MacDonald into the mid-1800s.
- [ ] Pull **Jeannie Kelman & Theodore Lincoln Finnarn’s May 12, 1945 Aberdeen marriage certificate** (ScotlandsPeople).
- [ ] Search **1945–1946 UK outgoing and US incoming war-bride passenger manifests** (Southampton/Liverpool → New York) to document Jeannie’s Atlantic crossing (`jeannie-ohio`).

---

## Phase 3 — Visual stage sources & family check-in

Aim to satisfy [SKILL.md](../../.claude/skills/family-chapter/SKILL.md) step 3 (at least 3 different documents, 4 distinct visuals, and 5+ passages) for each planned chapter.

- [ ] **Darke County period maps:** Source public-domain 1888 and/or 1910 Darke County plat atlases (Library of Congress / Ohio Memory) covering Woodington, Ansonia, Brown Township Section 28 (Clawson/Lephart), and Greenville Township Section 19 (Bankson).
- [ ] **Aberdeen period maps:** Source free public-domain **Ordnance Survey 25-inch / town plan maps of Aberdeen** from the National Library of Scotland (NLS), matched to the street addresses from the 1921 census, 1922 birth, and 1945 marriage.
- [ ] **5th Infantry Chorus permissions:** Confirm reuse permission for the chorus photographs and recordings linked from `fifth-chorus`.
- [ ] **Family outreach:**
  - [ ] Ask **Holly** for any fuller Ancestry tree export (beyond the 20-person starter GEDCOM) and family photos, records, or stories for Chic, Mary Evelyn, Roy, Blanche, Fred, and Mary O.
  - [ ] Ask **Theodore & Holly** for any Aberdeen/Kelman photos or letters and Theodore Lincoln’s Army Air Corps service papers.

---

## Phase 4 — Archive promotion, verification & chapter rebalancing

- [ ] Promote verified records from [archive/leads.json](../../archive/leads.json) into [archive/people.json](../../archive/people.json), [archive/places.json](../../archive/places.json), [archive/sources.json](../../archive/sources.json), and [archive/events.json](../../archive/events.json) (update `status` on resolved leads).
- [ ] Save shareable public-domain scans into `records/` and cite them in [sources.md](../../sources.md).
- [ ] Update [story.md](../../story.md), [research-log.md](../../research-log.md), and the family summary table in [README.md](../../README.md).
- [ ] Run `python3 build/check_repo.py` to validate cross-references, privacy rules, local Markdown links, and rebuild `site/site-data.js`.
- [ ] Rebalance the planned chapters table in [WORKFLOW.md](../../WORKFLOW.md#planned-chapters):
  - If Augustus/Henry Lephart (1836–1905) and Barzilia Bankson (1857–1929) verify, split the Bankson/Lephart side into two chapters (**1836–1910 origins** + **1919–1940 Brown Township**) matching the Finnarn side.
  - With ScotlandsPeople records and NLS Aberdeen maps, evaluate giving **Aberdeen & the Kelmans** its own chapter starting in the 1800s, split cleanly from Chic’s **5th Infantry Chorus**.

## Done criteria

Move this file from `plans/active/` to `plans/archive/` when:
- All three Phase 1 keystone records are resolved (confirmed or ruled out with primary evidence logged in `research-log.md`).
- Verified people, places, sources, and events are promoted into `archive/` and `python3 build/check_repo.py` passes.
- The planned chapters table in [WORKFLOW.md](../../WORKFLOW.md#planned-chapters) reflects the updated dates and available visual sources.
