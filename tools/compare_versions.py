#!/usr/bin/env python3
"""What did a revision lose? Compares an old and a new version of a file or folder.

python3 -I tools/compare_versions.py OLD NEW [--shot both.png] [--removed WORD ...]

Lists controls, ids, keys, saved-data names, links, functions and files that were in OLD and are not in NEW.
--removed: things you meant to take out; they are left off the list. --shot: both pages side by side (HTML only).
It reads text, so a renamed thing shows as lost. Every line needs an answer: meant, renamed, or a mistake.
Exit 1 when something is missing."""
import argparse, html, pathlib, re, sys

CODE = {'.html', '.htm', '.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.py', '.lua', '.luau', '.gd', '.cs', '.css', '.json'}
SKIP = {'node_modules', '.git', 'dist', 'build', '__pycache__', '.venv', 'Library', 'Temp'}
BIG = 3_000_000


def files(p):
    if p.is_file(): return [p]
    return sorted(f for f in p.rglob('*') if f.is_file() and not SKIP & set(f.relative_to(p).parts[:-1]))


def clean(s): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()


def strip_data(s):
    # inlined pictures, fonts and libraries are not features
    s = re.sub(r'data:[\w/+.-]+;base64,[A-Za-z0-9+/=]+', 'DATA', s)
    return '\n'.join(l for l in s.split('\n') if len(l) < 20000)


def inventory(p):
    inv = {k: set() for k in ('button or label', 'id', 'key', 'saved data', 'link', 'function', 'file')}
    for f in files(p):
        if p.is_dir(): inv['file'].add(str(f.relative_to(p)))
        if f.suffix.lower() not in CODE or f.stat().st_size > BIG * 20: continue
        s = strip_data(f.read_text(errors='replace'))
        if len(s) > BIG: continue
        web = f.suffix.lower() in ('.html', '.htm')
        if web:
            for m in re.finditer(r'<(button|label|option|summary|a)\b([^>]*)>(.*?)</\1>', s, re.S | re.I):
                t = clean(m[3]) or ''.join(re.findall(r'(?:aria-label|title)="([^"]+)"', m[2])[:1])
                if t and len(t) < 60 and '${' not in t: inv['button or label'].add(t)
            for m in re.findall(r'(?:placeholder|aria-label)="([^"$]{2,60})"', s): inv['button or label'].add(html.unescape(m))
        if web: inv['id'] |= set(re.findall(r'\bid="([\w-]+)"', s))
        if f.suffix.lower() != '.css':
            inv['key'] |= {k for k in re.findall(r"""(?:\bkey|\bcode|\bk)\s*={2,3}\s*['"]([^'"]{1,14})['"]""", s)} | set(re.findall(r'KeyCode\.(\w+)', s))
            inv['saved data'] |= set(re.findall(r"""(?:local|session)Storage\.(?:get|set|remove)Item\(\s*['"`]([^'"`$]+)""", s))
            inv['saved data'] |= {k for k in re.findall(r'(?:local|session)Storage\.(\w+)', s) if k not in ('getItem', 'setItem', 'removeItem', 'clear', 'length', 'key')}
            inv['saved data'] |= set(re.findall(r"""(?:indexedDB\.open|createObjectStore|GetDataStore|GetOrderedDataStore)\(\s*['"]([^'"]+)""", s))
            inv['link'] |= {u.rstrip('/.,') for u in re.findall(r"""https?://[\w.-]+\.[a-z]{2,}(?:/[\w./-]*)?""", s) if 'w3.org' not in u}
            if max(map(len, s.split('\n')), default=0) < 2000:  # skip squeezed code: its names mean nothing
                inv['function'] |= {a or b or c for a, b, c in re.findall(r'(?:function\s+(\w{3,})|\bdef\s+(\w{3,})|\b(?:const|let)\s+(\w{3,})\s*=\s*(?:async\s*)?(?:\([^)]*\)|\w+)\s*=>)', s)}
    return inv


def shot(old, new, out):
    from playwright.sync_api import sync_playwright
    from PIL import Image
    import tempfile
    pics = []
    with sync_playwright() as p, tempfile.TemporaryDirectory() as d:
        exe = pathlib.Path('/opt/pw-browsers/chromium'); b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': str(exe)} if exe.exists() else {}))
        for i, f in enumerate((old, new)):
            f = f / 'index.html' if f.is_dir() else f; errs = []; g = b.new_page(viewport={'width': 1280, 'height': 720}); g.on('pageerror', lambda e: errs.append(str(e)[:160]))
            g.goto(f.resolve().as_uri()); g.wait_for_timeout(2500); n = f'{d}/{i}.png'; g.screenshot(path=n, timeout=120000); pics.append(Image.open(n).convert('RGB').copy())
            for e in errs[:2]: print(f'{"NEW" if i else "OLD"} page error: {e}')
        b.close()
    im = Image.new('RGB', (2570, 720), 'red'); im.paste(pics[0], (0, 0)); im.paste(pics[1], (1290, 0)); im.save(out); print('LOOK AT', out, '(old left, new right)')


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('old', type=pathlib.Path); a.add_argument('new', type=pathlib.Path); a.add_argument('--shot'); a.add_argument('--removed', nargs='*', default=[])
    o = a.parse_args()
    for p in (o.old, o.new):
        if not p.exists(): sys.exit(f'Not found: {p}')
    A, B = inventory(o.old), inventory(o.new); meant = [w.lower() for w in o.removed]; lost = 0
    everything = '\n'.join(x.lower() for v in B.values() for x in v)
    for k in A:
        gone = sorted(x for x in A[k] - B[k] if not any(w in x.lower() for w in meant) and not (k == 'button or label' and x.lower() in everything))
        if gone: lost += len(gone); print(f'MISSING {k} ({len(gone)} of {len(A[k])}): ' + ', '.join(gone[:12]) + (f' and {len(gone) - 12} more' if len(gone) > 12 else ''))
    size = lambda p: sum(f.stat().st_size for f in files(p)) / 1e6
    print(f'Size {size(o.old):.2f} MB -> {size(o.new):.2f} MB. Checked ' + ', '.join(f'{len(v)} {k}s' for k, v in A.items() if v) + '.')
    if o.shot: shot(o.old, o.new, o.shot)
    if any(max(map(len, p.read_text(errors='replace').split('\n')), default=0) > 20000 for p in (o.old, o.new) if p.is_file()): print('Built file: some code is squeezed and was not read. Compare the source folders too.')
    print('Nothing went missing by name. That does not prove it still works: use it.' if not lost else 'Each one: meant, renamed, or a mistake?')
    return 1 if lost else 0


if __name__ == '__main__': sys.exit(main())
