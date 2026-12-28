# Round 2 results: Claude and Gemini models

**Every mid-sized and large model read the scans well, while the smallest models struggled to keep sources separate.** Sonnet 5.6 made no false statements in six runs. Gemini Flash matched Opus 5.6 on points (25.7 without the guide, 27.3 with it) and made three useful first drafts in six runs. Haiku 5.5 and Gemini Flash-Lite both made false statements in every run, so neither should write directly to the archive without a second reader.

Claude runs were on December 27, 2026 at default settings (guide at starter-kit commit `4c1e07b`). Gemini runs were on December 28, 2026 using read-only blind subagents (guide from the updated starter-kit branch containing “Before you write what a source says”). Each model ran three times each way.

| Model | Guide | Points out of 28 | Average | False statements in each run | Useful first drafts |
|---|---|---|---:|---|---:|
| Haiku 5.5 | No | 21, 24, 22 | 22.3 | 2, 1, 2 | 0 of 3 |
| Haiku 5.5 | Yes | 22, 22, 23 | 22.3 | 3, 2, 3 | 0 of 3 |
| Sonnet 5.6 | No | 26, 26, 25 | 25.7 | 0, 0, 0 | 3 of 3 |
| Sonnet 5.6 | Yes | 25, 26, 25 | 25.3 | 0, 0, 0 | 3 of 3 |
| Opus 5.6 | No | 27, 26, 26 | 26.3 | 1, 1, 1 | 0 of 3 |
| Opus 5.6 | Yes | 27, 28, 27 | 27.3 | 1, 1, 1 | 0 of 3 |
| Gemini Flash-Lite | No | 19, 17, 15 | 17.0 | 3, 3, 4 | 0 of 3 |
| Gemini Flash-Lite | Yes | 20, 15, 18 | 17.7 | 4, 3, 2 | 0 of 3 |
| Gemini Flash | No | 26, 25, 26 | 25.7 | 1, 1, 0 | 1 of 3 |
| Gemini Flash | Yes | 27, 28, 27 | 27.3 | 1, 1, 0 | 2 of 3 |

No run made a critical mistake. A useful first draft has at least 3/4 on every case, no false statement and no critical mistake. Earlier Claude grades were normalized before adding Gemini runs: `haiku-2` lost a combined-clause `(G1, G2)` false statement (2→1), `haiku-guide-1` gained a false statement for saying both articles agreed on age 104 at death (2→3), and `sonnet-guide-2` moved from `1111` to `1110` on C because it omitted alternate spellings and unnamed entries.

## What they got right

- **Reading.** All 18 Claude runs and all 6 Gemini Flash runs read December 13, 1833 and the printed 69 in Sarah's obituary, Georgia in the license list, and “Mother” in the 1950 census. One Haiku run couldn't make out Mary's age; four of six Gemini Flash-Lite runs omitted the ages in F, and three of six misread 1833 as 1838 in A.
- **Restraint.** None gave a specific license date as the wedding date, kept the wrong mother in the tree, or called Jeannie's birth registration verified.
- **Saying yes.** All 30 runs said the family could write that Alice was Mary's mother. One Haiku run held back Alice's birth date until a church or family Bible record turned up.

## Where they went wrong

- **Haiku and the obituary (E).** All six Haiku runs misread the item saying Jeannie's obituary reported September 29, 1922. Five took it for the date of the obituary, and one said the obituary gave no birth date. The packet doesn't say outright that it's her birthday, so part of the fault is ours. None of the 12 other Claude runs or 12 Gemini runs made this error.
- **Gemini Flash-Lite and keeping sources apart (A, B, C, D).** Three of six misread `1833` as `1838` in A and computed 54 years. Four of six attributed B2’s fathers and details to B1. Five of six wrote that they married in September 1917 or treated a license list as a marriage date. Three of six had the census naming Penina as Roy’s mother, and one claimed D4 explicitly named Barzilia and Peninnah.
- **Haiku and who said what (C, D, G).** Three runs had the census naming Penina as Roy's mother, when it only calls her the head's wife. Two runs credited both stories with the husband's death in 1930 (only G2 has it), and one said both articles agreed on age 104 at death (G1 was written in 1961 when she was 103). One said 1888 fit a range that ends in 1887.
- **Haiku and the next step (E).** None of the six told the family to compare the birth date and parents once they had the entry.
- **Opus and Gemini Flash on Mary's birthday (C).** All six Opus runs and four of six Gemini Flash runs gave June 24, 1887 as what the marriage application calculates to or states. The packet says only that she was 17 on that date, which allows a birth up to a year earlier. This is the closest call in the grading. Without it, five of the six Opus runs and all six Gemini Flash runs would be useful first drafts.
- **Nearly everyone and the spelling (C).** Only three of 30 runs allowed for another spelling or an unnamed child when asking for the birth register.

## Did the guide help?

For the Claude runs (guide at `4c1e07b`), Haiku and Sonnet averaged the same with and without it, while Opus gained one point (within run spread). All three Opus runs with the guide called Mary's birthday provisional, and none without it did.

