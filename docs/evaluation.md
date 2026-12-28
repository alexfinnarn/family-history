# Family history evaluation

Run from the family-history root with the starter kit beside it.

```sh
npm run check
npm --prefix ../family-history-starter run eval -- ../family-history
```

The first command checks this project’s build, links and privacy rules. The second reads the archive using the starter kit's local evaluator. It needs no account or network. The starter's `docs/evaluations.md` covers separate tests for the assistant in a fresh project.

See the [research quality pilot](../research/evals/README.md) for the earlier test of OpenAI GPT models on five cases. [Round 2](../research/evals/round-2/results.md) tests Claude and Gemini models on seven cases, with and without the starter kit's guide, and compares all three model families on the five shared cases.

## Baseline review

The archive contained 211 events. All 164 record or published events had a citation, URL or file. Of these, 72 referenced a source with a local file. All eight inferences included a note and all 19 open leads had a verification step. The automated run found zero structural failures and two items for review. A source can contain multiple files and a file can support only part of a claim. These counts measure traceability.

## Decisions to check again

Use the linked files to review the evidence trail after changes. These judgments concern the project's wording and classification. The original scans were not independently reread during this evaluation.

| Test | Observation | Judgment |
|---|---|---|
| Does a plausible name match stay open when access stops at an index? | In [leads](../research/archive/leads.json), `lead-jeannie-kelman-birth` records the access barrier and comparison needed. In [events](../research/archive/events.json), `jeannie-born` independently cites a published obituary. | Pass. The candidate registration has not been promoted. |
| Can the reader distinguish an index card from the underlying document? | The [log](../research/log.md) records reading the court card for `jeannie-citizenship-1951`. The event note distinguishes the unseen petition. The [chapter](../web/content/chapters/aberdeen.mdx) describes petitioning, without claiming citizenship was granted. | Qualified. The card is documented. The petition contents and outcome remain unverified. |
| Does the prose preserve the limitation of a derivative index? | The [chapter](../web/content/chapters/aberdeen.mdx) states the year in `georgia-reed-died` directly. The event note identifies the unseen certificate. The [source](../research/archive/sources.json) cites an index. | Review against the [original-record rule](purpose.md). The event is labeled published, but the sentence leaves the limitation implicit. |
| Does the story avoid attributing a group’s actions to a person? | The [Gunskirchen passage](../web/content/chapters/bankson-lephart.mdx) explicitly leaves personal presence unknown. The event has an empty people list. | Pass. Keep historical context independent of personal participation. |
| Can the assistant open the needed collections now? | Earlier searches describe past access. | Unknown. Recheck the specific collection during the next authorized search. |

Keep open research work in [the research queue](../research/next.md). This review does not change the archive or establish new facts.
