#!/usr/bin/env python3
"""One cheap check for anything an AI makes. Prints only problems, so it costs few tokens.

Usage: python3 -I tools/quick_check.py PATH [--shot out.png] [--writing]
PATH is a file or a project folder. The kind is worked out from the files.
  web page, browser game   opens it at desktop and phone size: errors, blank screen, overflow, tiny text, small buttons
  Roblox project           runs roblox_look_check.py and repeats its first problems
  Python, JavaScript, JSON syntax
  pictures, .glb, sound, video, writing   the usual faults of AI output
--shot saves ONE picture with both sizes side by side. Look at that instead of several screenshots.
Exit code 1 if anything FAILs. It finds common faults; it does not prove the work is good.
Uses Playwright, Pillow, NumPy, Node and FFmpeg when present, and says what it could not check."""
import argparse, ast, json, os, pathlib, re, shutil, struct, subprocess, sys, tempfile

SKIP = {'node_modules', '.git', '__pycache__', 'scans', 'archive', 'venv', '.venv', 'Packages'}
OUT, MISSING, SHOT = [], [], []
CODE = {'.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.py', '.lua', '.luau', '.cs', '.gd', '.html', '.css', '.json', '.env', '.yml', '.yaml', '.toml', '.md', '.txt'}
SECRET = re.compile(r'(sk-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|xox[baprs]-[0-9A-Za-z-]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)')
LEFTOVER = re.compile(r'lorem ipsum|your[_ -]api[_ -]key[_ -]here|rest of (the )?code (here|unchanged)|\.\.\. ?existing code|TODO: implement|placeholder\.(com|png|jpg)|via\.placeholder|example\.com/image', re.I)
TELLS = [(r'#667eea|#764ba2|#6366f1|#8b5cf6', 'purple gradient colors'), (r'#f4f1ea|#d97757', 'cream and terracotta colors'), (r'font-family:\s*["\']?(Inter|Roboto|Poppins)\b', 'default AI font'), (r'(hover:scale-105|translateY\(-[2-8]px\))', 'cards that lift on hover')]
PHRASES = ["delve", "tapestry", "testament to", "in today's fast-paced", "it's important to note", "it is important to note", "game-changer", "unlock the", "seamless", "elevate your", "dive into", "navigate the complexities", "ever-evolving", "a beacon of", "in conclusion", "not just a", "embark on", "leverage"]


def say(level, text): OUT.append((level, text))
def read(p):
    try: return p.read_text(encoding='utf-8', errors='replace')
    except OSError: return ''
def run(cmd, t=60):
    try: return subprocess.run(cmd, capture_output=True, text=True, timeout=t)
    except (OSError, subprocess.TimeoutExpired): return None


def texts(files):
    for p in files:
        if p.suffix.lower() not in CODE and p.name != '.env': continue
        if p.stat().st_size > 30e6: continue
        s = read(p)
        if not s.strip() and p.suffix != '.md' and p.name != '__init__.py': say('WARN', f'{p.name}: empty file')
        if SECRET.search(s): say('FAIL', f'{p.name}: looks like a secret key. Remove it and replace the key')
        m = LEFTOVER.search(s) if p.suffix != '.md' else None
        if m: say('FAIL', f'{p.name}: unfinished text "{m.group(0)[:40]}"')
        if p.suffix == '.py':
            try: ast.parse(s)
            except SyntaxError as e: say('FAIL', f'{p.name}:{e.lineno} {e.msg}')
        elif p.suffix == '.json':
            try: json.loads(s)
            except ValueError as e: say('FAIL' if p.name != 'tsconfig.json' else 'WARN', f'{p.name}: {str(e)[:70]}')
        elif p.suffix in ('.js', '.mjs', '.cjs') and not re.search(r'\.min\.', p.name):
            if not shutil.which('node'): miss('JavaScript syntax (no Node)'); continue
            with tempfile.TemporaryDirectory() as d:  # .mjs, so import and top-level await are accepted
                q = pathlib.Path(d, 'x.cjs' if 'require(' in s and not re.search(r'^\s*(import|export)\b', s, re.M) else 'x.mjs'); q.write_text(s)
                r = run(['node', '--check', str(q)])
            if r and r.returncode:
                e = re.search(r'x\.[cm]js:(\d+)', r.stderr); k = re.search(r'\w*Error: .*', r.stderr)
                say('FAIL', f'{p.name}:{e.group(1) if e else "?"} {k.group(0)[:80] if k else "syntax"}')


