"""Turns the .exr light maps that came back from the PC into the .npy files pack.sh uses. Run: BLENDER_PYTHON blender/from_pc.py FOLDER [OUT]"""

import glob
import os
import sys

import bpy
import numpy as np

src = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")
for p in sorted(glob.glob(src + "/lm_*.exr")):
    im = bpy.data.images.load(p)
    im.colorspace_settings.name = "Non-Color"
    w, h = im.size
    a = np.empty(w * h * im.channels, dtype=np.float32)
    im.pixels.foreach_get(a)
    a = a.reshape(h, w, -1)[::-1, :, :3]
    if not np.isfinite(a).all() or a.max() <= 0:
        sys.exit(f"{p} is empty or broken")
    n = os.path.basename(p)[:-4]
    np.save(f"{out}/{n}.npy", a.astype(np.float16))
    print(n, w, h, "mean", round(float(a.mean()), 4))
