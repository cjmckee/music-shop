import { defineConfig } from 'vitest/config';

// Relative base, so the same build works on GitHub Pages, itch.io and as an artifact.
export default defineConfig({
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 0 },
  // the crowd and pacing tests play for hours, which takes a while on a busy machine
  test: { include: ['tests/**/*.test.ts'], testTimeout: 30_000 },
});
