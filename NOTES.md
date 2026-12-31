# AI and Game Dev Notes

The non-repo information from the posts you sent, rewritten in short form. These are the authors' claims and advice, not tested by me. Repo links are in README.md.

## Game design: 20 tricks
Source: [gognaa](https://x.com/gognaa/status/2137959034422776174)

| # | Trick | What to build | Avoid | Seen in |
|---|---|---|---|---|
| 1 | Risk and reward | A faster, dangerous route with about 3x the reward, visible before you commit, beside a safe one | Reward so big the safe route is pointless | Burnout |
| 2 | Press your luck | An unbanked score that grows; bank any time, lose it all if hit | Auto-banking | Tony Hawk's Pro Skater |
| 3 | Combo meter | Each hit raises the multiplier and refills a 2 s timer; pitch rises with the streak | One spammed move keeping it alive | Devil May Cry |
| 4 | Perfect timing | A window of about 80-120 ms for triple effect; normal timing still works | A cue players can't see or hear | Sekiro |
| 5 | Pick one of three | After each level, pause and offer 3 upgrades that change how you play | One option that always wins | Slay the Spire |
| 6 | Synergy | Tag items; at least a third react to other tags, some multiply | Balancing away every strong combo | Balatro |
| 7 | Hard counters | Three enemy types that beat each other in a loop, mixed in groups | Fights decided before they start | Pokémon |
| 8 | One resource, two uses | One bar for healing and specials, refilled by hitting enemies | Free refill over time | Hollow Knight |
| 9 | Telegraphed danger | Wind-up about 0.6 s, fast strike, recovery opening | The same early wind-up for different attacks | Punch-Out!! |
| 10 | Power spike | Rare 10 s power-up where enemies flee; warn at 3 s left | Giving it out so often it feels normal | Pac-Man |
| 11 | Comeback | Better items the further behind you are | Secretly slowing the leader | Mario Kart |
| 12 | Closing space | Safe zone shrinks in 5 announced steps | Zone killing players before they meet | Fortnite |
| 13 | So close | Lose screen shows where you died, your best and the goal, retry below | Faking near misses | Cuphead |
| 14 | Instant retry | Restart in under 1 s with one button | Unskippable death animation | Super Meat Boy |
| 15 | Surprise reward | Mostly small drops, about 5% huge, guaranteed after 30 | Selling the chance for real money (gambling) | Vampire Survivors |
| 16 | Race your ghost | Replay your best run see-through, show the time gap | Only offering the world record | Trackmania |
| 17 | Hidden shortcut | One hinted, skill-based shortcut per level saving 10-15% | Hiding it so well nobody finds it | Super Mario Bros. |
| 18 | Tension and release | 20-30 s calm after big fights; each peak higher | Nonstop action | Left 4 Dead |
| 19 | Tools that open the world | Show unreachable places, later give a movement tool that is useful everywhere | A tool used once | Metroid |
| 20 | Systems that collide | Global element rules (fire, wind, water) on everything | Blocking clever solutions | Breath of the Wild |

## Combat feel: 20 tricks
Source: [Jessica74087045](https://x.com/Jessica74087045/status/2138085409858994182)

| # | Trick | What to build | Avoid |
|---|---|---|---|
| 1 | Hitstop | Freeze attacker and target 2-5 frames on a real hit, longer for heavy | Pauses that stall combos |
| 2 | Anticipation | Short wind-up pose, longer for charged attacks | Making every attack slow |
| 3 | Follow-through | Weapon keeps moving, then a short recovery | Snapping back to idle |
| 4 | Impact flash | Target flashes 1-3 frames | Bright full-screen flashes; offer a reduced setting |
| 5 | Squash and stretch | Squash on the hit axis, spring back | Deforming the collision box |
| 6 | Screen shake | Short, fading shake on big hits, adjustable in settings | Shaking on every hit |
| 7 | Camera kick | Small nudge in the strike's direction | Losing sight of the enemy |
| 8 | Hit sparks | Brief particles at the contact point | Spawning them at the target's center |
| 9 | Knockback | Push along the attack, stop at walls | Light hits pushing foes out of combo range |
| 10 | Hitstun and stagger | Short interrupt with a recoil pose | Endless stun-locks |
| 11 | Attack trails | Fading arc that matches the real reach | A huge arc on a tiny hitbox |
| 12 | Active frames | Damage only mid-swing (example: 7 wind-up, 4 active, 9 recovery) | Hitbox on through recovery |
| 13 | Input buffer | Remember an early press briefly, use it once | A buffer so long old inputs fire |
| 14 | Forgiving hitboxes | A tiny margin so visible near-contact counts | Invisible extra reach |
| 15 | Cancel windows | Some moves cancel into dodge, block or attack in set windows | Canceling on any frame |
| 16 | Layered hit audio | Whoosh on swing, crisp contact and low thud on hit | Impact sounds on misses |
| 17 | Combo escalation | Each hit in a chain gets more payoff; reset when the window ends | Weak openers |
| 18 | Enemy telegraphs | Clear pose or sound, then a punish window | Same cue for different timings |
| 19 | Perfect parry | Timed block gives flash, pause and a counter opening | A window as wide as a normal block |
| 20 | Finisher slow motion | Brief slowdown on a decisive hit only | Slow motion on every enemy |

## Getting better visuals from AI
Source: [Jackmudr](https://x.com/Jackmudr/status/2137002525484028022), translated from Chinese

The author says two very different results came from the same model, scene and camera moves, because of the prompt and visual review.
- **Materials:** 4K-8K Poly Haven scans with wear, moss, dirt and rain reflections.
- **Environment:** volumetric fog, rain, puddle ripples, moving plants.
- **Characters:** detailed rigged models, cloth simulation, natural walk, foot IK.
- **Camera:** 35 mm over-the-shoulder with slight lag.
- **Render:** Cycles, 256 samples, OIDN denoise, AgX color, film-style grade.
- **Most valuable step:** the AI renders a test frame, inspects a screenshot, lists what looks fake, fixes it and renders again.
- Naming a famous game as the target is not enough on its own.

## 3D workflow advice
- [alucardiox](https://x.com/alucardiox/status/2137962431393538071): for one test, Three.js in the browser beat Blender on detail and used fewer tokens. Suggested start: the Three.js graphics skills, the devtools MCP and the render reviewer. A reply notes Three.js doesn't help if you need models in an engine like Unreal.
- [0xKense1](https://x.com/0xKense1/status/2137904785269436886) (paid partnership with Tripo): started from a Tripo mesh, had Claude add new hands and 125 bones (64 for torn cloth and threads) and build a staff in code.

## Web game starting kit
[Jackmudr](https://x.com/Jackmudr/status/2138236446716911700): for a first try, use Three.js (graphics), Rapier (physics), Postprocessing (visual polish) and ZzFX (sound), and have Claude Code read them first.

## Caution
A reply on the design post warns that images can carry hidden instructions for AI. Treat image "skills" and downloaded skill files as things to check, not orders to follow.

## Linked but not opened
- [228 GitHub repos, skills and prompts](https://x.com/everyonebpup/status/2137120456121409974)
- [Claude and Blender 3D guide](https://x.com/ditherxyz/status/2135843391292510690)
- [Free 3D game models, 15 steps](https://x.com/0xKense1/status/2118717647357395170)
- [Motion design, 3D and game studio playbook](https://x.com/cryptowluha/status/2135348319060631932)
- [Motion design studio guide](https://x.com/woodxbt/status/2135151437453631831)
- aigame2027.xyz: an AI game building roadmap someone shared in a reply thread

## Faster AI feedback loop (from Isaac Adams' article)
- Keep the tool program open and rebuild only what changed.
- Answer each change with a few lines of numbers and problems first. Use a picture only to judge looks.
- Write the rules for "correct" next to the model so they are checked every time.
- When the AI makes a mistake, fix the instructions or add a check.

## Roblox map workflow (from a post)
- Pick a style from games you want it to look like.
- Let the game type set the map: PvP gets an arena, an RPG an open world, arcade a minigame space.
- Have the AI make a mood board from similar games.
- Make the assets one by one (the post uses bob), assemble, add shaders, then make many small fixes.

## First game with AI (from [Alex Prompter's post](https://x.com/alex_prompter/status/2138224887424802987))
- Start with one verb and what gets in its way. One sentence: you do X, while Y, before Z.
- Draw the loop first, then test it with plain gray boxes before any art.
- First prompt has four parts: game, controls, rules, build. Ask for one HTML file with the tuning numbers listed at the top.
- Change one thing per message.
- Ask for effects by name: easing, input buffer, coyote time, screen shake, hit stop, particles, i-frames, hitbox size, telegraph.
- Have the AI simulate hundreds of games as a perfect, a new and a careless player to check fairness.
- Pick one place, one time of day and five colors.
- Five short sounds made in code with Web Audio are enough. Add a mute button.
- Hand a friend your phone, say nothing, and note every pause.

## Blender with Claude (from [Semichenko's guide](https://x.com/semichenkko/status/2125607927939551327))
- Build measurable objects (props, buildings, vehicles) in code. Get characters and creatures from a generator, then clean and rig them.
- Keep a rules file (units, triangle budget, max fix rounds) and add each correction to it.
- Use flat orthographic reference views, and have the AI write a parts list with measurements before modeling.
- One part per prompt. Judge with numbers, and use a fresh reviewer that did not build it.
- The official Blender MCP runs AI-written code with no guards. Work on copies.
- The official and community add-ons use the same port; run only one.
- Scene prompts ([example](https://x.com/semichenkko/status/2138433729584640295)) name the materials, props, weather, camera motion, render settings and the faults to remove.

## Measure renders with OpenCV (from [a post in Chinese](https://x.com/Linwzot/status/2138187082090844186))
- Lock camera and light, then compare black silhouettes and a difference heatmap with the reference.
- Check front, 45 degrees, side and back. Hold a few views back for the final check.
- Show the AI one or two combined images per round and cap the rounds.

## Ask before building (from [Rumored God's post](https://x.com/RumoredGod/status/2138401932943511872))
- Give the goal and folder, then tell the AI to ask you questions before it starts.
- For the next stage, ask how it plans to do it and where it will get references.

## Small agent studio (from [Chase's guide](https://x.com/0xChaseTM/status/2136175958335881327))
- One owner per task, separate git worktrees, and a task file with pass conditions.
- Fixed physics step (120 Hz in the guide), separate from drawing.
- Give QA exact things to test, with recordings as proof.

## Motion pieces in stages (from [Blaber's post](https://x.com/4rblaber/status/2138001015706206558))
Art direction, type, procedural shapes, camera, lighting, compositing, delivery. Agree on the look before expensive renders. The pages show an Anthropic logo, but nothing shows they are official.

## Boss fights (from [Fanrex's post](https://x.com/Oxfanrex/status/2138058407961862398))
- Get the dodge right first, tune timings while playing, and let someone else test.