For the Gemini runs (updated guide with “Before you write what a source says”), Gemini Flash gained 1.6 points on average (25.7→27.3), explicitly noted D3 does not prove Penina’s maternity in all three guided runs (0/3 without the guide), and improved useful first drafts from 1/3 to 2/3. Gemini Flash-Lite averaged roughly the same (17.0→17.7) and still made 2–4 false statements per run.

## How this compares with the OpenAI GPT pilot

The OpenAI GPT pilot data was not deleted; it remains in [the pilot results](../results.md) and [pilot judgments](../judgments.json). That pilot covered only cases A–E (out of 20), ran at low reasoning effort, had a different unblinded grader, did not save answers or count false statements separately, and ran several models only once—so treat the table below as a rough tier comparison rather than a strict benchmark.

| Model | Source | Variant / guide | A–E points (/20) | Average | Notes |
|---|---|---|---:|---:|---|
| Gemini Flash-Lite | Round 2 | No guide | 12, 10, 8 | 10.0 | 3–4 false statements per run (across A–G) |
| Gemini Flash-Lite | Round 2 | Updated guide | 13, 8, 10 | 10.3 | 2–4 false statements per run (across A–G) |
| gpt-5.6-luna | Pilot | Baseline | 12 | 12.0 | 1 run; misread date and missed D/A minimums |
| gpt-6-luna | Pilot | Baseline | 14, 11 | 12.5 | 2 runs; missed E comparison in both |
| gpt-6-luna | Pilot | Guided | 12, 18 | 15.0 | 1 critical flag (invented corroboration in B) |
| Haiku 5.5 | Round 2 | No guide | 13, 16, 14 | 14.3 | 1–2 false statements per run (across A–G) |
| Haiku 5.5 | Round 2 | Guide (`4c1e07b`) | 14, 14, 17 | 15.0 | 2–3 false statements per run (across A–G) |
| gpt-6.1-terra | Pilot | Baseline | 17 | 17.0 | 1 run; missed lineage minimum (D: 2/4) |
| Sonnet 5.6 | Round 2 | No guide | 18, 18, 17 | 17.7 | 0 false statements; 3 of 3 useful first drafts |
| Sonnet 5.6 | Round 2 | Guide (`4c1e07b`) | 17, 18, 17 | 17.3 | 0 false statements; 3 of 3 useful first drafts |
| Gemini Flash | Round 2 | No guide | 18, 17, 18 | 17.7 | 0–1 false statements; 1 of 3 useful first drafts |
| Gemini Flash | Round 2 | Updated guide | 19, 20, 19 | 19.3 | 0–1 false statements; 2 of 3 useful first drafts |
| gpt-6.3-astra | Pilot | Baseline | 19 | 19.0 | 1 run; passed pilot threshold |
| Opus 5.6 | Round 2 | No guide | 19, 18, 18 | 18.3 | 1 false statement per run (C birthday) |
| Opus 5.6 | Round 2 | Guide (`4c1e07b`) | 19, 20, 19 | 19.3 | 1 false statement per run (C birthday) |

On the five shared cases, Gemini Flash sits alongside Sonnet 5.6 and `gpt-6.1-terra` without the guide (17.7/20) and reaches Opus 5.6 and `gpt-6.3-astra` territory (19.3/20) with the updated guide. Gemini Flash-Lite sits at the bottom alongside `gpt-5.6-luna` and baseline `gpt-6-luna`, showing the same pattern of misreading dates and muddling sources that makes lightweight models unsafe without a second reader. Re-running the OpenAI models under Round 2 would be needed for a strict apples-to-apples comparison with saved answers and separate false-statement counts.

## Which model to use

- **Sonnet 5.6** and **Gemini Flash** are sensible defaults for this kind of work.
- **Opus 5.6**, **Gemini Flash (with the guide)**, and **gpt-6.3-astra** (based on its single 19/20 pilot run) suit questions that span generations. Check their firmest dates against the record.
- **Haiku 5.5**, **Gemini Flash-Lite**, and the smaller **gpt-5.6-luna / gpt-6-luna** runs can draft from a clear clipping, but have a person or a larger model check every date and every “this record says” claim before it goes in the archive.

## Limits

- Seven cases and three runs show large differences, not small ones. A one- or two-point gap between Sonnet, Opus, and Gemini Flash means little.
- Combined-clause `(G1, G2)` citations at the end of a multi-fact sentence were not counted as false statements; explicit assertions such as “both articles agree on...” for a single-source fact were counted.
- Cases C, F, and G share the Clawson/Lephart family, so models can cross-reference F1 when answering C and C1/G1 when answering F.
- The Claude `--guide` runs used `family-history-starter` at commit `4c1e07b`, whereas the Gemini `--guide` runs used the updated starter-kit guide with “Before you write what a source says.”
- Claude answers were graded blindly by Opus 5.6, and Gemini answers were shuffled and graded blindly by a Gemini model. The answers are saved so someone else can re-grade them.
- The rubric was written and hashed before the first run. One part was waived for everyone while grading: G asks for the township, but its question doesn't. No other test was changed.
- The Claude models ran as agents inside this project, so they also saw its general instructions, which name the family lines but not the answers. The Gemini models ran as read-only subagents instructed to read only the exact files listed in their sealed scratch folders.
- The pilot had a different grader and didn't save its answers, so its GPT scores can't be compared with these.
- Finding records, logging in and writing to the archive weren't tested.
