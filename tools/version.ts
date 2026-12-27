import { execFileSync } from 'node:child_process';

// Stops a release that changes the game but not its version. Compares this commit with another: `npm run version-check` takes
// origin/main, and .github/workflows/pages.yml gives the last commit that went live.

/** Everything players get is made from these. */
const GAME = ['src', 'public', 'index.html', 'vite.config.ts', 'package-lock.json'];

const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const base = process.argv[2] || 'origin/main';
const version = (commit: string) => (JSON.parse(git('show', `${commit}:package.json`)) as { version: string }).version;
const parts = (v: string) => { if (!/^\d+\.\d+\.\d+$/.test(v)) throw new Error(`Not a version: ${v}`); return v.split('.').map(Number) as [number, number, number]; };

const was = version(base), now = version('HEAD'), a = parts(was), b = parts(now);
const changed = git('diff', '--name-only', base, 'HEAD', '--', ...GAME).split('\n').filter(Boolean);
const by = b[0] - a[0] || b[1] - a[1] || b[2] - a[2];

if (by > 0) console.log(`v${was} becomes v${now}.`);
else if (by == 0 && !changed.length) console.log(`Still v${now}: nothing in the game changed.`);
else {
  console.error(`The version must go up: it was v${was}, and is now v${now}. Changed in the game:\n${changed.map(f => `  ${f}`).join('\n') || '  nothing'}\n
Run one of these, commit package.json and package-lock.json, and push again:
  npm version patch --no-git-tag-version   (a fix or a small change)
  npm version minor --no-git-tag-version   (a new feature)`);
  process.exit(1);
}
