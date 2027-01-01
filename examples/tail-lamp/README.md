# Tail Lamp
A five-minute browser game built with this repo, kept as a worked example. **Look not approved yet.**

![A signal box at night](media/play.jpg)

- **Play:** download [tail-lamp.html](tail-lamp.html) and open it in a browser. It is one file and works offline.
- **Watch:** [trailer.mp4](media/trailer.mp4)
- **How it was made, for agents:** [PROCESS.md](PROCESS.md)
- **The look and why:** [DESIGN.md](DESIGN.md)
- **Credits and licenses:** [CREDITS.md](CREDITS.md)

## Files
Path | What
---|---
src/rules.js, tuning.js | The railway: signals, locks, bells, endings. No graphics
src/advice.js | What a good signaller does next. Feeds hints and tests
src/main.js | Input, lever feel, messages, camera, each frame
src/scene.js | Drawing: light, fog, trains, signals
src/audio.js, words.js | Sound, and everything said
blender/ | Models, textures and light, made from code
test/ | Rules, simulated players, real-input playthroughs, screenshots, trailer
