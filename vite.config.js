import { defineConfig } from 'vite';

/**
 * Fontsource ships every face as woff2 + woff. Every browser that can run this
 * site supports woff2, so the legacy woff sources are stripped to roughly halve
 * the size of the deployed font payload.
 */
function woff2Only() {
  return {
    name: 'woff2-only',
    enforce: 'pre',
    transform(code, id) {
      if (!id.includes('@fontsource') || !id.endsWith('.css')) return null;
      return code.replace(/,\s*url\([^)]+\.woff\)\s*format\(['"]woff['"]\)/g, '');
    },
  };
}

export default defineConfig({
  // Relative base: the build works both on <user>.github.io and on
  // <user>.github.io/<repository>/ without any further configuration.
  base: './',
  plugins: [woff2Only()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 2048,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // Keep the large, rarely-changing libraries in their own cacheable chunks.
        manualChunks(id) {
          if (id.includes('node_modules/three/')) return 'three';
          if (id.includes('node_modules/gsap/') || id.includes('node_modules/lenis/'))
            return 'motion';
          return undefined;
        },
      },
    },
  },
  server: { host: true },
  preview: { host: true },
});
