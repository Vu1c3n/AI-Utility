# Why AI games look cheap: 12 fixes
From [Leo Lee's post](https://x.com/leolee_log/status/2138579163963633759), shortened.
1. One style: a one-page bible (palette, line weight, corners, light direction); audit every screen against it.
2. No default purple-blue gradient, neon glow or glass panels. Two flat colors from the game's world plus one accent.
3. Buttons with weight: shrink to 0.94 on press, shadow collapses, sound within 80 ms, small spring back.
4. Sound early: tap, collect, hit, win, lose. Vary pitch about 5% on repeats; duck music under effects.
5. Two fonts at most: display for titles, readable for numbers; test on a real device.
6. Empty space: one focal point per screen; remove decoration that says nothing.
7. One hero color, about 60/30/10; check the screen in grayscale.
8. Contact shadows under characters and objects, one light direction.
9. Animate rewards: fly to the counter, count up (about 0.4 s), pop with rising pitch.
10. First 3 seconds: one verb, a ghost-hand hint, no text wall, no way to fail.
11. Cut features that do not feed the one-sentence core loop.
12. Watch strangers play without helping; fix the biggest confusion, then retest.

Item 10 and 12 need no code. An agent can check 1-9 from screenshots and playback.
Also required for every game: tips/game-must-haves.md.