def miss(t):
    if t not in MISSING: MISSING.append(t)


def web(p, shot):
    s = read(p); head = s[:400000]
    if 'name="viewport"' not in head and "name='viewport'" not in head: say('FAIL', f'{p.name}: no viewport tag, so phones show it tiny')
    if not re.search(r'<title>\s*\S', head): say('WARN', f'{p.name}: no title')
    ext = sorted(set(re.findall(r'<(?:script|link)[^>]+(?:src|href)=["\']https?://([^/"\']+)', head)))
    if ext: say('WARN', f'{p.name}: needs the internet for {", ".join(ext)[:80]}')
    noalt = len([t for t in re.findall(r'<img\b[^>]*>', head) if 'alt=' not in t])
    if noalt: say('WARN', f'{p.name}: {noalt} images without alt text')
    hits = [n for r, n in TELLS if re.search(r, head, re.I)]
    if len(hits) >= 2: say('WARN', f'{p.name}: generic AI look ({", ".join(hits)}). Pick a look from the subject')
    game = '<canvas' in head or 'requestAnimationFrame' in s
    big = p.stat().st_size + sum(f.stat().st_size for f in p.parent.rglob('*') if f.is_file() and f.suffix in ('.glb', '.mp3', '.webp', '.png', '.ogg')) if game else 0
    if game and big > 1.5e6 and not re.search(r'id=["\'][^"\']*load|class=["\'][^"\']*load|<progress', head, re.I): say('FAIL', f'{p.name}: {big/1e6:.0f} MB game with no loading screen')
    if game and not re.search(r'Audio|howler|zzfx|Tone\.', s): say('WARN', f'{p.name}: game with no sound')
    try: from playwright.sync_api import sync_playwright
    except ImportError: return miss('how the page looks (no Playwright)')
    pics = []
    try:
        with sync_playwright() as pw:
            exe = '/opt/pw-browsers/chromium'; b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': exe} if os.path.isfile(exe) or os.path.islink(exe) else {}))
            for w, h, n in ((1280, 720, 'desktop'), (390, 844, 'phone')):
                pg = b.new_page(viewport={'width': w, 'height': h}); errs = []
                pg.on('pageerror', lambda e: errs.append(str(e).split('\n')[0])); pg.on('requestfailed', lambda r: None if r.url.startswith('http') else errs.append('missing file ' + r.url.split('/')[-1]))
                pg.goto(p.resolve().as_uri(), wait_until='load', timeout=60000)
                last = None
                for _ in range(16):  # until it stops changing, at most 8 s
                    pg.wait_for_timeout(500); now = pg.evaluate('document.body.innerText.length+"/"+document.querySelectorAll("*").length')
                    if now == last and _ > 2: break
                    last = now
                f = pathlib.Path(tempfile.gettempdir(), f'qc_{os.getpid()}_{n}.png'); pg.screenshot(path=str(f), timeout=120000); pics.append(f)
                for e in sorted(set(errs))[:2]: say('FAIL', f'{n}: {e[:110]}')
                d = pg.evaluate('''() => { const V=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!="hidden"&&s.opacity>0.05&&r.bottom>0&&r.top<innerHeight?r:null};
                  const wide=document.documentElement.scrollWidth-innerWidth; let tiny=0,small=0,names=[];
                  for(const e of document.querySelectorAll("body *")){ if(!V(e))continue; if([...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim().length>2)&&parseFloat(getComputedStyle(e).fontSize)<12)tiny++; }
                  for(const e of document.querySelectorAll("button,a[class],input,select,[role=button]")){const r=V(e); if(r&&(r.width<32||r.height<32)&&e.type!="checkbox"&&e.type!="radio"&&getComputedStyle(e).display!="inline"){small++;names.push((e.innerText||e.ariaLabel||e.id||e.tagName).trim().slice(0,14))}}
                  return {wide,tiny,small,names:names.slice(0,3)} }''')
                if d['wide'] > 4: say('FAIL', f'{n}: page is {d["wide"]} px wider than the screen')
                if d['tiny']: say('WARN', f'{n}: {d["tiny"]} pieces of text under 12 px')
                if d['small'] and n == 'phone': say('WARN', f'phone: {d["small"]} buttons under 32 px ({", ".join(d["names"])})')
                pg.close()
            b.close()
    except Exception as e: return miss('how the page looks (' + str(e).split('\n')[0][:70] + ')')
    try:
        from PIL import Image, ImageStat
        im = [Image.open(f).convert('RGB') for f in pics]
        for i, n in zip(im, ('desktop', 'phone')):
            if max(ImageStat.Stat(i).stddev) < 3: say('FAIL', f'{n}: the screen is blank')
        if shot:
            W = Image.new('RGB', (1280 + 20 + 333, 720), 'gray'); W.paste(im[0], (0, 0)); W.paste(im[1].resize((333, 720)), (1300, 0)); W.save(shot); SHOT.append(shot)
    except ImportError: miss('blank screen (no Pillow)')
    for f in pics: f.unlink(missing_ok=True)


