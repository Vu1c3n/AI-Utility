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
for t,q,s in(('paint',80,512),('paint_n',80,512),('wood',82,512),('wood_n',80,512),('lino',80,512),('steel',80,512),('ballast',75,512),('grass',75,512),('labels',90,2048)): Image.open(f'blender/tex/{t}.png').resize((s,s)).save(f'src/assets/{t}.webp',quality=q,method=6)
P
cp blender/out/layout.json blender/out/materials.json src/assets/; python3 -c "import json; json.dump({'card': json.load(open('blender/tex/labels.json'))['card']}, open('src/assets/labels.json', 'w'))"
npx gltf-transform weld blender/out/raw.glb blender/out/w.glb >/dev/null && npx gltf-transform meshopt blender/out/w.glb src/assets/models.glb --level medium >/dev/null; ls -la src/assets; npx gltf-transform inspect src/assets/models.glb | head -20
