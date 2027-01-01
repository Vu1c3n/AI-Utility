#!/usr/bin/env python3
"""Art, UI and UX gate for Roblox projects. Standard library only; reads files, runs nothing.

Usage: python3 -I roblox_look_check.py PROJECT_DIR
Reads .luau/.lua, .rbxlx/.rbxmx, .model.json, DESIGN.md, ASSETS.md and evidence/.
Binary .rbxl cannot be read: also save or build the place as .rbxlx.
Exit 0 = READY (owner approved), 2 = READY TO SHOW (only his approval is missing), 1 = NOT READY.
Waive a rule (never E rules) in DESIGN.md:  Waive: A1 because the reason
"""
import json, os, re, sys
import xml.etree.ElementTree as ET

SKIP = {'.git', 'node_modules', 'Packages', 'ServerPackages', 'DevPackages', '_Index', 'vendor', 'tests', 'test'}
SHOTS = ['world-wide', 'world-player', 'world-detail', 'hud-desktop', 'hud-phone', 'menu-desktop', 'menu-phone']
SCORES = ['silhouette', 'materials', 'lighting', 'cohesion', 'ui-hierarchy', 'ui-craft', 'readability', 'feedback']
SECTIONS = ['References', 'Palette', 'Type', 'Shapes', 'Materials', 'Lighting', 'UI', 'Signature']
STOCK = {'Legacy', 'Arial', 'ArialBold', 'SourceSans', 'SourceSansBold', 'SourceSansLight', 'SourceSansItalic', 'SourceSansSemibold'}
TEXT = {'TextLabel', 'TextButton', 'TextBox'}
BUTTON = {'TextButton', 'ImageButton'}
GUI = TEXT | BUTTON | {'Frame', 'ImageLabel', 'ScrollingFrame', 'CanvasGroup', 'ViewportFrame'}
LAYOUT = {'UIListLayout', 'UIGridLayout', 'UITableLayout', 'UISizeConstraint', 'UIAspectRatioConstraint', 'UIFlexItem', 'StyleSheet'}
MESH = {'MeshPart', 'UnionOperation', 'IntersectOperation'}
PRIM = {'Part', 'WedgePart', 'CornerWedgePart', 'TrussPart'}


class Node:
    def __init__(s, cls, name, props, parent):
        s.cls, s.name, s.props, s.parent, s.kids = cls, name, props, parent, []
        if parent: parent.kids.append(s)

    def walk(s):
        yield s
        for k in s.kids: yield from k.walk()

    def path(s):
        return (s.parent.path() + '.' if s.parent and s.parent.cls != 'ROOT' else '') + s.name


def num(x):
    try: return float(x)
    except (TypeError, ValueError): return 0.0


def xml_value(el):
    kids = {c.tag: (c.text or '').strip() for c in el}
    if el.tag == 'Color3' and 'R' in kids: return tuple(num(kids[c]) for c in 'RGB')
    if el.tag in ('Color3uint8', 'Color3'):
        v = int(num(el.text)) & 0xFFFFFF
        return ((v >> 16) / 255, (v >> 8 & 255) / 255, (v & 255) / 255)
    if el.tag == 'UDim2': return [[num(kids.get('XS')), num(kids.get('XO'))], [num(kids.get('YS')), num(kids.get('YO'))]]
    if el.tag == 'Font':
        u = el.find('.//url')
        return u.text if u is not None else ''
    if el.tag in ('Content', 'ContentId'):
        u = el.find('.//url')
        return (u.text if u is not None else el.text) or ''
    t = (el.text or '').strip()
    return t == 'true' if t in ('true', 'false') else t


def from_xml(path, root):
    def add(item, parent):
        props = {p.get('name'): xml_value(p) for p in item.findall('Properties/*')}
        n = Node(item.get('class'), str(props.get('Name', item.get('class'))), props, parent)
        for c in item.findall('Item'): add(c, n)
    for i in ET.parse(path).getroot().findall('Item'): add(i, root)


def json_value(v):
    if isinstance(v, dict) and len(v) == 1: v = next(iter(v.values()))
    return tuple(v) if isinstance(v, list) and len(v) == 3 and all(isinstance(x, (int, float)) for x in v) else v


def from_json(d, name, parent):
    cls = d.get('ClassName') or d.get('className') or 'Folder'
    props = {k: json_value(v) for k, v in (d.get('Properties') or d.get('properties') or {}).items()}
    n = Node(cls, d.get('Name') or d.get('name') or name, props, parent)
    for c in d.get('Children') or d.get('children') or []: from_json(c, 'child', n)


def lum(c):
    f = lambda v: v / 12.92 if v <= .03928 else ((v + .055) / 1.055) ** 2.4
    return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2])


def contrast(a, b):
    x, y = sorted((lum(a), lum(b)), reverse=True)
    return (x + .05) / (y + .05)