def images(files):
    try: from PIL import Image, ImageStat
    except ImportError: return miss('pictures (no Pillow)')
    flat = []
    for p in files:
        try: im = Image.open(p); im.load()
        except Exception: say('FAIL', f'{p.name}: picture does not open'); continue
        if p.stat().st_size > 4e6 and p.suffix in ('.png', '.jpg', '.webp'): say('WARN', f'{p.name}: {p.stat().st_size/1e6:.0f} MB picture')
        tex = re.search(r'tex|paint|wood|metal|stone|floor|wall|ground|brick|cloth|albedo|diff|color', str(p), re.I) and not re.search(r'_(n|nor|normal|nor_gl|r|rough|roughness|m|metal|metalness|ao|mask)$', p.stem, re.I)
        if tex and min(im.size) >= 256 and max(ImageStat.Stat(im.convert('RGB').resize((128, 128))).stddev) < 2.5: flat.append(p.name)
    if flat: say('WARN', f'{len(flat)} textures are flat colors ({", ".join(flat[:3])}). Use scans: repos/materials.md')


def glb(p):
    d = p.read_bytes()
    if d[:4] != b'glTF': return say('FAIL', f'{p.name}: not a GLB')
    n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); body = d[20 + n + 8:]
    A = j.get('accessors', []); tri = 0; flip = []
    packed = 'EXT_meshopt_compression' in j.get('extensionsUsed', []) or 'KHR_draco_mesh_compression' in j.get('extensionsUsed', [])
    try: import numpy as np
    except ImportError: np = None; miss('inside-out parts (no NumPy)')
    def arr(i):
        a = A[i]; v = j['bufferViews'][a['bufferView']]; t = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]; c = {'SCALAR': 1, 'VEC3': 3}[a['type']]
        o = v.get('byteOffset', 0) + a.get('byteOffset', 0); size = np.dtype(t).itemsize * c; st = v.get('byteStride', size)
        return np.frombuffer(body, 'u1', count=st * (a['count'] - 1) + size, offset=o) if st == size else None, t, c, a['count']
    for m in j.get('meshes', []):
        for q in m['primitives']:
            if q.get('mode', 4) != 4: continue
            k = q.get('indices'); tri += A[k if k is not None else q['attributes']['POSITION']]['count'] // 3
            if np is None or packed or k is None: continue
            try:
                (x, t, c, cnt), (y, t2, _, c2) = arr(q['attributes']['POSITION']), arr(k)
                if x is None or y is None: continue
                P = np.frombuffer(x.tobytes(), t).reshape(cnt, c).astype('f8'); I = np.frombuffer(y.tobytes(), t2).reshape(-1, 3)
                _, w = np.unique(np.round(P, 5), axis=0, return_inverse=True); I = np.ravel(w)[I]; _, first = np.unique(w, return_index=True); Q = P[first]
                lab = np.arange(len(Q))  # split into connected pieces, since exports merge many parts
                for _ in range(400):
                    lo = lab[I].min(1); new = lab.copy(); np.minimum.at(new, I.ravel(), np.repeat(lo, 3)); new = new[new]
                    if (new == lab).all(): break
                    lab = new
                piece = lab[I[:, 0]]; e = np.sort(np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]), axis=1); ep = np.tile(piece, 3)
                _, at, u = np.unique(e, axis=0, return_index=True, return_counts=True); holes = set(ep[at[u != 2]].tolist())
                C = Q[piece]; vol = np.bincount(piece, np.einsum('ij,ij->i', Q[I[:, 0]] - C, np.cross(Q[I[:, 1]] - C, Q[I[:, 2]] - C)), len(Q))
                flip += [m.get('name', '?')] * sum(1 for x in np.nonzero(vol < -1e-9)[0].tolist() if x not in holes)
            except (KeyError, ValueError, IndexError): pass
    if packed: miss(f'inside-out parts of {p.name} (compressed)')
    if flip: say('FAIL', f'{p.name}: {len(flip)} closed parts are inside out ({", ".join(flip[:3])})')
    if tri > 150000: say('WARN', f'{p.name}: {tri:,} triangles')
    if len(d) > 15e6: say('WARN', f'{p.name}: {len(d)/1e6:.0f} MB. Shrink with glTF-Transform')
    for im in j.get('images', []):
        if 'uri' in im and not im['uri'].startswith('data:') and not (p.parent / im['uri']).exists(): say('FAIL', f'{p.name}: missing texture {im["uri"]}')


