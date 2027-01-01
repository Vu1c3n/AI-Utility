# Making a 3D game run smoothly
From [Leo Lee's 10 cards](https://x.com/leolee_log/status/2138876623994716462) (in Chinese) and [Neko Legends' culling prompt](https://x.com/softpoo/status/2130424523019395552). Treat numbers as rules of thumb and your own measurements as the truth.

1. **Measure first.** Show FPS, frame time, draw calls and triangles. 60 FPS = 16.6 ms per frame. Fix the top three costs, one change per measurement.
2. Triangles: generated models can arrive near 500k. Rough targets: hero 30k, prop 3k, background 500. Keep the outline, cut inside detail, check textures after. One ratio for everything melts faces. Roblox mesh limit: 20k.
3. Clean topology only where it bends: loops at joints, eyes and mouth.
4. Levels of detail: 100 / 50 / 15%, switching near 10 m and 30 m, flat stand-ins past 100 m. Scale to your camera.
5. Bake detail from the high model into normal and shadow maps. Preview lit and check seams.
6. Fewer materials: share them, pack small props into one atlas with 8 px padding. It lowers draw calls only if the engine can batch or instance the meshes.
7. Instance repeated objects; vary scale, rotation and tint.
8. Do not draw what is hidden: off-screen and behind-wall culling, rooms behind doors.
9. Bones: about 75 hero, 40 background character, no fingers on extras.
10. Web size: KTX2 textures, Meshopt geometry, first load under about 5 MB. Tools: glTF-Transform (repos/web-games.md).

Texture size: the cards say 2K minimum for baked maps. That suits a hero close-up, not every prop; on Roblox follow the sizes in tips/roblox-art-ui.md.

## Buildings you can enter without a loading screen
- Split into shell and doors, interior, and outside world.
- Outside with doors shut: hide the interior and its lights. Turn it on as soon as a door starts to open in view.
- Inside with doors shut and no window in view: hide the outside.
- Keep indoor light bounded to the room, so nothing jumps at the doorway. Hidden roofs still cast shadows.
- Prove it: a culling on/off switch must change the numbers and not the picture.

Report before and after: FPS, draw calls, triangles, download size, on a weak device. More: skills/gamedev/disciplines/performance-optimization/SKILL.md.
