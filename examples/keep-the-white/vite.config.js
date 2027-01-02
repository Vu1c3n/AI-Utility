import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
// The big script goes to the end of the page so the loading screen shows first.
const last = { name: 'last', enforce: 'post', generateBundle(_, b) { const h = b['index.html']; const s = h.source.match(/<script type="module"[\s\S]*<\/script>/)[0]; h.source = h.source.replace(s, () => '').replace('</body>', () => s + '</body>'); } };
export default defineConfig({ assetsInclude: ['**/*.hdr'], plugins: [viteSingleFile({ removeViteModuleLoader: true }), last], build: { assetsInlineLimit: 1e9, chunkSizeWarningLimit: 1e5 } });