def code_colors(s):
    out = [tuple(int(v) / 255 for v in m) for m in re.findall(r'Color3\.fromRGB\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)', s)]
    return out + [hexrgb(h) for h in re.findall(r'Color3\.fromHex\(\s*["\']#?([0-9a-fA-F]{6})', s)]


def hexrgb(h): return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def strip_comments(s):
    s = re.sub(r'--\[(=*)\[.*?\]\1\]', '', s, flags=re.S)
    return re.sub(r'--[^\n]*', '', s)


def text(path):
    with open(path, encoding='utf8', errors='replace') as f: return f.read()


def image_size(path):
    with open(path, 'rb') as f: b = f.read(400000)
    if b[:8] == b'\x89PNG\r\n\x1a\n': return int.from_bytes(b[16:20], 'big'), int.from_bytes(b[20:24], 'big')
    if b[:2] == b'\xff\xd8':
        i = 2
        while i + 9 < len(b) and b[i] == 0xFF:
            if 0xC0 <= b[i + 1] <= 0xCF and b[i + 1] not in (0xC4, 0xC8, 0xCC):
                return int.from_bytes(b[i + 7:i + 9], 'big'), int.from_bytes(b[i + 5:i + 7], 'big')
            i += 2 + int.from_bytes(b[i + 2:i + 4], 'big')
    return 0, 0


