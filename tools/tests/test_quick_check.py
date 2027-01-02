"""Run: python3 tools/tests/test_quick_check.py   Each common fault must be caught, and good work must pass."""
import json, pathlib, struct, subprocess, sys, tempfile, unittest

CHECK = pathlib.Path(__file__).resolve().parents[1] / 'quick_check.py'
GOOD = '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Shop</title><style>body{font:16px Georgia;background:#234;color:#fff}button{padding:14px;font-size:16px}</style><h1>Bread</h1><button>Buy</button></html>'


def run(files, *args, one=None):
    with tempfile.TemporaryDirectory() as d:
        for n, c in files.items():
            p = pathlib.Path(d, n); p.parent.mkdir(parents=True, exist_ok=True); p.write_bytes(c if isinstance(c, bytes) else c.encode())
        r = subprocess.run([sys.executable, '-I', str(CHECK), str(pathlib.Path(d, one) if one else d), *args], capture_output=True, text=True); assert not r.stderr, r.stderr[-600:]
        return r.returncode, r.stdout


def cube(flip):
    v = [(x, y, z) for x in (0, 1) for y in (0, 1) for z in (0, 1)]; f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    t = [i for a, b, c, d in f for i in ((a, b, c, a, c, d) if not flip else (a, c, b, a, d, c))]; n = len(v)
    v2 = v + [(x + 5, y, z) for x, y, z in v]; good = [i for a, b, c, d in f for i in (a, b, c, a, c, d)]; t2 = t + [i + n for i in good]
    B = b''.join(struct.pack('<3f', *p) for p in v2) + b''.join(struct.pack('<H', i) for i in t2); L = len(v2) * 12
    j = json.dumps({'asset': {'version': '2.0'}, 'buffers': [{'byteLength': len(B)}], 'bufferViews': [{'buffer': 0, 'byteLength': L}, {'buffer': 0, 'byteOffset': L, 'byteLength': len(B) - L}], 'accessors': [{'bufferView': 0, 'componentType': 5126, 'count': len(v2), 'type': 'VEC3'}, {'bufferView': 1, 'componentType': 5123, 'count': len(t2), 'type': 'SCALAR'}], 'meshes': [{'name': 'box', 'primitives': [{'attributes': {'POSITION': 0}, 'indices': 1}]}]}).encode(); j += b' ' * (-len(j) % 4)
    return b'glTF' + struct.pack('<II', 2, 12 + 8 + len(j) + 8 + len(B)) + struct.pack('<I', len(j)) + b'JSON' + j + struct.pack('<I', len(B)) + b'BIN\0' + B


class T(unittest.TestCase):
    def has(self, text, files, *a, fail=True, **k):
        c, o = run(files, *a, **k); self.assertIn(text, o); self.assertEqual(c, 1 if fail else 0, o)
    def test_good_page(self): c, o = run({'index.html': GOOD}); self.assertEqual((c, 'FAIL' in o, 'WARN' in o), (0, False, False), o)
    def test_script_error(self): self.has('is not defined', {'index.html': GOOD + '<script>nope()</script>'})
    def test_blank(self): self.has('blank', {'index.html': '<!doctype html><meta name="viewport" content="width=device-width"><title>x</title>'})
    def test_overflow(self): self.has('wider than the screen', {'index.html': GOOD + '<div style="width:900px;height:9px">.</div>'})
    def test_no_viewport(self): self.has('viewport', {'index.html': GOOD.replace('name="viewport"', '')})
    def test_small_buttons(self): self.has('buttons under 32', {'index.html': GOOD.replace('padding:14px', 'height:18px;padding:0')}, fail=False)
    def test_generic_look(self): self.has('generic AI look', {'index.html': GOOD.replace('#234', 'linear-gradient(#667eea,#764ba2)').replace('font:16px Georgia', 'font-family:Inter')}, fail=False)
    def test_no_loading(self): self.has('no loading screen', {'index.html': GOOD + '<canvas></canvas><script>new Audio()</script>', 'a.glb': cube(False) + b'\0' * 1600000})
    def test_secret(self): self.has('secret', {'a.js': 'const k="sk-' + 'a1' * 16 + '"'})
    def test_leftover(self): self.has('unfinished', {'a.js': '// ... existing code\n'})
    def test_syntax(self):
        self.has('a.js:2', {'a.js': 'let a=1\nlet = ;'}); self.has('b.py:1', {'b.py': 'def x('}); self.has('c.json', {'c.json': '{,}'})
    def test_good_code(self): self.assertEqual(run({'a.js': "import x from 'y';\nawait x();\n", 'b.cjs': "const a=require('fs');\n", 'c.py': 'x=1\n'})[0], 0)
    def test_source_page(self): c, o = run({'src/index.html': GOOD + '<script type="module" src="main.js"></script>', 'src/main.js': 'let a=1\n', 'package.json': '{}'}); self.assertEqual(c, 0, o); self.assertIn('build it first', o)
    def test_inside_out(self): self.has('1 closed parts are inside out', {'a.glb': cube(True)}); self.assertNotIn('inside out', run({'a.glb': cube(False)})[1])
    def test_writing(self):
        self.has('stock AI phrases', {'a.md': "It's important to note that we delve into it \u2014 fast."}, fail=False, one='a.md'); self.has('unfilled', {'a.md': 'Dear [name], hello.'}, one='a.md')
    def test_flat_texture(self):
        from PIL import Image; import io
        b = io.BytesIO(); Image.new('RGB', (512, 512), (90, 60, 40)).save(b, 'PNG'); self.has('flat colors', {'tex/wood.png': b.getvalue()}, fail=False)
    def test_silent(self):
        with tempfile.TemporaryDirectory() as d:
            f = pathlib.Path(d, 'a.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-f', 'lavfi', '-i', 'anullsrc', '-t', '1', str(f)], check=True); self.has('silent', {'a.wav': f.read_bytes()})
    def test_roblox(self): self.has('no loading screen', {'default.project.json': '{"name":"x","tree":{"$className":"DataModel"}}', 'src/a.luau': 'local g=Instance.new("ScreenGui")\nlocal b=Instance.new("TextButton")\n'})
    def test_short_output(self): c, o = run({f'{i}.json': '{' for i in range(40)}); self.assertLessEqual(len(o.splitlines()), 15)


if __name__ == '__main__': unittest.main()
