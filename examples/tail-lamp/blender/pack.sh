#!/bin/bash
# Shrinks the exported models and light maps for the web. Run after build.py bake.
cd "$(dirname "$0")/.."; mkdir -p src/assets
python3 - <<'P'
import numpy as np, json, os; from PIL import Image; from scipy.ndimage import gaussian_filter as G, median_filter as Md
O='blender/out/'; meta={}
for n in('near','far'):
    for st in('lamp','sky'):
        p=f'{O}lm_{n}_{st}.npy'
        if not os.path.exists(p): continue
        a=np.load(p).astype(np.float32); a=np.nan_to_num(a); lum=a.mean(2)
        # edge-keeping smoothing: average only neighbours of similar brightness (removes path-tracing grain, keeps shadow edges)
        out=np.zeros_like(a); w=np.zeros(lum.shape); g=Md(lum,3)
        for dy in range(-3,4):
            for dx in range(-3,4):
                b=np.roll(a,(dy,dx),(0,1)); q=np.roll(g,(dy,dx),(0,1)); k=np.exp(-((q-g)/(0.12*g+.004))**2-(dx*dx+dy*dy)/9); out+=b*k[...,None]; w+=k
        a=out/w[...,None]; mx=float(np.percentile(a.max(2),99.7)); meta[f'{n}_{st}']=mx
        Image.fromarray((np.clip(a/mx,0,1)**(1/2.2)*255+.5).astype('uint8')).save(f'src/assets/lm_{n}_{st}.webp',quality=90,method=6)
json.dump(meta,open('src/assets/lightmaps.json','w')); print(meta)
# size and quality by how close the player gets to a surface
import glob
size={'labels':2048,'paint':1024,'paint_n':1024,'floor':1024,'floor_n':768,'wood':768,'mahog':768}
for f in glob.glob('src/assets/*.webp'):
    if '/lm_' not in f: os.remove(f)
for f in sorted(glob.glob('blender/tex/*.png')):
    t=f.split('/')[-1][:-4]; im=Image.open(f); s=min(size.get(t,512),im.width)
    if t.endswith('_r'): im=im.convert('L').resize((min(s,512),)*2); q=60
    else: im=im.convert('RGB').resize((s,s),Image.LANCZOS); q=90 if t=='labels' else 72 if t.endswith('_n') else 80
    im.save(f'src/assets/{t}.webp',quality=q,method=6)
P
cp blender/out/layout.json blender/out/materials.json src/assets/; python3 -c "import json; json.dump({'card': json.load(open('blender/tex/labels.json'))['card']}, open('src/assets/labels.json', 'w'))"
npx gltf-transform weld blender/out/raw.glb blender/out/w.glb >/dev/null && npx gltf-transform meshopt blender/out/w.glb src/assets/models.glb --level medium >/dev/null; ls -la src/assets; npx gltf-transform inspect src/assets/models.glb | head -20
