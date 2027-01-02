# Common AI problems and fixes
## Prove it works (do this before saying "done")
1. Restate the request as checks that can pass or fail.
2. Run it. Show the output, screenshot or clip. If it was not run, say so.
3. Test cases you did not write the code around; try bad input.
4. Lint, scan for secrets, and check new packages (repos/code-safety.md; Luau: repos/roblox.md).
5. List what changed and why in plain words, and what is still untested.

## Problem -> fix
- Own tests pass, game still broken: tests by the builder follow the builder's path. Give a fresh agent only the finished thing and ask it to play as a newcomer, then badly on purpose. Add one test per fault.
- One lazy strategy wins: simulate "always do X" for every X the player can do.
- A message is false in some state: list every state that can trigger it, including too early, too late and twice.
- Auto-fix broke it: linters can remove imports or change code that only looks unused. Rerun everything after.
- Silent failure, old files reused: check the end of the log and the file dates, not only that a file exists.
- Finished but missing a whole part: a list of what was built never shows what was not. Go through tips/game-must-haves.md, and play from a cold start.
- Saying "made in code" as if it were a strength: sounds, textures and signs invented in code are placeholders. Replace them from the shelves or say they are placeholders.
- Following a tip past its purpose: a tip from a quick-start post is for quick starts. The owner's notes win.
- One of our own tips caused the fault: correct the tip, not only the work, or the next agent repeats it.
- A symptom fixed twice: after the second try stop adjusting and look for the cause. More light did not fix a part that was inside out.
- A test fails: find out whether the game or the test is wrong before changing either. Sometimes both are.
- Actions done early are ignored: if the player does the right thing while someone is still talking, remember it.
- Waiting on an event the system sends later (a dialog closing): do the work on the click itself.
- Sounds or models that require credit: the credit must be inside the thing you hand over, not only in the repo.
- Extra work nobody asked for: the trailer took 8 minutes. Offer it instead.
- Judged only by numbers: if you cannot hear, play or touch it, say so and ask for that check.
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
