# Video, trailer, motion graphics, video essay editing
**Use:** FFmpeg for cutting and joining. Made in code: motion-canvas/motion-canvas (MIT) or ManimCommunity/manim (MIT). Captions: SYSTRAN/faster-whisper (MIT). Silence cuts: WyattBlue/auto-editor (Unlicense).
**Do**
1. Write what each shot must tell, one line each, before making any.
2. First 3 seconds: the most interesting true thing. No logo first.
3. One idea per shot. Cut on movement. Text stays long enough to read twice.
4. Build start, middle and end stills first. Animate after they look right.
5. Draft at low size and frame rate. Full quality once.
6. Film a game only from the real game.
**Check:** one contact sheet (`ffmpeg -i v.mp4 -vf "fps=1/2,scale=320:-1,tile=5x4" -frames:v 1 s.png`) and quick_check for black or silence.
**More when:** story is weak -> tips/storytelling.md. Another tool -> repos/video.md, repos/essays.md.
