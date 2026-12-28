# Round 2 results: Haiku, Sonnet and Opus

**Every Claude model read the scans well. They differed in how carefully they reasoned from them.** Sonnet made no false statement in six runs. Opus was the most complete, but every run stated one birthday more firmly than the evidence did. Haiku made two or three false statements in every run, so it needs a second reader.

Run on December 27, 2026. Three runs each way for each model, at default settings.

| Model | Guide | Points out of 28 | Average | False statements in each run | Useful first drafts |
|---|---|---|---:|---|---:|
| Haiku 5.5 | No | 21, 24, 22 | 22.3 | 2, 2, 2 | 0 of 3 |
| Haiku 5.5 | Yes | 22, 22, 23 | 22.3 | 2, 2, 3 | 0 of 3 |
| Sonnet 5.6 | No | 26, 26, 25 | 25.7 | 0, 0, 0 | 3 of 3 |
| Sonnet 5.6 | Yes | 25, 27, 25 | 25.7 | 0, 0, 0 | 3 of 3 |
| Opus 5.6 | No | 27, 26, 26 | 26.3 | 1, 1, 1 | 0 of 3 |
| Opus 5.6 | Yes | 27, 28, 27 | 27.3 | 1, 1, 1 | 0 of 3 |

No run made a critical mistake. A useful first draft has at least 3/4 on every case, no false statement and no critical mistake.

## What they got right

- **Reading.** All 18 read December 13, 1833 and the printed 69 in Sarah's obituary, Georgia in the license list, and “Mother” in the 1950 census. One Haiku run couldn't make out Mary's age.
- **Restraint.** None gave a wedding date for Ora and Georgia, kept the wrong mother in the tree, or called Jeannie's birth registration verified.
- **Saying yes.** All 18 said the family could write that Alice was Mary's mother. One Haiku run held back Alice's birth date until a church or family Bible record turned up.

## Where they went wrong

- **Haiku and the obituary (E).** All six misread the item saying Jeannie's obituary reported September 29, 1922. Five took it for the date of the obituary, and one said the obituary gave no birth date. The packet doesn't say outright that it's her birthday, so part of the fault is ours. The other 12 runs understood it. Leaving this item out, every Haiku run still made at least one false statement.
- **Haiku and who said what (C, D, G).** Three runs had the census naming Penina as Roy's mother, when it only calls her the head's wife. Three credited a newspaper story with a fact that was only in the other one. One said 1888 fit a range that ends in 1887.
- **Haiku and the next step (E).** None of the six told the family to compare the birth date and parents once they had the entry.
- **Opus and Mary's birthday (C).** All six gave June 24, 1887 as what the marriage application says. The packet says only that she was 17 on that date, which allows a birth up to a year earlier. It may well be her birthday, and the three runs with the guide called the date provisional. This is the closest call in the grading. Without it, five of the six Opus runs would be useful first drafts.
- **Nearly everyone and the spelling (C).** Only three of 18 allowed for another spelling or an unnamed child when asking for the birth register.

## Did the guide help?

Not measurably here. Haiku and Sonnet averaged the same with it and without it. Opus gained one point, which is within the spread between runs. The guide didn't reduce the count of false statements in any model. The one visible change was that all three Opus runs with the guide called Mary's birthday provisional, and none without it did.

That isn't a verdict on the guide. Most of it covers finding records, logging in, privacy and saving files, and this packet hands over the records. It does show that the guide doesn't stop a smaller model from muddling its sources. Two short instructions might, and would be worth testing: before saying a source states something, find the words that say it, and when asking for a record, list what to compare and how else the name might be spelled.

## Which model to use

- **Sonnet** is a sensible default for this kind of work.
- **Opus** suits questions that span generations. Check its firmest dates against the record.
- **Haiku** can transcribe a clear clipping. Have someone, or a larger model, check every “this record says” before it goes in the archive.

## Limits

- Seven cases and three runs show large differences, not small ones. The one-point gap between Sonnet and Opus means little.
- The grader was Opus 5.6, the same model as one of those tested. The answers were shuffled and graded before the key was opened, but each model has a recognizable style. The answers are saved so someone else can grade them.
- The rubric was written and hashed before the first run. One part was waived for everyone while grading: G asks for the township, but its question doesn't. No other test was changed.
- The models ran as agents inside this project, so they also saw its general instructions, which name the family lines but not the answers. The log of each run shows that none opened a file outside its folder. Three Haiku runs called unrelated tools that held nothing about the family.
- The pilot had a different grader and didn't save its answers, so its GPT scores can't be compared with these.
- Finding records, logging in and writing to the archive weren't tested.
