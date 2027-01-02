#!/usr/bin/env python3
"""Builds the human pages in library/ from repos/, prompts/ and skills/, then checks both directories.
Run: python3 -I tools/build_library.py          (write)
     python3 -I tools/build_library.py --check  (change nothing, exit 1 on any problem)
Edit repos/*.md, never library/*.md."""
import pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
TITLES = {  # file: (title, one plain sentence)
 'roblox': ('Roblox', 'Building, testing and running Roblox games.'),
 'web-games': ('Web games', 'Parts for games that run in a browser, plus finished ones to learn from.'),
 'engines': ('Engines', 'Programs and libraries that run a game: drawing, physics, movement and servers.'),
 'ui': ('UI', 'Menus, websites, interface animation and design help.'),
 'browser-tools': ('Browser tools', 'Pieces for one-file HTML tools, and for changing old projects.'),
 'modeling': ('Modeling', 'Making and repairing 3D models, mostly in Blender.'),
 'photo-to-3d': ('Photo to 3D', 'Turning pictures, scans and videos into 3D.'),
 'animation': ('Animation', 'Skeletons, movement, cloth and motion taken from video.'),
 'materials': ('Materials', 'Textures and surfaces.'),
 'lighting': ('Lighting', 'Lighting for pictures, video and 3D scenes.'),
 'worlds': ('Worlds', 'Terrain, plants, weather and generated places.'),
 '2d': ('2D art', 'Sprites, icons, images and 2D levels.'),
 'cad': ('CAD', 'Exact parts and 3D printing.'),
 'sound': ('Sound', 'Sound effects, music and voices.'),
 'video': ('Video', 'Making, editing and shrinking video.'),
 'essays': ('Essays', 'Transcripts, editing, sources and thumbnails for video essays.'),
 'apps': ('Apps', 'Desktop apps, and apps that use several AI providers.'),
 'search': ('Search', 'Helping AI find, read and check things online.'),
 'study': ('Study', 'Learning to program, studying, papers and diagrams.'),
 'agents': ('Agents', 'Skills and connections that let an AI do more.'),
 'prompts-memory': ('Prompts and memory', 'Testing prompts and giving AI a memory.'),
 'code-safety': ('Code safety', 'Catching secrets, bad packages and mistakes in code.'),
}
NOTE = '<!-- Built by tools/build_library.py. Edit repos/, prompts/ or skills/, not this file. -->\n'
OPEN = {'MIT', 'Apache', 'BSD', 'zlib', 'ISC', 'Unlicense', 'CC0', 'MIT or Apache', 'CC0 sounds, MIT code',
        'CC0, public domain or Unlicense', 'MIT code, CC0 parts', 'MIT or Unlicense', 'CC0 list, MIT code', 'Apache library', 'Apache code'}
SHARE = re.compile(r'^(GPL|AGPL|LGPL|MPL)\b')
LINE = re.compile(r'^([A-Za-z0-9_.-]+)/([A-Za-z0-9_.-]+) \| (.+)$')
problems = []

def label(text):
    t = text.strip()
    if re.fullmatch(r'!?none', t): return '**Look only:** no license'
    if t in OPEN: return f'**Open** ({t})'
    if SHARE.match(t): return f'**Share-alike** ({t})'
    t = re.sub(r'^!\s*(none; )?', lambda m: 'no license; ' if m[1] else '', t)
    return f'**Check first:** {t}'

FIX = {'ai': 'AI', 'ui': 'UI', 'ux': 'UX', 'fps': 'FPS', 'rpg': 'RPG', 'gen': 'generation', 'ecs': 'ECS', 'cpp': 'C++', 'csharp': 'C#', 'gltf': 'glTF',
       'gdscript': 'GDScript', 'threejs': 'Three.js', 'pixijs': 'PixiJS', 'love2d': 'LÖVE', '2d': '2D', '3d': '3D', 'navmesh': 'NavMesh', 'itch': 'itch.io', 'datastores': 'data stores', 'luau': 'Luau'}
def nice(t):
    t = ' '.join(FIX.get(w, w) for w in t.split('-')); return t[0].upper() + t[1:]
def low(t): return t[0].lower() + t[1:] if t[1:2].islower() else t
def stop(t): return t if t[-1:] in '.!?' else t + '.'

