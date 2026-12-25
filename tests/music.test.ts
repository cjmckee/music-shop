import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { shuffled } from '../src/audio/music.ts';
import { TRACKS } from '../src/content/music.ts';

describe('the shuffle', () => {
  it('plays every song once a round', () => { for (const n of [0, 1, 2, 5, 10]) for (let i = 0; i < 50; i++) expect(shuffled(n, i % (n || 1)).sort((a, b) => a - b)).toEqual(Array.from({ length: n }, (_, i) => i)); });
  it('never begins a round with the song that just ended', () => { for (const n of [2, 3, 5, 10]) for (let last = 0; last < n; last++) for (let i = 0; i < 200; i++) expect(shuffled(n, last)[0]).not.toBe(last); });
  it('begins with any of the others', () => { expect(new Set(Array.from({ length: 500 }, () => shuffled(5, 2)[0])).size).toBe(4); });
  it('repeats the only song there is', () => { expect(shuffled(1, 0)).toEqual([0]); });
});

describe('the song list', () => {
  it('has a file and a name of its own for every song', () => {
    for (const t of TRACKS) expect(existsSync(new URL(`../public/music/${t.file}`, import.meta.url)), t.file).toBe(true);
    expect(new Set(TRACKS.map(t => t.id)).size).toBe(TRACKS.length); expect(new Set(TRACKS.map(t => t.title)).size).toBe(TRACKS.length);
  });
});
