export const money = (n: number) => '$' + (n >= 1e9 ? (n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e5 ? Math.floor(n / 1e3) + 'k' : Math.floor(n).toLocaleString('en-US'));
export const clock = (s: number) => `${Math.floor(Math.ceil(s) / 60)}:${String(Math.ceil(s) % 60).padStart(2, '0')}`;
export function duration(s: number): string {
  s = Math.max(1, Math.ceil(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
  return h ? `${h} h${m ? ` ${m} min` : ''}` : m ? `${m} min${sec && m < 5 ? ` ${sec} s` : ''}` : `${sec} s`;
}
