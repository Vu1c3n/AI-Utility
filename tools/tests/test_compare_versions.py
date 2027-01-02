"""Run: python3 tools/tests/test_compare_versions.py"""
import pathlib, subprocess, sys, tempfile, unittest
T = pathlib.Path(__file__).resolve().parents[1] / 'compare_versions.py'
OLD = '<button id="go">Search Google</button><button title="Copy frame"><svg></svg></button><script>function cutFrames(){} localStorage.setItem("fh-notes","1"); if(e.key==="c"){} open("https://yandex.com/images")</script>'


class C(unittest.TestCase):
    def go(self, old, new, *more):
        with tempfile.TemporaryDirectory() as d:
            a, b = pathlib.Path(d, 'a.html'), pathlib.Path(d, 'b.html'); a.write_text(old); b.write_text(new)
            r = subprocess.run([sys.executable, '-I', str(T), str(a), str(b), *more], capture_output=True, text=True); return r.returncode, r.stdout + r.stderr
    def test_same(self): self.assertEqual(self.go(OLD, OLD)[0], 0)
    def test_every_kind(self):
        c, o = self.go(OLD, '<p>hi</p>'); self.assertEqual(c, 1)
        for w in ('Search Google', 'Copy frame', 'cutFrames', 'fh-notes', 'key (1 of 1): c', 'yandex.com', 'go'): self.assertIn(w, o)
    def test_meant(self):
        c, o = self.go(OLD, OLD.replace('fh-notes', 'x'), '--removed', 'notes'); self.assertEqual(c, 0, o)
    def test_moved_label_is_not_lost(self):
        c, o = self.go(OLD, OLD.replace('<button id="go">Search Google</button>', '<a id="go" aria-label="Search Google"></a>')); self.assertEqual(c, 0, o)
    def test_inlined_data_ignored(self):
        c, o = self.go(OLD + '<img src="data:image/png;base64,' + 'A' * 9000 + '">', OLD); self.assertEqual(c, 0, o)
    def test_folder(self):
        with tempfile.TemporaryDirectory() as d:
            for n, f in (('a', ('x.py', 'y.py')), ('b', ('x.py',))):
                pathlib.Path(d, n).mkdir(); [pathlib.Path(d, n, g).write_text('def save_game(): pass' if g == 'y.py' else '') for g in f]
            r = subprocess.run([sys.executable, '-I', str(T), d + '/a', d + '/b'], capture_output=True, text=True); self.assertIn('y.py', r.stdout); self.assertIn('save_game', r.stdout)


if __name__ == '__main__': unittest.main()
