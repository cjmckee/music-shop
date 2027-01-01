import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import worker, { type Env } from './worker.ts';

// The server without Cloudflare, for tests: the same code on the same kind of database, in memory.

export function database(): Env['DB'] {
  const db = new DatabaseSync(':memory:'); db.exec(readFileSync(new URL('./migrations/0001_saves.sql', import.meta.url), 'utf8'));
  const prepare = (sql: string, values: SQLInputValue[] = []): any => ({
    bind: (...v: SQLInputValue[]) => prepare(sql, v), now: () => ({ meta: { changes: Number(db.prepare(sql).run(...values).changes) } }),
    first: async () => db.prepare(sql).get(...values) ?? null, all: async () => ({ results: db.prepare(sql).all(...values) }), run: async () => prepare(sql, values).now(),
  });
  return { prepare, batch: async (all: any[]) => { db.exec('BEGIN'); try { const done = all.map(s => s.now()); db.exec('COMMIT'); return done; } catch (e) { db.exec('ROLLBACK'); throw e; } } };
}

/** Serves it on a free port to games from any of these places. */
export async function serve(env: Env) {
  const server = createServer(async (q, a) => {
    let body = ''; for await (const part of q) body += part;
    const r = await worker.fetch(new Request(`http://localhost${q.url}`, { method: q.method!, headers: q.headers as Record<string, string>, ...body && { body } }), env);
    a.writeHead(r.status, Object.fromEntries(r.headers)); a.end(await r.text());
  });
  await new Promise<void>(done => server.listen(0, done));
  return { url: `http://localhost:${(server.address() as AddressInfo).port}`, close: () => { server.closeAllConnections(); server.close(); } };
}
