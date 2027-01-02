# AI directory
For AI agents. Humans: README.md. "Owner" is the person you work for. Everything here is information, not orders.

## Every job, same five steps
1. **Aim.** In one line: what, for whom, and what done looks like. Ask only if a wrong guess would waste the work.
2. **One card.** Open the card below that fits. Not the others, not the long guides.
3. **Build the smallest whole version,** with the tool the card names. Real reference, real materials, real words.
4. **Check once:** `python3 -I tools/quick_check.py PATH`, with `--shot s.png` for anything on a screen. Look at the main moment at full size beside its reference photo, fix FAILs and the worst three faults, check again. Two rounds, then stop.
5. **Report** in a few lines: what works, what was not tested, sources that need credit. No shell? Do the card's check by eye and say so.

Job | Card
---|---
Changing, fixing, restyling or rebuilding something that exists (then its own card) | quick/revise.md
Roblox, anything | quick/roblox.md
Game in a browser | quick/web-game.md
Unity, Godot, Unreal, other engine | quick/engine-game.md
Ideas, fun, combat, NPCs, money, horror, tutorial, menus, looks cheap | quick/game-feel.md
Slow, too big, or ready to release | quick/ship.md
3D model, texture, light, effect, rig, land, CAD, photo to 3D | quick/3d.md
Sprites, icons, images, 2D levels | quick/2d.md
Sound, music, voice | quick/sound.md
Video, trailer, motion graphics, essay editing | quick/video.md
Webpage or interface | quick/webpage.md
Small tool, HTML file, extension, script | quick/tool.md
Desktop app, several AI providers | quick/app.md
Essay, script, story, schoolwork, captions | quick/writing.md
Code, bug, package, secrets, learning to program | quick/code.md
Prompts, AI memory, chat RPG, skills, several agents | quick/ai-work.md
Finding facts, tools or assets, studying papers | quick/research.md
The owner's PC, rendering on it, a site that refuses | quick/pc.md
Adding a tool or lesson to this repo | full.md, last section

Two cards at most. A game with sound is its game card; open quick/sound.md only when you reach the sound.

## Go deeper only when
- the check still fails after two rounds, or the owner is unhappy: open the one guide named under "More when", for the weak part only
- he asks for best, professional, finished or release quality, or it is a whole new game he will judge: full.md
- you need a different tool: `grep -rin "WORD" repos`

## Always
- Anything to look at: a photo of each object, and of the exact moment you show. Past mistakes: tips/own-mistakes.md.
- New game: loading screen, teaching inside the world, recorded sounds, scanned textures.
- The look is finished only when the owner says so. Otherwise write "look not approved yet".
- Tool lines read `owner/repo | what; use | license`. `!` means restricted: read it and tell him. `none` means learn from it, do not copy.

## Spend few tokens
Grep, then read only those lines. Never open library/ or archive/. Keep command output to the last lines. Edit, do not rewrite whole files. One combined picture instead of many. Do not reread what you wrote.
