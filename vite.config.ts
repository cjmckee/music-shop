import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/** Adds sw.js, which keeps the game on the phone. It has to know the names of the files, and those change with every version. */
function offline(): Plugin {
  const source = (name: string) => readFileSync(new URL(`src/offline/${name}.js`, import.meta.url), 'utf8');
  return {
    name: 'offline', apply: 'build', enforce: 'post',
    generateBundle: { order: 'post', handler(_, bundle) {
      if (process.env.VITE_PLAYTEST) return;
      if (process.env.REMOVE_WORKER) return void this.emitFile({ type: 'asset', fileName: 'sw.js', source: source('remove') });
      const page = bundle['index.html']; if (page?.type != 'asset') throw new Error('No index.html to keep offline');
      const files = Object.keys(bundle).filter(f => /\.(js|css|woff2)$/.test(f)).sort(), worker = source('worker');
      const version = createHash('sha256').update(JSON.stringify([files, String(page.source), worker])).digest('hex').slice(0, 10);
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: `const VERSION = '${version}', FILES = ${JSON.stringify(files)};\n${worker}` });
    } },
  };
}

/** Every song's code, which changes with its content, and its size. See src/offline/songs.ts. */
const MUSIC = new URL('public/music/', import.meta.url);
const songs = Object.fromEntries(readdirSync(MUSIC).filter(f => f.endsWith('.mp3')).map(f => { const song = readFileSync(new URL(f, MUSIC)); return [f, [createHash('sha256').update(song).digest('hex').slice(0, 8), song.length]]; }));

// Relative base, so the same build works on GitHub Pages, itch.io and as an artifact.
export default defineConfig({
  base: './',
  plugins: [offline()],
  define: { __SONGS__: JSON.stringify(songs) },
  build: { target: 'es2022', assetsInlineLimit: 0 },
  // the crowd and pacing tests play for hours, which takes a while on a busy machine
  test: { include: ['tests/**/*.test.ts'], testTimeout: 30_000 },
});
