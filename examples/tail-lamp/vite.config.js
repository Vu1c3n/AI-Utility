import { viteSingleFile } from 'vite-plugin-singlefile';
// The loading screen must show before the big script arrives, so the script goes to the end of the page.
const scriptLast = {
  name: 'script-last',
  enforce: 'post',
  generateBundle(_, bundle) {
    for (const f of Object.values(bundle)) {
      if (!f.fileName.endsWith('.html')) continue;
      const a = f.source.indexOf('<script type="module"'),
        b = f.source.indexOf('</script>', a) + 9,
        js = f.source.slice(a, b),
        rest = f.source.slice(0, a) + f.source.slice(b),
        i = rest.lastIndexOf('</body>');
      f.source = rest.slice(0, i) + js + rest.slice(i);
    }
  },
};
export default {
  root: 'src',
  base: './',
  plugins: [viteSingleFile(), scriptLast],
  build: { outDir: '../dist', emptyOutDir: true, assetsInlineLimit: 1e9, target: 'es2022', chunkSizeWarningLimit: 99999 },
  assetsInclude: ['**/*.glb'],
};
