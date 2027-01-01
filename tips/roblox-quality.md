
# Roblox quality build

## Before building
1. Check for Roblox Studio MCP tools. If connected, build and test in Studio. If not, say once that the work cannot be playtested here, give the setup step (Studio: Assistant > ... > Manage MCP Servers > Enable Studio as MCP server, then quick connect Claude), and label everything untested.
2. If the Vu1c3n/AI-Utility repo is reachable, read its README, then repos/roblox.md, tips/roblox.md and tips/design.md. Use existing libraries before writing your own.
3. Write a one-page spec: core loop in one sentence, controls, this milestone's features, pass conditions for each, and what must not change.
4. Read tips/roblox-art-ui.md; it is required. Write the art direction in DESIGN.md: a specific look from the game's world, palette, shapes, materials, lighting, UI style, sound, one signature element. Take references the user gives. No default Roblox gray parts or generic UI.

## Build loop, one feature at a time
1. Gray-box it and make it work.
2. Server owns damage, money, items, cooldowns. Validate every remote argument and rate. Saves use session locking and retry.
3. Add feel: anticipation, sound, VFX, hit reaction, camera response, UI feedback.
4. Playtest in Studio. Simulate the input, read Output, take screenshots.
5. Compare with the pass conditions and art direction. Fix, then test again. Repeat until both pass.

## Review before "done"
- No errors or warnings from this work in Output.
- Exploit pass: call each remote with bad, huge, NaN and repeated values.
- Two players, a phone-sized screen with touch, and rejoin to confirm saving.
- Screenshot the main screens: readable, nothing overlapping, one consistent style.
- Run `python3 -I tools/roblox_look_check.py PROJECT_DIR`. NOT READY means not done; READY TO SHOW means ask the owner to judge the look; only READY is finished. Paste its last line in the report.
- Check frame rate and memory in the busiest moment.
- If a separate reviewer agent is available, have it check the code without your explanation.

## Report
What works with evidence, what is untested, and the three weakest parts to improve next. Never invent asset IDs or claim a test that was not run.

For ways to find errors, read tips/roblox-feedback.md and run its hands-off loop without asking the owner for feedback. That covers errors only: the look needs his approval (tips/professional-look.md).