def parse(name):
    """Return [(kind, data)] for one repos file."""
    out = []
    for n, raw in enumerate((ROOT/'repos'/f'{name}.md').read_text().split('\n'), 1):
        if not raw or raw.startswith(('# ', 'tags:')): continue
        if raw.startswith('## '): out.append(('head', raw[3:])); continue
        m = LINE.match(raw)
        if not m: 
            if ' | ' in raw: problems.append(f'repos/{name}.md:{n}: cannot read this line')
            out.append(('text', raw)); continue
        parts = m[3].split(' | ')
        if len(parts) not in (2, 3) or '; ' not in parts[0]:
            problems.append(f'repos/{name}.md:{n}: want "owner/repo | what; use | license"'); continue
        what, use = parts[0].rsplit('; ', 1)
        out.append(('tool', dict(owner=m[1], repo=m[2], what=what, use=use, lic=parts[1],
                                 tags=parts[2] if len(parts) == 3 else '', page=name)))
    return out

def link(t):
    dead = 'unverified' in t['lic'] or 'Not on GitHub' in t['what']
    return f"**{t['repo']}**" if dead else f"**[{t['repo']}](https://github.com/{t['owner']}/{t['repo']})**"

def build():
    pages, tools = {}, []
    for name, (title, intro) in TITLES.items():
        items = parse(name); mine = [d for k, d in items if k == 'tool']; tools += mine
        heads = [d for k, d in items if k == 'head']
        o = [NOTE, f'[Back to the start](../README.md)\n', f'# {title}\n', f'{intro} {len(mine)} tools. [What the license labels mean](../README.md#what-the-license-labels-mean)\n']
        if len(heads) > 2:
            o.append('**Jump to:** ' + ', '.join(f"[{h}](#{re.sub(r'[^a-z0-9 _-]', '', h.lower()).replace(' ', '-')})" for h in heads) + '\n')
        for kind, d in items:
            if kind == 'head': o.append(f'\n## {d}\n')
            elif kind == 'text': o.append(f'{d}\n')
            else:
                tags = f"<br>Has sounds for: {', '.join(d['tags'].split()).lower().replace('ui', 'menus')}" if d['tags'] else ''
                o.append(f"- {link(d)} by {d['owner']}<br>{stop(d['what'])}<br>Good for: {stop(low(d['use']))}{tags}<br>{label(d['lic'])}\n")
        pages[f'{name}.md'] = '\n'.join(o)
    extra = {p.stem for p in (ROOT/'repos').glob('*.md')} - set(TITLES)
    for e in sorted(extra): problems.append(f'repos/{e}.md has no title in tools/build_library.py')
    seen = {}
    for t in tools:
        key = f"{t['owner']}/{t['repo']}".lower()
        if key in seen: problems.append(f"{key} is listed twice: {seen[key]} and {t['page']}")
        seen[key] = t['page']
    # A to Z
    o = [NOTE, '[Back to the start](../README.md)\n', '# Every tool, A to Z\n', f'{len(tools)} tools. Each line goes to the page that describes it.\n']
    groups = {}
    for t in sorted(tools, key=lambda t: t['repo'].lower()):
        c = t['repo'][0].upper(); groups.setdefault(c if c.isalpha() else '0-9', []).append(t)
    o.append('**Jump to:** ' + ', '.join(f'[{g}](#{g.lower()})' for g in groups) + '\n')
    for g, ts in groups.items():
        o.append(f'\n## {g}\n'); o += [f"- {link(t)} ([{TITLES[t['page']][0]}]({t['page']}.md))" for t in ts]; o.append('')
    pages['a-to-z.md'] = '\n'.join(o)
    # prompts
    o = [NOTE, '[Back to the start](../README.md)\n', '# 20 website style prompts\n', 'Each one describes a different look. Open one and paste it into an AI. They have not been tested.\n']
    n = 0
    for raw in (ROOT/'prompts/index.md').read_text().split('\n'):
        p = raw.split(' | ')
        if len(p) == 3 and p[0].endswith('.md'):
            n += 1; t = p[0][:-3].replace('-', ' ').capitalize()
            o.append(f"- **[{t}](../prompts/{p[0]})**: {low(p[1])}. {'No extra tools.' if p[2].lower().startswith('none') else 'Uses ' + stop(p[2])}")
    o[2] = f'# {n} website style prompts\n'; pages['webpage-prompts.md'] = '\n'.join(o) + '\n'
    # skills
    groups = {}
    for s in sorted((ROOT/'skills/gamedev').rglob('SKILL.md')):
        m = re.search(r'^description:\s*(.*?)(?=^\w[\w-]*:|^---)', s.read_text(), re.M | re.S)
        d = re.sub(r'\s+', ' ', m[1]).strip().lstrip('>|-').strip().strip('"\'') if m else ''
        d = re.split(r'(?<=[a-z0-9)])\. |(?<=\.) (?=Use )', d)[0]
        rel = s.parent.relative_to(ROOT/'skills/gamedev'); groups.setdefault(rel.parts[0], []).append((rel, d))
    names = dict(router='Not sure? Start here', disciplines='Any engine', genres='By type of game', workflows='Working and releasing',
                 **{'web-engines': 'Browser engines', 'other-engines': 'Roblox and other engines'})
    order = ['router', 'disciplines', 'genres', 'workflows', 'other-engines', 'web-engines']
    gs = sorted(groups, key=lambda g: (order.index(g) if g in order else 9, g)); total = sum(len(v) for g, v in groups.items() if g != 'router')
    o = [NOTE, '[Back to the start](../README.md)\n', f'# {total} game skills\n', 'Full instructions an AI can follow. Tell it which one to read. Copied from [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) (Apache license).\n']
    for g in gs:
        o.append(f"\n## {names.get(g, g.capitalize())}\n")
        for rel, d in groups[g]:
            nm = ('Router' if g == 'router' else nice(rel.name))
            o.append(f'- **[{nm}](../skills/gamedev/{rel}/SKILL.md)**: {stop(d)}' if d else f'- **[{nm}](../skills/gamedev/{rel}/SKILL.md)**')
    pages['game-skills.md'] = '\n'.join(o) + '\n'
    # shelf list
    cnt = {n: sum(t['page'] == n for t in tools) for n in TITLES}
    o = [NOTE, '[Back to the start](../README.md)\n', '# Library\n', f'{len(tools)} tools on {len(TITLES)} pages.\n', '| Page | What it covers | Tools |', '|---|---|---|']
    o += [f'| [{t}]({n}.md) | {i} | {cnt[n]} |' for n, (t, i) in TITLES.items()]
    o += ['', f'Also: [every tool from A to Z](a-to-z.md), [{total} game skills](game-skills.md) and [website style prompts](webpage-prompts.md).']
    pages['README.md'] = '\n'.join(o) + '\n'
    return {k: v.rstrip('\n') + '\n' for k, v in pages.items()}, len(tools)

