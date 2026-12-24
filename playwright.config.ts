import { defineConfig } from '@playwright/test';

/** Set PORT to test two copies of the project at the same time. */
const PORT = Number(process.env.PORT ?? 4173);

export default defineConfig({
  testDir: 'e2e', fullyParallel: true, timeout: 45_000, workers: 6,
  use: { baseURL: `http://localhost:${PORT}`, hasTouch: true, trace: 'off' },
  projects: [
    { name: 'phone', use: { viewport: { width: 390, height: 760 }, deviceScaleFactor: 3 } },
    { name: 'small-phone', use: { viewport: { width: 360, height: 600 }, deviceScaleFactor: 1 } },
  ],
  webServer: { command: `npx vite build && npx vite preview --port ${PORT} --strictPort`, port: PORT, env: { VITE_PLAYTEST: '1' } },
});
