import importlib.util, json, os, pathlib, struct, subprocess, sys, tempfile, unittest, zlib
here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('look', os.path.join(here, '..', 'roblox_look_check.py'))
look = importlib.util.module_from_spec(spec); spec.loader.exec_module(look)

DESIGN = '# Game\n' + ''.join(f'## {s}\n{{{s}}}\n' for s in look.SECTIONS)
FILL = {s: 'A specific sentence about this part of the look.' for s in look.SECTIONS}
FILL['References'] = '- Game one: chunky roofs\n- Game two: warm fog\n- Photo: harbor paint'
FILL['Palette'] = '#1F3A44 #E8D9B5 #C4502E #6E8F72 with rust for actions'
GOOD = '''ReplicatedFirst:RemoveDefaultLoadingScreen()
local GuiService = game:GetService("GuiService")
if not GuiService.ReducedMotionEnabled then game:GetService("TweenService") end
GuiService.SelectedObject = b
b.Activated:Connect(f) -- MouseButton1Click in a comment is fine
Lighting.LightingStyle = Enum.LightingStyle.Soft
Instance.new("Atmosphere") Instance.new("Sky") Instance.new("UIListLayout") Instance.new("UIStroke")
label.AutomaticSize = Enum.AutomaticSize.Y
label.TextSize = 18
mesh.MeshId = "rbxassetid://123456789" '''
PLACE = '''<roblox version="4"><Item class="Workspace"><Properties><string name="Name">Workspace</string></Properties>
<Item class="MeshPart"><Properties><string name="Name">House</string></Properties></Item>
<Item class="Part"><Properties><string name="Name">Floor</string><token name="Material">%s</token></Properties></Item></Item>
<Item class="ScreenGui"><Properties><string name="Name">Hud</string></Properties>
<Item class="TextButton"><Properties><string name="Name">Buy</string><float name="TextSize">%s</float>
<UDim2 name="Size"><XS>0</XS><XO>%s</XO><YS>0</YS><YO>48</YO></UDim2>
<Color3 name="BackgroundColor3"><R>0.1</R><G>0.1</G><B>0.1</B></Color3>
<Color3 name="TextColor3"><R>%s</R><G>%s</G><B>%s</B></Color3></Properties></Item></Item></roblox>'''

def png(w, h):
    ch = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    return b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 0, 0, 0, 0)) + ch(b'IDAT', zlib.compress(b'\0' * ((w + 1) * h))) + ch(b'IEND', b'')

class T(unittest.TestCase):
    def project(self, code=GOOD, place=(512, 18, 120, .9, .9, .9), waive='', shots=look.SHOTS, where='Roblox Studio', assets=True, score=4, owner={'approved': True, 'date': '2026-12-31', 'words': 'Looks great'}):
        d = tempfile.mkdtemp(); w = lambda p, s: pathlib.Path(d, p).write_bytes(s if isinstance(s, bytes) else s.encode())
        for x in ('src', 'evidence'): os.mkdir(os.path.join(d, x))
        text = DESIGN
        for k, v in FILL.items(): text = text.replace('{' + k + '}', v)
        w('DESIGN.md', text + waive); w('src/Ui.client.luau', code); w('Game.rbxlx', PLACE % place)
        if assets: w('ASSETS.md', '| 123456789 | house mesh | made in Blender | own work |\n')
        for s in shots: w(f'evidence/{s}.png', png(800, 450))
        w('evidence/review.json', json.dumps({'captured_in': where, 'scores': {s: score for s in look.SCORES}, 'weakest': ['a', 'b', 'c'], 'owner': owner}))
        return d
    def fails(self, **k): return {r for r, l, m in look.check(self.project(**k)) if l == 'FAIL'}
    def test_good_passes(self): self.assertEqual(self.fails(), set())
    def test_empty_fails(self): self.assertTrue({'E0', 'E1', 'E3', 'E4'} <= {r for r, l, m in look.check(tempfile.mkdtemp()) if l == 'FAIL'})
    def test_small_text(self): self.assertEqual(self.fails(place=(512, 11, 120, .9, .9, .9)), {'U1'})
    def test_small_text_code(self): self.assertEqual(self.fails(code=GOOD + '\nx.TextSize = 12'), {'U1'})
    def test_contrast(self): self.assertEqual(self.fails(place=(512, 18, 120, .3, .3, .3)), {'U2'})
    def test_tap_area(self): self.assertEqual(self.fails(place=(512, 18, 30, .9, .9, .9)), {'U7'})
    def test_plastic(self): self.assertEqual(self.fails(place=(256, 18, 120, .9, .9, .9)), {'A2'})
    def test_click(self): self.assertEqual(self.fails(code=GOOD + '\nb.MouseButton1Click:Connect(f)'), {'U3'})
    def test_no_loading_screen(self): self.assertEqual(self.fails(code=GOOD.replace('ReplicatedFirst:RemoveDefaultLoadingScreen()', '')), {'U13'})
    def test_unlisted_asset(self): self.assertEqual(self.fails(assets=False), {'E2'})
    def test_missing_shot(self): self.assertEqual(self.fails(shots=look.SHOTS[1:]), {'E3'})
    def test_simulator_rejected(self): self.assertEqual(self.fails(where='rbx-headless'), {'E4'})
    def test_low_self_score_only_warns(self): self.assertEqual(self.fails(score=3), set())
    def test_ai_score_is_not_approval(self): self.assertEqual(self.fails(score=5, owner=None), {'E5'})
    def test_approval_needs_words_and_date(self):
        for o in ({'approved': True}, {'approved': 'yes', 'date': '2026-12-31', 'words': 'ok good'}, {'approved': False, 'date': '2026-12-31', 'words': 'not yet'}): self.assertEqual(self.fails(owner=o), {'E5'})
    def test_approval_not_waivable(self): self.assertEqual(self.fails(owner=None, waive='\nWaive: E5 owner is away this week\n'), {'E5'})
    def test_states(self):
        for k, code, word in (({}, 0, 'READY:'), ({'owner': None}, 2, 'READY TO SHOW:'), ({'shots': []}, 1, 'NOT READY:')):
            r = subprocess.run([sys.executable, '-I', look.__file__, self.project(**k)], capture_output=True, text=True); self.assertEqual(r.returncode, code); self.assertTrue(r.stdout.splitlines()[-1].startswith(word))
    def test_waiver(self): self.assertEqual(self.fails(place=(256, 18, 120, .9, .9, .9), waive='\nWaive: A2 toy-brick style is the point\n'), set())
    def test_evidence_not_waivable(self): self.assertEqual(self.fails(shots=[], waive='\nWaive: E3 no Studio available here\n'), {'E3'})
    def test_primitive_world(self):
        d = tempfile.mkdtemp(); pathlib.Path(d, 'World.server.luau').write_text('local p = Instance.new("Part") p.Parent = workspace')
        self.assertTrue({'A1', 'A4'} <= {r for r, l, m in look.check(d) if l == 'FAIL'})

if __name__ == '__main__': unittest.main()