def links_ok(path):
    """Every relative link and #heading in a human page must exist."""
    text = path.read_text()
    for target in re.findall(r'\]\(([^)\s]+)\)', text):
        if re.match(r'https?:|mailto:', target): continue
        f, _, anchor = target.partition('#'); dest = (path.parent/f).resolve() if f else path
        if not dest.exists(): problems.append(f'{path.relative_to(ROOT)}: broken link {target}'); continue
        if anchor:
            hs = {re.sub(r'[^a-z0-9 _-]', '', h.lower()).replace(' ', '-') for h in re.findall(r'^#+ (.+)$', dest.read_text(), re.M)}
            if anchor not in hs: problems.append(f'{path.relative_to(ROOT)}: no heading for {target}')

def main():
    check = '--check' in sys.argv[1:]; pages, total = build(); lib = ROOT/'library'
    readme = ROOT/'README.md'; old = readme.read_text()
    new = re.sub(r'<!--total-->\d+<!--/total-->', f'<!--total-->{total}<!--/total-->', old)
    if check:
        if new != old: problems.append('README.md: tool count is out of date')
        for k, v in pages.items():
            if not (lib/k).exists() or (lib/k).read_text() != v: problems.append(f'library/{k} is out of date')
    else:
        lib.mkdir(exist_ok=True); readme.write_text(new)
        for k, v in pages.items(): (lib/k).write_text(v)
    for p in lib.glob('*.md'):
        if p.name not in pages: problems.append(f'library/{p.name} is not made by this script')
    for p in [readme, *lib.glob('*.md')]: links_ok(p)
    agents = (ROOT/'AGENTS.md').read_text() + (ROOT/'full.md').read_text() + ''.join(p.read_text() for p in (ROOT/'quick').glob('*.md')); human = readme.read_text()
    for f in re.findall(r'\b(?:repos|tips|tools|prompts|skills)/[\w./-]+\.(?:md|py)', agents):
        if not (ROOT/f).exists(): problems.append(f'AGENTS.md: {f} does not exist')
    for d in ('tips', 'repos'):
        for p in sorted((ROOT/d).glob('*.md')):
            if f'{d}/{p.name}' not in agents: problems.append(f'AGENTS.md does not mention {d}/{p.name}')
            h = f'{d}/{p.name}' if d == 'tips' else f'library/{p.name}'
            if h not in human: problems.append(f'README.md does not link {h}')
    print('\n'.join(problems) if problems else f'OK: {total} tools, {len(pages)} pages, all links work')
    return 1 if problems else 0
if __name__ == '__main__': sys.exit(main())
