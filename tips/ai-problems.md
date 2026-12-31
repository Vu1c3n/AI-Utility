# Common AI problems and fixes
## Prove it works (do this before saying "done")
1. Restate the request as checks that can pass or fail.
2. Run it. Show the output, screenshot or clip. If it was not run, say so.
3. Test cases you did not write the code around; try bad input.
4. Lint, scan for secrets, and check new packages (repos/code-safety.md; Luau: repos/roblox.md).
5. List what changed and why in plain words, and what is still untested.

## Problem -> fix
- "Done" but broken: the routine above. Passing its own tests is not proof.
- Almost right: one change at a time, read the diff.
- Invented package: confirm it exists, who publishes it, and its history before installing.
- Security holes: keep keys out of code and pages; the server decides money, damage and saves.
- Drifts from the plan: keep a short spec file and recheck against it each step.
- You can't follow the code: ask for a file map and a short explanation per change.
- Generic look: pick a style from the subject's real materials; see repos/ui.md design skills; check a screenshot.
- Generic writing: give samples of your own writing and a banned-phrase list; check with vale.
- Mismatched art: fix palette, light direction, scale and reference images before making any asset.
- Forgets rules in long chats: one owner section per rule, a test set, and a short state ledger.
