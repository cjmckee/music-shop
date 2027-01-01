import { readCode } from '../src/offline/code.ts';

// Keeps a copy of every shop under its recovery code. It runs on Cloudflare, see README.md. The game's side is
// src/offline/backup.ts. It never looks inside a save: the game knows how to read old ones.
//
// POST /load { code }                             -> 200 { copies: [{ rev, at, save }] }, newest first, or 404
// POST /save { code, device, base, keep, save }   -> 200 { rev, at }, or 409 when another device saved since `base`
//
// Everything is sent as plain text, because a browser asks for permission first with any other type, and that counts as a request.

/** The little of Cloudflare's database that is used here. */
interface Statement { bind(...values: unknown[]): Statement; first<T>(): Promise<T | null>; all<T>(): Promise<{ results: T[] }>; run(): Promise<{ meta: { changes: number } }> }
export interface Env { DB: { prepare(sql: string): Statement; batch(all: Statement[]): Promise<{ meta: { changes: number } }[]> }; ORIGINS: string; LIMIT?: { limit(o: { key: string }): Promise<{ success: boolean }> } }

/** Copies to keep of each kind, days and replaced shops, and the largest save in letters, which leaves room for thousands of old songs. */
const DAYS = 5, REPLACED = 5, LARGEST = 200_000, DAY = 24 * 3600_000;

const hash = async (code: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('music-alley ' + code)))].map(n => n.toString(16).padStart(2, '0')).join('');
type Answer = [status: number, body: object];

async function load(db: Env['DB'], id: string): Promise<Answer> {
  const [now, before] = await Promise.all([db.prepare('SELECT rev, at, data FROM saves WHERE id = ?').bind(id).all<Copy>(), db.prepare('SELECT rev, at, data FROM older WHERE id = ? ORDER BY rev DESC').bind(id).all<Copy>()]);
  return now.results.length ? [200, { copies: [...now.results, ...before.results].map(({ rev, at, data }) => ({ rev, at, save: JSON.parse(data) })) }] : [404, {}];
}
interface Copy { rev: number; at: number; data: string }

async function save(db: Env['DB'], id: string, { device, base, keep, save }: Record<string, any>, at: number): Promise<Answer> {
  const data = JSON.stringify(save);
  if (typeof device != 'string' || !/^[\w-]{8,40}$/.test(device) || !Number.isInteger(save?.v) || !Array.isArray(save.depts) || data.length > LARGEST) return [400, {}];
  const now = await db.prepare('SELECT rev, at, device FROM saves WHERE id = ?').bind(id).first<{ rev: number; at: number; device: string }>();
  if (!now) {
    const { meta } = await db.prepare('INSERT INTO saves (id, rev, at, device, data) VALUES (?, 1, ?, ?, ?) ON CONFLICT DO NOTHING').bind(id, at, device, data).run();
    return meta.changes ? [200, { rev: 1, at }] : [409, {}];
  }
  // whoever saved last may go on, even if it never heard that its last save arrived
  if (now.rev !== base && now.device != device) return [409, {}];
  // the last copy of a day stays when the first one of another day comes
  const day = (t: number) => Math.floor(t / DAY), aside = keep || day(now.at) != day(at), kept = keep ? 1 : 0;
  // all or nothing, and nothing if another device was faster
  const done = await db.batch([
    ...aside ? [
      db.prepare('INSERT INTO older (id, rev, at, kept, data) SELECT id, rev, at, ?, data FROM saves WHERE id = ? AND rev = ? ON CONFLICT DO NOTHING').bind(kept, id, now.rev),
      db.prepare('DELETE FROM older WHERE id = ?1 AND kept = ?2 AND rev NOT IN (SELECT rev FROM older WHERE id = ?1 AND kept = ?2 ORDER BY rev DESC LIMIT ?3)').bind(id, kept, keep ? REPLACED : DAYS),
    ] : [],
    db.prepare('UPDATE saves SET rev = rev + 1, at = ?, device = ?, data = ? WHERE id = ? AND rev = ?').bind(at, device, data, id, now.rev),
  ]);
  return done.at(-1)!.meta.changes ? [200, { rev: now.rev + 1, at }] : [409, {}];
}

async function answer(request: Request, env: Env): Promise<Answer> {
  const what = new URL(request.url).pathname;
  if (request.method != 'POST' || what != '/load' && what != '/save') return [404, {}];
  if (env.LIMIT && !(await env.LIMIT.limit({ key: request.headers.get('cf-connecting-ip') ?? '' })).success) return [429, {}];
  if (+(request.headers.get('content-length') ?? 0) > LARGEST * 4) return [413, {}];
  let body: any; try { body = JSON.parse(await request.text()); } catch { return [400, {}]; }
  const code = typeof body?.code == 'string' ? readCode(body.code) : null; if (!code) return [400, {}];
  const id = await hash(code);
  return what == '/load' ? load(env.DB, id) : save(env.DB, id, body, Date.now());
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const from = request.headers.get('origin') ?? ''; if (!env.ORIGINS.split(' ').includes(from)) return new Response(null, { status: 403 });
    let result: Answer; try { result = await answer(request, env); } catch (e) { console.error(e); result = [500, {}]; }
    return new Response(JSON.stringify(result[1]), { status: result[0], headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'access-control-allow-origin': from, vary: 'origin' } });
  },
};
