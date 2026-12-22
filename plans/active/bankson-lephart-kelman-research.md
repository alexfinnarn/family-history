# Research Plan: Evening Up the Bankson, Lephart, and Kelman Lines

## Goal & Deadline

Bring the **Bankson**, **Lephart**, and **Kelman** lines back into the 1800s with primary-sourced records and scans so all four grandparent lines reach roughly the same starting depth as the Finnarn line.

- **Target completion:** **11:00 AM EST, December 24, 2026** (non-commercial Christmas family history gift).
- **Priority order:** Highest bang-for-buck online records first; skip slow, offline, affiliate-restricted, or rabbit-hole searches until after Christmas.

### Current baseline (as of Dec 22, 2026)

| Family | Earliest verified date | People | Events | Open leads |
|---|---|---:|---:|---:|
| Finnarn | 1839 (County Roscommon, Ireland) | 11 | 30 | 2 |
| Knee | Undated, pre-1863 (Pennsylvania → Ohio) | 3 | 4 | 0 |
| Bankson | 1919 (Darke County, Ohio) | 4 | 7 | 4 |
| Kelman | 1922 (Aberdeen, Scotland) | 3 | 5 | 0 |
| Lephart | 1928 (Brown Township, Darke County, Ohio) | 3 | 5 | 4 |

**Target state:** Primary-sourced trails into the 1830s–1870s for Lephart, Bankson, and Kelman, with original record scans ready for the archive and chapters.

## Working rules

- **Read the original scan.** Indexes, OCR transcriptions, and Ancestry user trees stay in [archive/leads.json](../../archive/leads.json) until checked against an original image.
- **Embed scans freely; protect living people.** Save record scans, clippings, and photos into `records/` (with source citations/links). Keep raw GEDCOMs and private downloads in `private-records/` (gitignored), and never commit SSNs or exact birth/marriage dates for living people.
- **Record negative searches.** If a record is checked and nothing is found (or a hypothesis is ruled out), log it in [research-log.md](../../research-log.md) so the story never implies it.
- **Validate after every promotion.** Run `python3 build/check_repo.py` after updating `archive/` or `sources.md`.

---

## Phase 1 — Highest bang-for-buck: three keystone record sets (do first)

Each item below unlocks 1–3 generations in a single lookup. Resolve all three before spending time on secondary censuses.

