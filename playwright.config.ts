import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e', fullyParallel: true, timeout: 45_000, workers: 4,
  use: { baseURL: 'http://localhost:4173', hasTouch: true, trace: 'off' },
  projects: [
    { name: 'phone', use: { viewport: { width: 390, height: 760 }, deviceScaleFactor: 3 } },
    { name: 'small-phone', use: { viewport: { width: 360, height: 600 }, deviceScaleFactor: 1 } },
  ],
  webServer: { command: 'npx vite build && npx vite preview --port 4173 --strictPort', port: 4173, env: { VITE_PLAYTEST: '1' } },
});
