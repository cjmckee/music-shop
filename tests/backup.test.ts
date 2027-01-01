import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { database } from '../server/local.ts';
import worker, { type Env } from '../server/worker.ts';
import { newCode, readCode, showCode } from '../src/offline/code.ts';
import { ago } from '../src/ui/format.ts';

const HOME = 'https://game.example', CODE = 'K7QM3XPA9TWD', HOUR = 3600_000;
let env: Env;
const ask = async (what: string, body: object | string, origin = HOME) => { const r = await worker.fetch(new Request(`https://x/${what}`, { method: 'POST', headers: { origin }, body: typeof body == 'string' ? body : JSON.stringify(body) }), env), text = await r.text(); return { status: r.status, ...(text ? JSON.parse(text) : {}) }; };
const shop = (cash: number) => ({ v: 1, cash, depts: [] });
const save = (cash: number, more: object = {}) => ask('save', { code: CODE, device: 'phone-one', base: null, keep: false, save: shop(cash), ...more });
const cash = async (code = CODE) => ((await ask('load', { code })).copies ?? []).map((c: any) => c.save.cash);

beforeEach(() => { env = { DB: database(), ORIGINS: `https://other.example ${HOME}` }; vi.useFakeTimers({ toFake: ['Date'], now: 1.8e12 }); });
afterEach(() => { vi.useRealTimers(); });

describe('the recovery code', () => {
  it('is read however somebody types it', () => {
    for (let i = 0; i < 200; i++) { const c = newCode(); expect(readCode(c)).toBe(c); expect(readCode(` ${showCode(c).toLowerCase()} `)).toBe(c); }
    expect(showCode(CODE)).toBe('K7QM-3XPA-9TWD'); expect(readCode('koqm 3xpa 9til')).toBe('K0QM3XPA9T11');
    for (const no of ['', 'K7QM-3XPA-9TW', 'K7QM-3XPA-9TWDD', 'K7QM-3XPA-9TWU', 'MUSICSHOP.abc.def']) expect(readCode(no), no).toBeNull();
  });
});

describe('the backup server', () => {
  it('gives a shop back to whoever has the code', async () => {
    expect(await ask('load', { code: CODE })).toEqual({ status: 404 });
    expect(await save(5)).toMatchObject({ status: 200, rev: 1 });
    expect(await ask('load', { code: 'k7qm-3xpa-9twd' })).toEqual({ status: 200, copies: [{ rev: 1, at: 1.8e12, save: shop(5) }] });
    expect(await ask('load', { code: 'K7QM3XPA9TWE' })).toEqual({ status: 404 });
  });
  it('does not let another device write over a shop it has not seen', async () => {
    await save(5); expect((await save(1, { device: 'phone-two' })).status).toBe(409); expect(await cash()).toEqual([5]);
    // it has now, and both stay
    expect(await save(1, { device: 'phone-two', base: 1, keep: true })).toMatchObject({ status: 200, rev: 2 }); expect(await cash()).toEqual([1, 5]);
    // and the first one is behind
    expect((await save(6, { base: 1 })).status).toBe(409);
  });
  it('lets a device go on when it never heard that its last save arrived', async () => { await save(5); await save(6, { base: 1 }); expect(await save(7, { base: 1 })).toMatchObject({ status: 200, rev: 3 }); });
  it('keeps a copy of each of the last five days', async () => {
    for (let h = 0; h < 24 * 9; h++) { expect((await save(h)).status).toBe(200); vi.setSystemTime(1.8e12 + (h + 1) * HOUR); }
    const all = await cash(); expect(all).toHaveLength(6); expect(all[0]).toBe(215);
    for (let i = 1; i < 5; i++) expect(all[i] - all[i + 1]).toBe(24);
  });
  it('keeps a replaced shop however long the new one is played', async () => {
    await save(999_999); await save(100, { keep: true });
    for (let d = 1; d < 30; d++) { vi.setSystemTime(1.8e12 + d * 24 * HOUR); await save(100 + d); }
    const all = await cash(); expect(all.at(-1)).toBe(999_999); expect(all).toHaveLength(7);
  });
  it('turns away other sites and anything that is not a save', async () => {
    expect((await ask('load', { code: CODE }, 'https://evil.example')).status).toBe(403);
    expect((await ask('save', '{')).status).toBe(400); expect((await ask('else', {})).status).toBe(404);
    for (const bad of [{ code: 'short' }, { device: 'x' }, { device: null }, { save: null }, { save: { v: 1 } }, { save: { ...shop(1), name: 'x'.repeat(200_000) } }]) expect((await save(1, bad)).status, JSON.stringify(bad).slice(0, 40)).toBe(400);
    expect(await cash()).toEqual([]);
  });
  it('stops somebody who tries many codes', async () => { let n = 0; env.LIMIT = { limit: async () => ({ success: ++n < 3 }) }; for (const s of [404, 404, 429]) expect((await ask('load', { code: CODE })).status).toBe(s); });
});

it('says how long ago in words', () => { expect([5e3, 90e3, 2 * HOUR, 30 * HOUR, 80 * HOUR].map(ago)).toEqual(['Just now', '1 min ago', '2 h ago', 'Yesterday', '3 days ago']); });
