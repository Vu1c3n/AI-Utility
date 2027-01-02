"""Run: python3 tools/tests/test_quick_cards.py   Keeps the quick cards short, complete and true to the shelves."""
import pathlib, re, unittest

R = pathlib.Path(__file__).resolve().parents[2]; AG = (R / 'AGENTS.md').read_text(); FULL = (R / 'full.md').read_text()
CARDS = {p.stem: p.read_text() for p in sorted((R / 'quick').glob('*.md'))}
TOOLS = {}
for p in (R / 'repos').glob('*.md'):
    for l in p.read_text().splitlines():
        m = re.match(r'([\w.-]+/[\w.-]+) \| [^|]+ \| ([^|]+)', l)
        if m: TOOLS.setdefault(m[1].lower(), m[2].strip())
tokens = lambda s: len(s) // 4


class T(unittest.TestCase):
    def test_every_card_is_listed(self): self.assertEqual(set(re.findall(r'quick/([\w-]+)\.md$', AG, re.M)), set(CARDS))
    def test_short(self):
        self.assertLess(tokens(AG), 1000)
        for n, s in CARDS.items(): self.assertLess(tokens(s), 350, n)
    def test_same_shape(self):
        for n, s in CARDS.items():
            self.assertTrue(s.startswith('# '), n)
            for h in ('**Check:**', '**More when:**') + (() if n == 'game-feel' else ('**Use', '**Do**')): self.assertIn(h, s, n)
    def test_files_exist(self):
        for n, s in {**CARDS, 'AGENTS': AG, 'full': FULL}.items():
            for f in re.findall(r'(?<![\w/.-])((?:tips|repos|tools|quick|prompts|examples|skills)/[\w./-]+\.(?:md|py))', s): self.assertTrue((R / f).exists(), f'{n}: {f}')
    def test_tools_are_on_the_shelves(self):
        skip = {'2d/3d'}
        for n, s in CARDS.items():
            for t, lic in re.findall(r'(?<![\w/.-])([A-Za-z][\w.-]*/[A-Za-z][\w.-]*[\w])(?: \(([^)]*)\))?', s):
                if t.split('/')[0] in ('tips', 'repos', 'tools', 'quick', 'skills', 'library', 'prompts', 'examples') or t in skip: continue
                self.assertIn(t.lower(), TOOLS, f'{n}: {t} is not in repos/')
                real = TOOLS[t.lower()]
                if lic and real.startswith('!'): self.assertIn('!', lic, f'{n}: {t} is restricted: {real[:60]}')
                elif lic and lic.split(',')[0].split()[0] in ('MIT', 'Apache', 'CC0', 'ISC', 'Unlicense', 'BSD'): self.assertIn(lic.split(',')[0].split()[0], real, f'{n}: {t} says {lic}, shelf says {real[:60]}')
    def test_every_full_task_has_a_card(self):
        home = {'Revising': 'revise', 'Small': 'tool', 'Roblox': 'roblox', 'Browser': 'web-game', 'Unity': 'engine-game', 'Idea': 'game-feel', 'Tutorial': 'game-feel', 'Combat': 'game-feel', 'Horror': 'game-feel', 'NPCs': 'game-feel', 'Money': 'game-feel', 'Looks': 'game-feel', 'Menus': 'game-feel', 'Slow': 'ship', 'Release': 'ship', 'Model': '3d', 'Picture': '3d', 'Rigging': '3d', 'Textures': '3d', 'Lighting': '3d', 'Terrain': '3d', 'Exact': '3d', 'Visual': '3d', 'Blender': 'pc', 'Anything': 'pc', 'Sprites': '2d', 'Sound': 'sound', 'Video': 'video', 'Video': 'writing', 'Webpage': 'webpage', 'Desktop': 'app', 'Story': 'writing', 'Prompts': 'ai-work', 'Agent': 'ai-work', 'Code': 'code', 'Searching': 'research', 'School': 'code', 'Free': 'research'}
        body = FULL[FULL.index('## Games'):FULL.index('## Reading a tool line')]
        for l in body.splitlines():
            if l.count(' | ') == 2 and not l.startswith('Task'): w = l.split()[0].strip(',:'); self.assertIn(w, home, 'no quick card for: ' + l[:50]); self.assertIn(home[w], CARDS)


if __name__ == '__main__': unittest.main()
