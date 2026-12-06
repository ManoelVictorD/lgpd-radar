import { defineConfig } from 'vite';

export default defineConfig({
  // Base relativa: funciona no GitHub Pages (subcaminho /lgpd-radar/) e local.
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
  test: {
    environment: 'node',
  },
});
