# Browser game
**Use:** 2D: KilledByAPixel/LittleJS (MIT). 3D: mrdoob/three.js (MIT), physics dimforge/rapier (Apache). One file: richardtallent/vite-plugin-singlefile (MIT). Do not write your own engine.
**Do**
1. One verb and what gets in its way. Playable in gray boxes before art.
2. Put all tuning numbers in one block at the top.
3. Keep rules apart from drawing, so a script can play 100 rounds: careful, slow, and only ever doing one thing. None of the lazy ones may win.
4. Loading screen if it is over 1.5 MB. Recorded sounds (quick/sound.md). Mute button.
5. Teach by doing, with the real controls. Mouse, touch and keys all work.
6. Look from the subject's own materials, one light with a reason.
**Check:** quick_check with --shot, then win one round with real mouse events (example: examples/keep-the-white/play.py). Calling the rules directly hides controls that do not work.
**More when:** it feels flat -> quick/game-feel.md. Scene looks plain -> tips/scene-tricks.md. Models or surfaces -> quick/3d.md. Full game -> tips/game-must-haves.md, tips/professional-look.md.
