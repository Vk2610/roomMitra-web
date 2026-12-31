import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command, mode, isPreview }) => {
  const isDevServe = command === 'serve' && !isPreview;
  const visual = isDevServe && mode === 'visual-preview';

  // Keep the full app available in local dev while production builds keep the maintenance gate.
  // if (!isDevServe) {
  //   return {
  //     root: 'maintenance',
  //     publicDir: '../public',
  //     build: { outDir: '../dist', emptyOutDir: true },
  //     server: { port: 5173 },
  //   };
  // }

  return {
    define: { __ROOM_PREVIEW__: JSON.stringify(visual) },
    optimizeDeps: {
      exclude: ['maplibre-gl'],
    },
    plugins: [
      react(),
      // Components with direct API imports use local dependencies in the
      // isolated dev entry only. No network interception or production aliases.
      visual && {
        name: 'visual-preview-dependencies',
        apply: 'serve',
        enforce: 'pre',
        resolveId(source, importer) {
          if (!importer?.endsWith('.jsx') || importer.endsWith('/AppStateContext.jsx')) return;
          if (/\/(?:api\/\w+Api|lib\/uploadClient)$/.test(source)) {
            return fileURLToPath(new URL('./src/preview/localActions.js', import.meta.url));
          }
        },
      },
    ],
    server: {
      port: 5173,
      headers: {
        'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
      },
    },
  };
});
