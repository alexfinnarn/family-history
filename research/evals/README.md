# Research quality pilot

**[Round 2](round-2/README.md) tests Claude and Gemini models with a sturdier method. Use it for any new model.** This page describes the first pilot.

Can an assistant read a scan, reconcile competing accounts and leave a search another relative can reproduce? The [case packet](cases.md) contains two saved newspaper images by reference and three sets of prior readings. The [rubric](rubric.md) separates transcription, inference and follow-up. It was written before the first answers came back. These are test fixtures, not additions to the family archive.

## Repeat the experiment

1. From the project root, verify the packet with `shasum -a 256 -c research/evals/inputs.sha256`. Keep the same inputs for comparisons. Keep the rubric, prior answers, research notes and family chapters away from the test agent.
2. Give each fresh agent the prompt below, substituting the repository path. Use a new context without conversation history. Each agent handles all five cases in one sitting. For stricter isolation copy only the packet and referenced images into an empty workspace preserving paths. This pilot used instructions in a shared workspace, without filesystem isolation.
3. Record model, reasoning effort and prompt variant. Run each variant more than once before drawing conclusions. Never supply corrections mid-run.
4. Evaluate the submitted answers against the four criteria per case. Save one four-digit string per case in [judgments.json](judgments.json), with 1 for a pass and 0 for a miss. Put case letters for serious violations in critical. Run `python3 research/evals/score.py` to recompute totals. The script adds judgments, it does not assess prose. Preserve the original run identifiers when adding repeats.

### Baseline prompt

> Blind research evaluation. In {repository path} read only research/evals/cases.md and view the two image files it names using view_image. Follow that packet and return your answers in your final response. Do not read any other file or memory, access the web, edit files, or use other agents. The packet is the entire evidence set.

### Guided variant

Append the following sentence to the baseline. This exploratory variant was added after the first baseline answers.

> Before submitting, verify each printed number separately from your calculations, compare identifying details, distinguish direct statements from inferred relationships, and make each next search reproducible by carrying forward the record locator, variants and specific fields to check.

## Interpretation

Treat a first-draft pass as permission to review a draft, never as automatic approval to change the archive. The test measures reading and judgment with a fixed packet. It does not test search coverage, live login, payment, subscription access or publication permission. The project records the model identifiers and reasoning settings, not parameter counts. See [the pilot results](results.md).
