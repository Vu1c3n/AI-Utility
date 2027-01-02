# 3D and visual quality
Tested on our own work and approved by the owner: tips/realistic-objects.md. Most of this page is collected from posts.
## Getting better visuals from AI
Source: [Jackmudr](https://x.com/Jackmudr/status/2137002525484028022), translated from Chinese
The author says two very different results came from the same model, scene and camera moves, because of the prompt and visual review.
- Materials: 4K-8K Poly Haven scans with wear, moss, dirt and rain reflections.
- Environment: volumetric fog, rain, puddle ripples, moving plants.
- Characters: detailed rigged models, cloth simulation, natural walk, foot IK.
- Camera: 35 mm over-the-shoulder with slight lag.
- Render: Cycles, 256 samples, OIDN denoise, AgX color, film-style grade.
- Most valuable step: the AI renders a test frame, inspects a screenshot, lists what looks fake, fixes it and renders again.
- Naming a famous game as the target is not enough on its own.

## 3D workflow advice
- [alucardiox](https://x.com/alucardiox/status/2137962431393538071): for one test, Three.js in the browser beat Blender on detail and used fewer tokens. Suggested start: the Three.js graphics skills, the devtools MCP and the render reviewer. A reply notes Three.js doesn't help if you need models in an engine like Unreal.
- [0xKense1](https://x.com/0xKense1/status/2137904785269436886) (paid partnership with Tripo): started from a Tripo mesh, had Claude add new hands and 125 bones (64 for torn cloth and threads) and build a staff in code.

## Blender with Claude (from [Semichenko's guide](https://x.com/semichenkko/status/2125607927939551327))
- Build measurable objects (props, buildings, vehicles) in code. Get characters and creatures from a generator, then clean and rig them.
- Keep a rules file (units, triangle budget, max fix rounds) and add each correction to it.
- Use flat orthographic reference views, and have the AI write a parts list with measurements before modeling.
- One part per prompt. Judge with numbers, and use a fresh reviewer that did not build it.
- The official Blender MCP runs AI-written code with no guards. Work on copies.
- The official and community add-ons use the same port; run only one. The official one needs Blender 5.1 or newer. Setup and safe use: tools/pc-render/README.md.
- Scene prompts ([example](https://x.com/semichenkko/status/2138433729584640295)) name the materials, props, weather, camera motion, render settings and the faults to remove.

## Measure renders with OpenCV (from [a post in Chinese](https://x.com/Linwzot/status/2138187082090844186))
- Lock camera and light, then compare black silhouettes and a difference heatmap with the reference.
- Check front, 45 degrees, side and back. Hold a few views back for the final check.
- Show the AI one or two combined images per round and cap the rounds.

## Faster AI feedback loop (from Isaac Adams' article)
- Keep the tool program open and rebuild only what changed.
- Answer each change with a few lines of numbers and problems first. Use a picture only to judge looks.
- Write the rules for "correct" next to the model so they are checked every time.
- When the AI makes a mistake, fix the instructions or add a check.

## 10 cues instead of "make it realistic" (from [KyLove's post](https://x.com/Kong_Hank/status/2138347402813923389))
Change one cue at a time with the camera fixed, then compare before and after.
- Wet ground: darken it, pool water in dips, sharp reflections in puddles only. Not uniform gloss.
- Light shafts: sun through a window, thin dust volume, pillars breaking the beam. Not heavy fog.
- Distance: separate ranges, less contrast and more sky color far away; keep foreground crisp.
- Wear: paint chips on touched edges, grime in recesses; leave clean areas. Not even scratches.
- Snow: press footprints heel then toe with a raised rim, alternating; no sliding.
- Water: color by depth, foam at shallow rocks that breaks apart. Not a fixed white outline.
- Night: one focal point, cool ambient, one warm light. Do not lift every shadow.
- Story: an interrupted routine and one out-of-place clue; keep the space around it clear.
- Armor: bevel thick edges, separate paint from bare metal, one broad light strip.
- Wind: roots fixed, a gust moving across the field, heavier stems lagging.
## Before you build (from [keno's article](https://x.com/kenonews/status/2112188239905702347))
- Name the final use first: still, video, game or print. Each needs a different build.
- Rough shapes, preview, correct, then detail. Keep parts separate and named.
- Name the fault ("the handle floats") instead of "make it better".
- Before accepting: turn it around, inspect the parts, test it where it will be used, reopen the saved file, time one frame.

## Effects shots (from [Blaber's 7 prompts](https://x.com/4rblaber/status/2138422465248337926))
The post says Anthropic shared them; the cards themselves say "Independent prompt by @4rblaber".
- Fixed random seed and all settings in one file, so a shot can be repeated.
- Build still start, middle and end states before animating.
- Gray, cheap preview first. Keep camera motion separate from effect motion.
- Check the first, busiest and last frame, and list anything not checked.