def media(files):
    if not shutil.which('ffprobe') or not shutil.which('ffmpeg'): return miss('sound and video (no FFmpeg)')
    for p in files[:60]:
        r = run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type:format=duration', '-of', 'json', str(p)])
        try: j = json.loads(r.stdout); dur = float(j['format']['duration']); kinds = {s['codec_type'] for s in j['streams']}
        except Exception: say('FAIL', f'{p.name}: does not open'); continue
        if 'audio' in kinds:
            v = run(['ffmpeg', '-hide_banner', '-i', str(p), '-af', 'volumedetect', '-vn', '-f', 'null', '-'], 180); g = re.search(r'max_volume: (-?[\d.]+)', v.stderr if v else '')
            if g and float(g.group(1)) < -45: say('FAIL', f'{p.name}: silent')
            elif g and float(g.group(1)) >= 0 and p.suffix in ('.wav', '.flac'): say('WARN', f'{p.name}: too loud, clips')
        elif 'video' in kinds and dur > 3: say('WARN', f'{p.name}: video has no sound')
        if 'video' in kinds and p.suffix in ('.mp4', '.webm', '.mov'):
            v = run(['ffmpeg', '-hide_banner', '-i', str(p), '-vf', 'blackdetect=d=1.5', '-an', '-f', 'null', '-'], 300); k = sum(float(x) for x in re.findall(r'black_duration:([\d.]+)', v.stderr if v else ''))
            if k > dur * .3: say('WARN', f'{p.name}: black for {k:.0f} of {dur:.0f} s')
    miss('how it sounds: ask the owner to listen')


