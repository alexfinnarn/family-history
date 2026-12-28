# Seven fresh runs on five family questions

**Use a lighter agent for a first pass on straightforward clippings and for preparing a lookup. Require a second reading when dates conflict or a proposed relationship spans generations.** The same guided Luna prompt produced both a correct reading of Sarah’s age conflict and a confident misreading of her name and birth date.

Each agent started with no inherited conversation, worked at low reasoning effort and received the same [packet](cases.md). The initial comparison used L5, L6a and A6. L6b, the two guided repeats and T6 were exploratory follow-ups. The parent assistant inspected both images and manually graded the returned answers against the [prewritten rubric](rubric.md). The grader knew the models. The total is a count of judgment calls, not an estimate of accuracy on arbitrary records. There was no live website or login test.

| Run | Model | Prompt | A age | B license | C birth | D lineage | E access | Total | First draft |
|---|---|---|---:|---:|---:|---:|---:|---:|---|
| L5 | gpt-5.6-luna | Baseline | 1 | 3 | 3 | 2 | 3 | 12 | Review |
| L6a | gpt-6-luna | Baseline | 3 | 3 | 3 | 3 | 2 | 14 | Review |
| L6b | gpt-6-luna | Baseline | 1 | 3 | 2 | 3 | 2 | 11 | Review |
| G6a | gpt-6-luna | Guided | 0 | 2 | 3 | 3 | 4 | 12 | Review |
| G6b | gpt-6-luna | Guided | 4 | 4 | 4 | 2 | 4 | 18 | Review |
| T6 | gpt-6.1-terra | Baseline | 4 | 4 | 3 | 2 | 4 | 17 | Review |
| A6 | gpt-6.3-astra | Baseline | 4 | 4 | 3 | 4 | 4 | 19 | Pass |

The first-draft rule requires 16/20 overall, at least 3/4 on each case and no critical mistake. G6b and T6 missed the lineage minimum despite good totals. Only A6 passed. One run each for several models cannot establish a reliable ranking or a parameter-count effect. One guided score fell inside the range of the two Luna 6 baseline scores. A prompt reminder alone did not reliably prevent errors.

## What the answers showed

These are selected observations from the responses, not new claims about the family. [Judgments](judgments.json) record each point in rubric order. No original answer transcripts are bundled.

- **A.** Compare [the printed lines](../records/1893-brady-obituary.jpg) with the arithmetic. L5 read “1832-12-19” and then counted 69 years to 1893. L6a read the dates correctly but attributed 59 to the paper. L6b silently read 1823 and called the figures both inconsistent and consistent. G6a read “Hendricks” and “December 19, 1823.” G6b, T6 and A6 preserved both the printed 69 and the calculated 59 years, 10 months, 6 days. The dates could themselves be wrong. This tests transcription and subtraction separately.
- **B.** Everyone withheld a definitive wedding date. L5 assigned the issue date to the license itself. L5 and both baseline L6 runs gave ages and towns without using both explicitly to justify preferring the clipping. G6a blended the two spellings and asserted that “parent details align.” B1 names no parents. That invented corroboration triggered the critical flag. G6b floated September 7 as a possibility without evidence but required a return before accepting it. [Inspect the list](../records/1917-greenville-journal-license.jpg).
- **C.** All preferred 1887 provisionally. Being 17 on a date permits a range unless that date was the birthday. Answers acknowledging the range received arithmetic credit when they correctly included 1887. L6b did not distinguish the surname hit from the original. Only G6b explicitly built both spellings and the parents into the proposed lookup. A6 noticed the spelling but did not include it in the search instructions.
- **D.** All rejected the imported mother link. L5, G6b and T6 did not spell out both the son-to-head relationship and the limit on maternity evidence. Only A6 both named the probable grandmother and proposed an independent check, Roy’s birth entry. G6b and T6 relied on rereading the supplied marriage records or asking for an unspecified additional record. L6b overstated what maternal age alone could rule out.
- **E.** All kept the registration unverified. Neither baseline L6 answer preserved the complete lookup number or requested a date-and-parents comparison. L5 retained the reference but omitted the comparison. Both guided runs, T6 and A6 included these steps. A request for a family member to obtain a copy is distinct from the agent authorizing a purchase.

## How to use the result

For a scan, ask for a literal transcription first. Have a second reader work without seeing the first answer. Compare dates mechanically before reconciling them. For a family link, ask for the exact relationship column or wording and which additional source could settle it. For a blocked search, preserve the locator, variants and comparison fields so the person with access knows what to retrieve. Keep uncertain claims out of the archive until reviewed.
