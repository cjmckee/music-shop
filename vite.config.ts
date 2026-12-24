import { defineConfig } from 'vitest/config';

// Relative base, so the same build works on GitHub Pages, itch.io and as an artifact.
export default defineConfig({
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 0 },
  test: { include: ['tests/**/*.test.ts'] },
});
