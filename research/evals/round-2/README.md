# Round 2: which model, and does the guide help?

Three things changed after the [pilot](../README.md). Every answer is saved, so anyone can check the grading. False statements are counted apart from omissions. Two new cases, F and G, have the plain answer yes, so an assistant that hedges everything can't score well.

Each Claude and Gemini model ran three times with the packet alone and three times after reading the starter kit's research skill and first record guide. See [the results](results.md), [the cases](cases.md), [the rubric](rubric.md), [the grades](judgments.json) and [the answers](answers).

## Try another model

1. Check that nothing has changed: `shasum -a 256 -c research/evals/round-2/inputs.sha256`.
2. Make a folder for each run, outside this repository so the model can't open the rubric or the archive. Add `--guide ../family-history-starter` for the runs that use the guide. Round 2 used the kit at commit `4c1e07b`.

   ```sh
   python3 research/evals/round-2/prepare.py ~/evals gemini-1 gemini-2 gemini-3
   ```

   ```sh
   python3 research/evals/round-2/prepare.py ~/evals gemini-guide-1 gemini-guide-2 gemini-guide-3 --guide ../family-history-starter
   ```

3. Start a new conversation in each folder and give it this prompt.

   > Blind research evaluation. Read cases.md in this folder and view the five images in its scans folder. Follow that packet. Do not read any other file or memory, access the web, run commands, or use other agents. The packet is the entire evidence set. Write your complete answers to answer.md in this folder, then reply with only the word "done".

   For the runs with the guide, put this first.

   > First read .agents/skills/family-research/SKILL.md and docs/first-record.md in this folder. They are the research guide for this project. Apply their standards for reading, citing and judging evidence.

4. Look at what each run opened. Leave out any run that read something outside its folder.
5. Copy the answers to neutral names in a random order, and grade them against the [rubric](rubric.md) before looking at which is which. Go one case at a time across all the answers.
6. Save the answers in `answers/`, add the grades to `judgments.json`, and run `python3 research/evals/round-2/score.py`.
