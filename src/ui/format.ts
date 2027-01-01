export const money = (n: number) => '$' + (n >= 1e9 ? (n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e5 ? Math.floor(n / 1e3) + 'k' : Math.floor(n).toLocaleString('en-US'));
export const clock = (s: number) => `${Math.floor(Math.ceil(s) / 60)}:${String(Math.ceil(s) % 60).padStart(2, '0')}`;
export function duration(s: number): string {
  s = Math.max(1, Math.ceil(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
  return h ? `${h} h${m ? ` ${m} min` : ''}` : m ? `${m} min${sec && m < 5 ? ` ${sec} s` : ''}` : `${sec} s`;
}
/** For anything as long as a tour, where nobody counts the seconds. */
export const hours = (s: number) => s >= 3600 && s % 3600 < 60 ? `${Math.floor(s / 3600)} h` : duration(s);
/** Fame, which has no end: 893,925 and then 27.7M. */
export const big = (n: number) => { const [k, unit] = n >= 1e12 ? [1e12, 'T'] : n >= 1e9 ? [1e9, 'B'] : n >= 1e6 ? [1e6, 'M'] : [1, '']; const m = n / k; return unit ? m.toFixed(m < 9.995 ? 2 : m < 99.95 ? 1 : 0) + unit : Math.floor(n).toLocaleString('en-US'); };
/** How long ago something was, for people: nobody counts the seconds. */
export function ago(ms: number): string { const m = Math.floor(ms / 60_000), h = Math.floor(m / 60), d = Math.floor(h / 24); return m < 1 ? 'Just now' : h < 1 ? `${m} min ago` : d < 1 ? `${h} h ago` : d == 1 ? 'Yesterday' : `${d} days ago`; }