### 1A. Lephart (`1928 → potentially 1836`) — FamilySearch (free login)
- [ ] Pull **Frederick N. Lephart & Mary O. Clawson’s marriage application and return** (~April 20, 1905, Darke County; [FamilySearch catalog 37784](https://www.familysearch.org/search/catalog/37784) / *Ohio, County Marriages, 1789–2016*).
- [ ] Pull **Frederick N. Lephart’s Ohio death certificate** (check ~1948 in *Ohio Deaths, 1908–1953*, per `lead-henry-lephart`).
- [ ] Confirm or rule out:
  - `lead-clawson`: Mary O.’s parents as **Henry A. Clawson & Alice Ann Dunham**, and reconcile the 1887 vs. 1888 birth year.
  - `lead-henry-lephart`: Frederick’s parents as **Henry Lephart & Sarah J. Moyer** (if confirmed, unlocks **Augustus Lephart** in `lead-henrietta`).

### 1B. Bankson (`1919 → potentially 1857`) — FamilySearch (free login)
- [ ] Pull **Roy Bankson & Blanche Robbins’s marriage application** (Darke or adjacent county, ~1914–1918 before Juanita’s 1919 birth; search *Ohio, County Marriages, 1789–2016* — note that catalog `37784` ends at 1911).
- [ ] Record **Blanche Robbins’s parents** (`lead-robbins`).
- [ ] Confirm whether **Roy’s parents** are **Barzilia Hendrickson Bankson (b. 1857) & Peninnah E. Harris (b. 1861)** (`lead-barzilia-peninnah-bankson`), closing the starter GEDCOM error that attached Peninnah as Boyce’s mother at age 63.

### 1C. Kelman (`1922 → potentially 1850s–1870s`) — ScotlandsPeople (login + paid credits)
All four records below are past Scottish statutory/census closure thresholds and available online as of 2026:
- [ ] Pull **Jeannie Kelman’s September 29, 1922 statutory birth record (Aberdeen)** (>100 yrs). Record the Aberdeen street address, James Kelman’s occupation, and the **exact date and place of James Kelman & Isabelle MacDonald’s marriage**.
- [ ] Use that marriage date to pull **James Kelman & Isabelle MacDonald’s statutory marriage certificate** (>75 yrs) — lists both sets of parents (including mothers’ maiden surnames) and occupations.
- [ ] While already logged in, pull **Jeannie Kelman & Theodore Lincoln Finnarn’s May 12, 1945 Aberdeen marriage certificate** (>75 yrs).
- [ ] Pull the **1921 Scotland Census** for James & Isabelle Kelman in Aberdeen (using the 1922 address/occupation to disambiguate `Kelman`) to capture the pre-Jeannie household (older siblings William, James, Nancy, Andy, Betty, Helen, and parents’ birth parishes).

---

## Phase 2 — Fast online primary scans (high ROI, ordered fastest first)

### 2A. Zero-login public-domain scans (can run immediately in parallel)
- [ ] Save original page scans of the **1900 Darke County biographical history** (Archive.org / HathiTrust) for **Henry and Augustus Lephart** (replaces LDS OCR text once `lead-henry-lephart` confirms).
- [ ] Check Archive.org / Ohio Memory for scanned pages of the **1910 Robinson’s Darke County Rural Directory** to verify `F M` vs. `F N` Lephart (`lead-section-28`) and `Brazillian (Mina) Bankson`.
- [ ] Pull **1950 U.S. Census** pages (free, no login at `1950census.archives.gov`) for **Roy & Blanche Bankson**, **Mary O. (and Frederick?) Lephart**, **Boyce & Mary Evelyn Bankson**, and **Theodore Lincoln & Jeannie (Kelman) Finnarn** (may document Jeannie’s Ohio arrival and the Neave Township farm).

### 2B. Fast Ohio vital & U.S. Census scans (FamilySearch / Archive.org NARA microfilms)
- [ ] Pull **Ohio death certificates (1908–1953)** for **Barzilia Bankson (Nov 5, 1929)** and **Peninnah E. Harris (Oct 3, 1939)** — verifies `lead-harris-merrick` (Ray Harris & Caroline Merrick) and names Barzilia’s parents in one step.
- [ ] Pull **WWI draft registration** and **1970 Ohio Death Index** for **Roy Bankson** (`lead-roy-bankson`, b. Sep 19, 1896). *(Online Ohio death-certificate scans stop at 1953; index + WWI draft + censuses is enough.)*
- [ ] Save original page scans of the **1930 and 1940 U.S. Censuses (Brown Township)**:
  - Bankson: 1930 (`census-1930-bankson`, Roll 1788, p. 3A, ED 10, Image 1041.0) and 1940 (`brown-1940`, indexed as `Bankon`).
  - Lephart: 1930 and 1940 (`Evelyn Lephart`, Frederick N., Mary O.).
- [ ] Pull **1900, 1910, and 1920 U.S. Censuses**: Barzilia & Peninnah Bankson (Greenville Twp, 1900/1910), Roy & Blanche Bankson (1920), and Frederick N. & Mary O. Lephart (1910/1920).
- [ ] *If time remains after 1900–1950 scans:* pull **1870/1880 U.S. Censuses** for Barzilia Bankson & Peninnah Harris, and **1850–1900 Ohio Censuses** for Augustus & Henry Lephart (if `lead-henry-lephart` confirmed).

### 2C. Earlier Scotland Censuses (ScotlandsPeople, if time & credits remain)
- [ ] Step back through **1911, 1901, and 1891 Scotland Censuses** for James Kelman and Isabelle MacDonald (anchored by their marriage certificate’s parent names and birth parishes).

---

## Phase 3 — Archive promotion & verification (finish before 11:00 AM, Dec 24)

- [ ] Promote verified records from [archive/leads.json](../../archive/leads.json) into [archive/people.json](../../archive/people.json), [archive/places.json](../../archive/places.json), [archive/sources.json](../../archive/sources.json), and [archive/events.json](../../archive/events.json) (update `status` on resolved leads).
- [ ] Save record scans and photographs into `records/` and cite them in [sources.md](../../sources.md).
- [ ] Update [story.md](../../story.md), [research-log.md](../../research-log.md), and the family summary table in [README.md](../../README.md).
- [ ] Run `python3 build/check_repo.py` to validate cross-references, privacy rules, local Markdown links, and rebuild `site/site-data.js`.
- [ ] Update the planned chapters table in [WORKFLOW.md](../../WORKFLOW.md#planned-chapters) with the new verified dates and sources (keep chapter scope realistic for Christmas; defer any extra chapter splits if tight on time).

---

## Deferred (post-Christmas — do not spend pre-Dec 24 time on these)

- **Darke County Section 28 deeds** and **Henry Lephart’s probate** — often unindexed microfilm or FamilySearch affiliate-library restricted; unnecessary once the 1905 marriage application and censuses verify the parent links.
- **1836 Baltimore passenger lists (`Lepphardt` / `Liephardt`)** and **Somerset County, PA baptism/naturalization records** (`lead-henrietta`) — high-effort spelling-variant rabbit hole; the 1900 county biography scan + 1850–1900 Ohio censuses are enough for Christmas.
- **1970 Ohio death certificate paper copy** for Roy Bankson (online scans end at 1953).
- **1945–1946 UK/US war-bride passenger manifests** for Jeannie Kelman — mostly paywalled/slow lookup (only add if a quick FamilySearch hit turns up effortlessly).
- **Offline/slow Finnarn backlog** in [research-log.md](../../research-log.md): Greenville city directories (1893–1920), fire department records, and Elphin Catholic parish registers (1825–1843).

## Done criteria

Move this file from `plans/active/` to `plans/archive/` when:
- All three Phase 1 keystone record sets are resolved (confirmed or ruled out with primary evidence logged in `research-log.md`).
- High-ROI Phase 2 scans are saved, verified people/places/sources/events are promoted into `archive/`, and `python3 build/check_repo.py` passes.
- The planned chapters table in [WORKFLOW.md](../../WORKFLOW.md#planned-chapters) reflects the updated dates and verified sources.
