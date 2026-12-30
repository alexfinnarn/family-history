# Archive review, December 27, 2026

This is what the starter kit’s report and a read-through of five decisions found that day. [How to work on it](../../docs/workflow.md#commands) has the command to run the report again. The [pilot](README.md) and [round 2](round-2/README.md) test AI models instead.

## What the report counted

The archive contained 211 events. All 164 record or published events had a citation, URL or file. Of these, 72 referenced a source with a local file. All eight inferences included a note and all 19 open leads had a verification step. The automated run found zero structural failures and two items for review. A source can contain multiple files and a file can support only part of a claim. These counts measure traceability.

## Decisions to check again

Use the linked files to review the evidence trail after changes. These judgments concern the project's wording and classification. The original scans were not independently reread during this evaluation.

| Test | Observation | Judgment |
|---|---|---|
| Does a plausible name match stay open when access stops at an index? | In [leads](../archive/leads.json), `lead-jeannie-kelman-birth` records the access barrier and comparison needed. In [events](../archive/events.json), `jeannie-born` independently cites a published obituary. | Pass. The candidate registration has not been promoted. |
| Can the reader distinguish an index card from the underlying document? | The [log](../log.md) records reading the court card for `jeannie-citizenship-1951`. The event note distinguishes the unseen petition. The [chapter](../../web/content/chapters/aberdeen.mdx) describes petitioning, without claiming citizenship was granted. | Qualified. The card is documented. The petition contents and outcome remain unverified. |
| Does the prose preserve the limitation of a derivative index? | The [chapter](../../web/content/chapters/aberdeen.mdx) states the year in `georgia-reed-died` directly. The event note identifies the unseen certificate. The [source](../archive/sources.json) cites an index. | Review against the [original-record rule](../../docs/purpose.md). The event is labeled published, but the sentence leaves the limitation implicit. |
| Does the story avoid attributing a group’s actions to a person? | The [Gunskirchen passage](../../web/content/chapters/bankson-lephart.mdx) explicitly leaves personal presence unknown. The event has an empty people list. | Pass. Keep historical context independent of personal participation. |
| Can the assistant open the needed collections now? | Earlier searches describe past access. | Unknown. Recheck the specific collection during the next authorized search. |

Keep open research work in [the research queue](../next.md). This review does not change the archive or establish new facts.
