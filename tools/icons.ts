import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

// Draws the icons and the link picture again: npm run icons. Needed only after changing tools/art/draw.ts or the art it uses.

const server = await createServer({ logLevel: 'error' }); await server.listen();
const browser = await chromium.launch(), page = await browser.newPage();
await page.goto(server.resolvedUrls!.local[0] + 'tools/art/draw.html');
await page.waitForFunction('window.draw');
for (const [name, data] of await page.evaluate('draw()') as [string, string][]) { writeFileSync(`public/${name}.png`, Buffer.from(data.split(',')[1]!, 'base64')); console.log(`public/${name}.png`); }
await browser.close(); await server.close();
