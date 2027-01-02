# Keep the White
A small finished game made by the **quick path only**: AGENTS.md, quick/web-game.md and quick/sound.md, about 1176 tokens of reading. **Look not approved yet.**

![Waxing, dipping, melting, finished](media/play.jpg)

Open [keep-the-white.html](keep-the-white.html). One file, 2.4 MB, works offline. Copy the small egg: wax what should keep its color, dip, repeat from light to dark, then melt the wax off.

## Revision, 2027-01-02
![Before and after](media/before-after.jpg)

First use of quick/revise.md. Nineteen minutes. Rules, scoring, controls, voice and saved setting are unchanged; compare_versions found one thing gone, the small wax ring, replaced on purpose by the bar in "Heat wax".
- **Wax** was flat brown that looked like holes. Now raised golden lines, filled in rows.
- **Fine white lines** are waxed on before you start (src/lines-on-egg.js), as on real eggs. They replaced the pencil lines.
- **Tool, cup and dye** rebuilt from two photos on Wikimedia Commons: UkieStyluses.jpg and Unfinished_pysanka.jpg. The photos are not included.
- **Glass** is a small shader with the room reflected in it. Motifs are fitted to the egg's shape. Linen is warm and has folds.
- Score screen shows the painted side, labels keep off the text, slow graphics cards draw fewer pixels.

## How the first version's five steps went
1. **Aim:** show the quick path with one small whole game. Done means three eggs that can be won, and lost, by mouse, touch and keys.
2. **Card:** one verb (draw wax), one obstacle (a dip cannot be undone). Three looks named; the picked one comes from real Ukrainian eggs, linen and dye jars.
3. **Smallest whole version:** rules first (src/rules.js), then `node test.mjs` plays six kinds of player. Dipping only, waxing everything and doing only the first color all get no stars.
4. **Check:** quick_check passed. It could not see what real play did: `python3 play.py OUT` uses real mouse input and found rings that could not be finished, an egg that tipped away from the tool, and a melt that took 40 seconds.
5. **Went over:** the card says two rounds. This took more, because step 4 was done without real input at first.

About 29 minutes, including drawing, sound and tests.

## Files
src/rules.js (shapes, wax, scoring, all tuning numbers), lines-on-egg.js (fine lines), scene.js (pictures), main.js (input and order), stitch.js (cross-stitch), lines.js (voice and captions), voices.py (makes the voice).
Build: `npm install && npx vite build`.

## Credits
All CC0 unless said. Surfaces and room light: Poly Haven (rough_linen, white_rough_plaster, wood_table_worn, lythwood_room) through zuujis-cc0. Sounds: ChrisWu132/game-sfx (OpenGameArt, Freesound, Kenney). Voice: Kokoro (Apache-2.0). three.js (MIT). Kurale font (SIL OFL 1.1). Egg designs are new, after patterns in Wikimedia Commons, Category:Ukrainian pysanka.
Not tested: real phone, real graphics card, how the sound and voice sound to a person.
