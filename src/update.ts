import { toast } from './store.ts';

/** Gets the newest version and starts it. */
export async function update() {
  // a plain reload may be given the old page from the browser's own cache, so that is refreshed first
  try { await fetch(location.href, { cache: 'reload' }); } catch { if (!navigator.onLine) return toast('No connection.'); }
  location.reload();
}
