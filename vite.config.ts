import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: () => 'index.mjs',
    },
    rollupOptions: {
      external: ['napcat-types', 'fs', 'path'],
    },
    outDir: 'dist',
    emptyOutDir: true,
    minify: true,
  },
});
