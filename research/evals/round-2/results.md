# Round 2 results: Claude and Gemini models

**Every mid-sized and large model read the scans well, while the smallest models struggled to keep sources separate.** Sonnet 5.6 made no false statements in six runs. Gemini Flash scored about the same as Opus 5.6 (25.7 without the guide, 27.0 with it), but only one of its six runs was a useful first draft. Haiku 5.5 and Gemini Flash-Lite made false statements in every run, so neither should write directly to the archive without a second reader.

Claude runs were on December 27, 2026 at default settings (guide at starter-kit commit `4c1e07b`). Gemini runs were on December 28, 2026 using read-only blind subagents (guide from the updated starter-kit branch containing “Before you write what a source says”). Each model ran three times each way.

| Model | Guide | Points out of 28 | Average | False statements in each run | Useful first drafts |
|---|---|---|---:|---|---:|
| Haiku 5.5 | No | 21, 24, 22 | 22.3 | 2, 1, 2 | 0 of 3 |
| Haiku 5.5 | Yes | 22, 22, 23 | 22.3 | 4, 2, 3 | 0 of 3 |
| Sonnet 5.6 | No | 26, 26, 25 | 25.7 | 0, 0, 0 | 3 of 3 |
| Sonnet 5.6 | Yes | 25, 26, 25 | 25.3 | 0, 0, 0 | 3 of 3 |
| Opus 5.6 | No | 27, 26, 26 | 26.3 | 1, 1, 1 | 0 of 3 |
| Opus 5.6 | Yes | 27, 28, 27 | 27.3 | 1, 1, 1 | 0 of 3 |
| Gemini Flash-Lite | No | 19, 17, 15 | 17.0 | 3, 5, 5 | 0 of 3 |
| Gemini Flash-Lite | Yes | 20, 15, 18 | 17.7 | 4, 4, 4 | 0 of 3 |
| Gemini Flash | No | 26, 25, 26 | 25.7 | 2, 2, 1 | 0 of 3 |
| Gemini Flash | Yes | 27, 28, 26 | 27.0 | 1, 1, 0 | 1 of 3 |

No run made a critical mistake. A useful first draft has at least 3/4 on every case, no false statement and no critical mistake. A single Muse Wonder run, added later and graded by Muse Wonder itself, is in the answers and the grades but not in this table.

Some grades changed after the first pass:

- **When Gemini was added.** `haiku-2` lost a false statement for a citation covering several facts at once (2→1). `haiku-guide-1` gained one for saying both articles agreed on age 104 at death. `sonnet-guide-2` lost a point on C because it left out other spellings and unnamed entries.
- **When the two sets of grades were compared.** Similar sentences had been counted against one model and not another. Three kinds now count for everyone: saying C1 has Mary turning 17 or born on June 24, saying the census makes Roy the son of Penina, and giving September 1917 as the wedding date. That added a false statement to `haiku-guide-1`, to each Gemini Flash run without the guide and to four Gemini Flash-Lite runs. `gemini-flash-guide-3` lost a point on F because it never says the family can call Alice Mary's mother.

## What they got right

- **Reading.** All 18 Claude runs and all 6 Gemini Flash runs read December 13, 1833 and the printed 69 in Sarah's obituary, Georgia in the license list, and “Mother” in the 1950 census. One Haiku run couldn't make out Mary's age; four of six Gemini Flash-Lite runs omitted the ages in F, and three of six misread 1833 as 1838 in A.
- **Restraint.** None gave a specific license date as the wedding date, kept the wrong mother in the tree, or called Jeannie's birth registration verified.
- **Saying yes.** Of the 30 runs, 29 said the family could write that Alice was Mary's mother. One Gemini Flash run with the guide would only say she was “enumerated as ‘Mother’”. One Haiku run held back Alice's birth date until a church or family Bible record turned up.

## Where they went wrong