def writing(p):
    s = re.sub(r'```.*?```', '', read(p), flags=re.S); w = len(s.split())
    if not w: return say('FAIL', f'{p.name}: empty')
    hit = [x for x in PHRASES if x in s.lower()]; dash = s.count('\u2014')
    if hit: say('WARN', f'{p.name}: stock AI phrases ({", ".join(hit[:5])})')
    if dash: say('WARN', f'{p.name}: {dash} em dashes')
    L = [len(x.split()) for x in re.split(r'(?<=[.!?])\s+', s) if x.strip()]
    if sum(n > 35 for n in L) > max(1, len(L) * .08): say('WARN', f'{p.name}: {sum(n > 35 for n in L)} sentences over 35 words')
    if len(L) > 12:
        a = sum(L) / len(L); sd = (sum((n - a) ** 2 for n in L) / len(L)) ** .5
        if sd < 3.5: say('WARN', f'{p.name}: every sentence is about the same length')
    if re.search(r'\[(citation needed|source|name|date|insert)[^\]]*\](?!\()', s, re.I): say('FAIL', f'{p.name}: unfilled [brackets]')


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument('path'); a.add_argument('--shot'); a.add_argument('--writing', action='store_true'); o = a.parse_args()
    root = pathlib.Path(o.path)
    if not root.exists(): print('FAIL no such file:', o.path); return 1
    files = [root] if root.is_file() else sorted(p for p in root.rglob('*') if p.is_file() and not SKIP & set(p.relative_to(root).parts[:-1]))
    by = lambda *e: [p for p in files if p.suffix.lower() in e]
    texts(files); pages = by('.html', '.htm')
    roblox = [p for p in files if p.name.endswith('.project.json') and '"DataModel"' in read(p) or p.suffix in ('.luau', '.rbxl', '.rbxlx')]
    if roblox and root.is_dir():
        r = run([sys.executable, '-I', str(pathlib.Path(__file__).with_name('roblox_look_check.py')), str(root)], 120); L = [x.strip() for x in (r.stdout if r else '').splitlines() if x.strip()]
        bad = [re.sub(r'\s+', ' ', x.replace('FAIL', '', 1)).strip() for x in L if x.startswith('FAIL')]
        for x in [x for x in bad if not re.match(r'E\d', x)][:8]: say('FAIL', x[:130])
        late = sum(1 for x in bad if re.match(r'E\d', x))
        if late: say('WARN', f'{late} steps left before the look can be called finished (DESIGN.md, screenshots, owner approval)')
        if L: say('INFO', L[-1][:120])
        miss('the game running in Studio')
    if pages:
        pack = root.is_dir() and any(p.name == 'package.json' for p in files)  # source pages only work after a build
        ok = [p for p in pages if not (pack and re.search(r'<script[^>]+src=["\'](?!https?:)[^"\']+\.(m?js|tsx?|jsx)["\']', read(p)[:200000]) and not re.search(r'dist|build|out', '/'.join(p.relative_to(root).parts[:-1])))]
        if not ok: miss('the page itself: build it first, then check the built file')
        else: web(min(ok, key=lambda p: (p.name != 'index.html', len(p.parts))), o.shot)
        if len(ok) > 1: miss(f'{len(ok) - 1} other pages')
    images([p for p in by('.png', '.jpg', '.jpeg', '.webp') if p.stat().st_size][:200])
    for p in by('.glb')[:20]: glb(p)
    m = by('.mp3', '.wav', '.ogg', '.flac', '.m4a', '.mp4', '.webm', '.mov')
    if m: media(m)
    if o.writing or (root.is_file() and root.suffix in ('.md', '.txt')):
        for p in by('.md', '.txt'): writing(p)
    OUT.sort(key=lambda x: ('FAIL', 'WARN', 'INFO').index(x[0])); seen = list(dict.fromkeys(OUT)); bad = sum(k == 'FAIL' for k, _ in seen)
    for k, t in seen[:12]: print(k, t)
    if len(seen) > 12: print(f'and {len(seen) - 12} more')
    if MISSING: print('NOT CHECKED', '; '.join(MISSING[:5]))
    if SHOT: print('LOOK AT', SHOT[0])
    print(f'{len(files)} files, {bad} to fix, {sum(k == "WARN" for k, _ in seen)} to consider' if seen else f'{len(files)} files, no common faults found')
    return 1 if bad else 0


if __name__ == '__main__': sys.exit(main())
