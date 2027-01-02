# Making an object scene look real
For stills, props and hero objects in Blender or any renderer. Method behind examples/repair-bench, which the owner scored 9.4/10. His first look at the same idea was a plain gong on a block; these steps made the difference.

## Order of work
1. **Find a reference that shows how it works.** Old textbook engravings and patents (etc.usf.edu/clipart, patents.google.com) show the parts of a mechanism more clearly than photos. Use them to study, and check their terms before copying the picture itself.
2. **Measure the reference.** Read positions in pixels, pick one known size, and turn it into a scale (`K = .000386` meters per pixel). Every part then sits where the real one does.
3. **Ask whether it could do its job.** The first bell had no hammer, so it could not ring. Follow the chain from cause to result and build each link.
4. **Choose one interrupted moment.** Someone was doing something and stopped: one wire off, one screw out, the screwdriver beside it. Each prop must belong to that moment, or leave it out.
5. **Preview small** (1120 px, 40 samples), name the faults, fix, repeat. Three rounds were enough here.
6. **Zoom into the full-size picture before delivering.** A wire ending in mid-air was invisible in the preview. Check both ends of every wire, rod and strap, and every contact point.

## Materials
- Start from a scan for color and roughness. Then add, as separate layers:
  - wear on outside edges only, broken up by noise (Bevel node compared with the true normal)
  - dirt in corners and seams (Ambient Occlusion node)
  - fingerprints and fine scratches in the roughness, not the color
  - a few dull patches on metal
- Small or odd shapes without UVs: box projection from object coordinates, and bump instead of a normal map.
- Scan wood often comes out too orange. Lower it before adding varnish.
- Wound wire, threads and knurls are geometry, not texture, when they are near the camera.

## Color and light
- **Metal shows its surroundings.** If brass looks dark or green, change what it reflects: a dim, warm card above it, and a real interior around it with its color turned down. Do not brighten the metal.
- Warm wood, leather and bench melt together. Give the thing under the hero a different brightness (near-black mat), and let one color appear only on the hero (green wire).
- One small warm lamp for shape and shadow, one weaker cool light from behind, little else. If the picture goes flat, lower the fill before raising the lamp.

## Ready-made props
- Look at preview pictures first. Names mislead: `round_spectacles` are sunglasses, and the old oil can has a modern hazard label.
- Print each prop's size after import, and sit it on its lowest point.
- Turn or drop anything from the wrong period, and anything half out of frame that pulls the eye.

## Generated models (Meshy and similar)
Use them for soft, organic things that code does badly: a slumped pouch, gloves, cloth. Build measured and mechanical things in code. One clear object per request, then check scale, period and text on it. Not tried here yet.

## Time
Edge wear and corner dirt are slow to render: a 2560x1600 picture took 2 to 5 minutes on an RTX 3070 Ti. 384 samples looked the same as 768.
