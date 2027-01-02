# Repair bench
A still picture made in Blender: an antique electric bell on a clock repairer's bench, mid-repair. **Look approved by the owner: 9.4/10 (2027-01-01).**

![The finished picture](repair-bench.jpg)

Lessons in general form: tips/realistic-objects.md. Copy the method, not the look.

## How it was made
Step | What | Repo files used
---|---|---
Idea | Three candidates: signal box desk, hotel reception, clock repairer's bench. The bench won, being new to the look log and a reason for every object | tips/design.md, tips/professional-look.md
Reference | 1895 engraving of an electric bell, measured in pixels (Avery, School Physics, page 556, on ClipArt ETC) | tips/searching.md
Scans | Wood, leather, brass roughness, fingerprints, screwdriver, oil can, watch, room light | repos/materials.md, first section
Build | `build.py`: materials, shapes, bell. `stage.py`: props, light, camera, render | tips/3d-visuals.md
Render | Previews in the cloud, final picture on the owner's PC | tools/pc-render/README.md

## What each round fixed
1. First preview: modern label on the oil can, sunglasses, gong reflecting dark green, orange wood, watch out of view.
2. Second: browns melted together, light went flat. Near-black mat, less fill, stronger lamp.
3. Full size: one wire ended in mid-air.

## Worth reusing from build.py
`edge` (worn corners), `hollow` (dirt in seams), `metal` (five metals from one recipe), `lathe` with knurling, `pigtail` (coiled wire along any path), `screw` (slotted, with thread), and `done` (turns inside-out shapes round).

## Run
```
./fetch.sh                       # scans, about 160 MB
BLENDER_PYTHON build.py preview   # out/preview.png, about 90 s on 2 processors
BLENDER_PYTHON build.py final     # out/repair-bench.blend with everything packed; render it in Blender
```
Checked from an empty copy. Made with Blender 5.3.1.

## Credits
Scans and props: Poly Haven and ambientCG, CC0. The engraving was used for study and is not included.
