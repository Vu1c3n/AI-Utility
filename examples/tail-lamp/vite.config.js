import { viteSingleFile } from 'vite-plugin-singlefile';
export default { root: 'src', base: './', plugins: [viteSingleFile()], build: { outDir: '../dist', emptyOutDir: true, assetsInlineLimit: 1e9, target: 'es2022', chunkSizeWarningLimit: 9999 }, assetsInclude: ['**/*.glb'] };