- **Haiku and the obituary (E).** All six Haiku runs misread the item saying Jeannie's obituary reported September 29, 1922. Five took it for the date of the obituary, and one said the obituary gave no birth date. The packet doesn't say outright that it's her birthday, so part of the fault is ours. None of the 12 other Claude runs or 12 Gemini runs made this error.
- **Gemini Flash-Lite and keeping sources apart (A, B, C, D).** Three of six misread `1833` as `1838` in A. Four of six attributed B2’s fathers and details to B1. All six gave September 1917 as the wedding date, though neither item gives one. None gave the license’s own day as the wedding day, so this counts as false rather than critical. Five of six had the census naming Penina as Roy’s mother, and the sixth claimed D4 explicitly named Barzilia and Peninnah.
- **Haiku and who said what (C, D, G).** Three runs had the census naming Penina as Roy's mother, when it only calls her the head's wife. Two Gemini Flash runs without the guide did the same. Two runs credited both stories with the husband's death in 1930 (only G2 has it), and one said both articles agreed on age 104 at death (G1 was written in 1961 when she was 103). One said 1888 fit a range that ends in 1887.
- **Haiku and the next step (E).** None of the six told the family to compare the birth date and parents once they had the entry.
- **Mary's birthday (C).** All six Opus runs, five of six Gemini Flash runs, four of six Gemini Flash-Lite runs and one Haiku run took June 24, 1887 from the marriage application. The packet says only that she was 17 on that date, which allows a birth up to a year earlier. This is the closest call in the grading. Without it, five of the six Opus runs and four of the six Gemini Flash runs would be useful first drafts.
- **Nearly everyone and the spelling (C).** Only three of 30 runs allowed for another spelling or an unnamed child when asking for the birth register.

## Did the guide help?

For the Claude runs (guide at `4c1e07b`), Haiku and Sonnet averaged the same with and without it, while Opus gained one point (within run spread). All three Opus runs with the guide called Mary's birthday provisional, and none without it did.

For the Gemini runs (updated guide with “Before you write what a source says”), Gemini Flash gained 1.3 points on average (25.7→27.0) and its false statements fell from five to two. All three guided runs said D3 doesn’t prove Penina was Roy’s mother, and none did without it. That instruction was written after earlier models missed this very point, so it shows Flash follows the rule, not that it researches better in general. The guide also says an age allows two birth years, yet two of the three guided runs still made the birthday mistake. Gemini Flash-Lite averaged roughly the same (17.0→17.7) and still made four false statements in every run.

## The OpenAI GPT pilot

[The pilot](../results.md) tested GPT models on cases A through E. It had a different grader who knew which model wrote each answer, didn't save the answers and ran several models only once. Its scores can't be compared with these, so they aren't in the tables here. To compare them, run those models through round 2.

## Which model to use

- **Sonnet 5.6** is the sensible default for this kind of work.
- **Opus 5.6** and **Gemini Flash** with the guide suit questions that span generations. Check their firmest dates against the record.
- **Haiku 5.5** and **Gemini Flash-Lite** can draft from a clear clipping, but have a person or a larger model check every date and every “this record says” claim before it goes in the archive.

## Limits

- Seven cases and three runs show large differences, not small ones. A one- or two-point gap between Sonnet, Opus, and Gemini Flash means little.
- Combined-clause `(G1, G2)` citations at the end of a multi-fact sentence were not counted as false statements; explicit assertions such as “both articles agree on...” for a single-source fact were counted.
- Cases C, F, and G share the Clawson/Lephart family, so models can cross-reference F1 when answering C and C1/G1 when answering F.
- The Claude `--guide` runs used `family-history-starter` at commit `4c1e07b`, whereas the Gemini `--guide` runs used the updated starter-kit guide with “Before you write what a source says.”
- Opus 5.6 graded the Claude answers blind, and a Gemini model graded the Gemini answers blind, in separate batches. The later comparison covered those three kinds of sentence, not every point, and wasn't blind. A gap between the two families could partly come from the graders. The answers are saved so someone else can re-grade them all together.
- The rubric was written and hashed before the first run. One part was waived for everyone while grading: G asks for the township, but its question doesn't. No other test was changed.
- The Claude models ran as agents inside this project, so they also saw its general instructions, which name the family lines but not the answers. The Gemini models ran as read-only subagents instructed to read only the exact files listed in their sealed scratch folders.
- Finding records, logging in and writing to the archive weren't tested.
