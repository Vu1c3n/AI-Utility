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
src/tutor.js | The handover: the tutorial, taught by Walter
src/lines.js | Everything said. Makes both voices and captions
src/audio.js, words.js | Places the recordings in the room; ending texts
sounds/ | Recordings, and the scripts that cut them and make the voices
blender/ | Models and light from code, surfaces from scans (fetch_scans.sh gets them)
test/ | Rules, simulated players, real-input playthroughs, screenshots, trailer