def check(base):
    found, code, root, binary = [], {}, Node('ROOT', '', {}, None), []
    def add(rule, level, msg): found.append((rule, level, msg))

    for d, dirs, files in os.walk(base):
        dirs[:] = sorted(x for x in dirs if x not in SKIP and not x.startswith('.'))
        for f in sorted(files):
            p, low = os.path.join(d, f), f.lower()
            try:
                if low.endswith(('.luau', '.lua')) and not re.search(r'\.(test|spec)\.luau?$', low):
                    code[os.path.relpath(p, base)] = strip_comments(text(p))
                elif low.endswith(('.rbxlx', '.rbxmx')): from_xml(p, root)
                elif low.endswith('.model.json'): from_json(json.loads(text(p)), f[:-11], root)
                elif low.endswith(('.rbxl', '.rbxm')): binary.append(os.path.relpath(p, base))
            except (ET.ParseError, ValueError) as e: add('E0', 'FAIL', f'cannot read {f}: {e}')
    nodes = [n for n in root.walk() if n is not root]
    src = '\n'.join(code.values())
    made = lambda c: len(re.findall(r'["\']' + c + r'["\']', src))
    has = lambda cs: any(n.cls in cs for n in nodes) or any(made(c) for c in cs)
    if not code and not nodes: add('E0', 'FAIL', 'nothing to check: no scripts, .rbxlx or .model.json found')
    if binary and not nodes: add('E0', 'WARN', f'{binary[0]} is binary and was not read; also save the place as .rbxlx')

    # Evidence and direction (cannot be waived)
    dp = os.path.join(base, 'DESIGN.md')
    design = text(dp) if os.path.exists(dp) else ''
    parts = {m[1].strip().lower(): m[2].strip() for m in re.finditer(r'(?ms)^#+[ \t]*([^\n]+)\n(.*?)(?=^#+[ \t]|\Z)', design)}
    missing = [s for s in SECTIONS if len(next((v for k, v in parts.items() if re.match(s.lower() + r'\b', k)), '')) < 25]
    if missing: add('E1', 'FAIL', 'DESIGN.md needs filled sections: ' + ', '.join(missing))
    refs = next((v for k, v in parts.items() if k.startswith('references')), '')
    if len(re.findall(r'(?m)^\s*(?:[-*]|\d+\.)\s+\S', refs)) < 3: add('E1', 'FAIL', 'DESIGN.md References: list 3 real references and what to take from each')
    pal = [hexrgb(h) for h in re.findall(r'#([0-9a-fA-F]{6})\b', design)]
    if len(pal) < 4: add('E1', 'FAIL', 'DESIGN.md Palette: give at least 4 hex colors')

    allprops = ' '.join(str(v) for n in nodes for v in n.props.values())
    ids = set(re.findall(r'(?:rbxassetid://|roblox\.com/asset/\?id=)(\d+)', src + ' ' + allprops))
    ap = os.path.join(base, 'ASSETS.md')
    ledger = text(ap).splitlines() if os.path.exists(ap) else []
    listed = {i for l in ledger if l.count('|') >= 4 and all(c.strip() for c in l.strip().strip('|').split('|')[:4]) for i in re.findall(r'\b\d{4,}\b', l)}
    lost = sorted(ids - listed)
    if lost: add('E2', 'FAIL', f'{len(lost)} asset IDs not in ASSETS.md with "id | what | source | license": ' + ', '.join(lost[:6]))

    ev = os.path.join(base, 'evidence')
    have = {os.path.splitext(f)[0].lower(): os.path.join(ev, f) for f in os.listdir(ev) if f.lower().endswith(('.png', '.jpg', '.jpeg'))} if os.path.isdir(ev) else {}
    gone = [s for s in SHOTS if s not in have]
    if gone: add('E3', 'FAIL', 'missing screenshots in evidence/: ' + ', '.join(gone))
    for s in SHOTS:
        if s in have:
            w, h = image_size(have[s])
            if min(w, h) < 320: add('E3', 'FAIL', f'evidence/{s} is {w}x{h}, too small to judge')
    try: rev = json.loads(text(os.path.join(ev, 'review.json')))
    except (OSError, ValueError): rev = None
    if not isinstance(rev, dict): add('E4', 'FAIL', 'evidence/review.json missing or invalid')
    else:
        if str(rev.get('captured_in', '')).lower() != 'roblox studio': add('E4', 'FAIL', 'screenshots must be captured in Roblox Studio, not a simulator or mockup')
        sc = rev.get('scores') if isinstance(rev.get('scores'), dict) else {}
        low = [s for s in SCORES if not isinstance(sc.get(s), (int, float)) or sc[s] < 4]
        if low: add('E4', 'WARN', 'self-review below 4 of 5 or missing: ' + ', '.join(low))
        if len(rev.get('weakest') or []) < 3: add('E4', 'FAIL', 'review.json must name the 3 weakest things seen')
    own = rev.get('owner') if isinstance(rev, dict) and isinstance(rev.get('owner'), dict) else {}
    if own.get('approved') is not True or len(str(own.get('words') or '').strip()) < 2 or not re.fullmatch(r'\d{4}-\d\d-\d\d', str(own.get('date', ''))):
        add('E5', 'FAIL', 'owner has not approved the look: show him the screenshots, then record owner {approved, date, words} in review.json')

    # World art
    prims, meshes = [n for n in nodes if n.cls in PRIM], [n for n in nodes if n.cls in MESH]
    cp, cm = sum(made(c) for c in PRIM), made('MeshPart') + len(re.findall(r'CreateMeshPartAsync|LoadAsset|InsertService', src))
    if (prims or cp) and not meshes and not cm: add('A1', 'FAIL', 'world uses only primitive parts; hero props, buildings and nature need meshes')
    elif len(prims) > 40 and len(meshes) < len(prims) * .25: add('A1', 'WARN', f'{len(meshes)} meshes to {len(prims)} primitive parts; the world may still look blocky')
    raw = [n for n in prims if str(n.props.get('Material', '256')) in ('256', 'Plastic') and not n.props.get('MaterialVariant') and num(n.props.get('Transparency')) < 1]
    if raw: add('A2', 'FAIL', f'{len(raw)} visible parts use default Plastic, e.g. {raw[0].path()}')
    if (prims or meshes or cp or cm) and not has({'MaterialVariant', 'SurfaceAppearance'}) and 'MaterialVariant' not in src and not any(n.props.get('TextureID') or n.props.get('TextureId') for n in nodes):
        add('A3', 'WARN', 'no custom materials or textures; fine only if flat color is the chosen style')
    if (prims or meshes or cp or cm):
        lit = has({'Atmosphere'}) + has({'Sky'}) + has({'ColorCorrectionEffect'})
        if lit < 2: add('A4', 'FAIL', 'lighting is close to default: set at least two of Atmosphere, Sky, ColorCorrectionEffect')
        if 'LightingStyle' not in src and not any('LightingStyle' in n.props for n in nodes): add('A4', 'WARN', 'Lighting.LightingStyle not chosen (Realistic or Soft)')
    cols = code_colors(src) + [v for n in nodes for k, v in n.props.items() if 'Color' in k and isinstance(v, tuple) and len(v) == 3]
    if len(pal) >= 4 and len(cols) >= 12:
        near = sum(1 for c in cols if max(c) - min(c) < .06 or min(sum((a - b) ** 2 for a, b in zip(c, p)) for p in pal) < .03)
        if near / len(cols) < .7: add('A5', 'WARN', f'only {near * 100 // len(cols)}% of colors are near the DESIGN.md palette')

    # UI and UX
    ui = any(n.cls in GUI for n in nodes) or any(made(c) for c in GUI)
    if ui:
        for f, s in code.items():
            for m in re.finditer(r'\bTextSize\s*=\s*(\d+(?:\.\d+)?)', s):
                if float(m[1]) < 14: add('U1', 'FAIL', f'{f}: TextSize {m[1]}; use 14 or more')
            if 'MouseButton1Click' in s: add('U3', 'FAIL', f'{f}: use Activated, not MouseButton1Click, so touch and gamepad work')
            for m in set(re.findall(r'Enum\.Font\.(\w+)', s)) & STOCK: add('U4', 'WARN', f'{f}: stock font {m}')
            if re.search(r'TextScaled\s*=\s*true', s) and 'UITextSizeConstraint' not in s: add('U1', 'WARN', f'{f}: TextScaled without UITextSizeConstraint; it also ignores the player text size setting')
            if re.search(r'IgnoreGuiInset\s*=\s*true|ScreenInsets\.None', s): add('U5', 'WARN', f'{f}: ignores safe areas; decoration only, never buttons')
            if re.search('[\U0001F300-\U0001FAFF\u2694\u2B50\u2699]', s): add('U6', 'WARN', f'{f}: emoji in code; use one matching icon set in UI')
        for n in nodes:
            pr = n.props
            if n.cls in TEXT:
                size = num(pr.get('TextSize', 14))
                if size < 14 and not pr.get('TextScaled'): add('U1', 'FAIL', f'{n.path()}: TextSize {size:g}; use 14 or more')
                bg, q = None, n
                while q and bg is None:
                    if q.cls in GUI and num(q.props.get('BackgroundTransparency')) < .3 and isinstance(q.props.get('BackgroundColor3'), tuple): bg = q.props['BackgroundColor3']
                    q = q.parent
                fg = pr.get('TextColor3')
                if bg and isinstance(fg, tuple) and pr.get('Text') != '':
                    r, need = contrast(fg, bg), 3 if size >= 24 else 4.5
                    if r < need: add('U2', 'FAIL', f'{n.path()}: text contrast {r:.1f}, needs {need}')
            if n.cls in BUTTON and isinstance(pr.get('Size'), list):
                (xs, xo), (ys, yo) = pr['Size']
                if (not xs and 0 < xo < 44) or (not ys and 0 < yo < 44): add('U7', 'FAIL', f'{n.path()}: button {xo:g}x{yo:g}; make the tap area at least 44x44')
        if not has(LAYOUT): add('U8', 'FAIL', 'no layouts or size constraints; one UIScale is not a phone layout')
        if has(BUTTON):
            if not re.search(r'SelectedObject|PreferredInput', src): add('U9', 'FAIL', 'no gamepad focus: set GuiService.SelectedObject and follow PreferredInput')
            if not has({'UIStroke', 'UIGradient', 'UIShadow', 'StyleSheet'}) and not has({'ImageLabel', 'ImageButton'}): add('U10', 'WARN', 'buttons and panels have no edge, image or style treatment')
            if not re.search(r'TweenService|Spring|Transition', src): add('U10', 'WARN', 'no animated feedback on press, open or reward')
        if re.search(r'TweenService|Spring', src) and 'ReducedMotionEnabled' not in src: add('U11', 'FAIL', 'UI animates but never checks GuiService.ReducedMotionEnabled')
        if not re.search(r'TextService|LocalizationService|UITextSizeConstraint|AutomaticSize', src + ' '.join(n.cls + ' '.join(n.props) for n in nodes)): add('U12', 'WARN', 'no text growth handling; long words or larger player text may clip')

    if src and (ui or prims or meshes or cp or cm):
        if not re.search(r'RemoveDefaultLoadingScreen|PreloadAsync', src): add('U13', 'FAIL', 'no loading screen: a LocalScript in ReplicatedFirst that calls RemoveDefaultLoadingScreen and shows PreloadAsync progress')
        if not has({'Sound'}) and 'SoundId' not in src: add('U14', 'WARN', 'no sounds found')

    waived = dict(re.findall(r'(?mi)^\W*waive:\s*([AU]\d+)\s+(.{8,})$', design))
    return [(r, 'WAIVED', m + ' | reason: ' + waived[r]) if r in waived and l == 'FAIL' else (r, l, m) for r, l, m in found]


def main():
    if len(sys.argv) != 2 or not os.path.isdir(sys.argv[1]): sys.exit(__doc__)
    res = check(sys.argv[1])
    order = {'FAIL': 0, 'WAIVED': 1, 'WARN': 2}
    seen = {}
    for r, l, m in sorted(res, key=lambda x: (order[x[1]], x[0])):
        seen[(r, l)] = seen.get((r, l), 0) + 1
        if seen[(r, l)] <= 5: print(f'{l:6} {r:3} {m}')
    for (r, l), n in seen.items():
        if n > 5: print(f'{l:6} {r:3} ...and {n - 5} more')
    c = {k: sum(1 for x in res if x[1] == k) for k in order}
    fails = {r for r, l, m in res if l == 'FAIL'}
    state = 'READY' if not fails else 'READY TO SHOW' if fails == {'E5'} else 'NOT READY'
    print(f"{state}: {c['FAIL']} fail, {c['WAIVED']} waived, {c['WARN']} warn")
    sys.exit({'READY': 0, 'READY TO SHOW': 2, 'NOT READY': 1}[state])


if __name__ == '__main__': main()
