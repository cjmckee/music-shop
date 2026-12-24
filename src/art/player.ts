import { person, type Look } from './people.ts';
import { art } from './sprites.ts';

/** Someone holding what they play, with their feet at x, y. */
export function player(g: CanvasRenderingContext2D, look: Look, plays: string, grade: number, x: number, y: number, flip = false, hop = 0) {
  g.fillStyle = '#0004'; g.fillRect(x - 7, y - 1, 14, 2);
  g.save(); g.translate(x, y - 25 - hop); if (flip) g.scale(-1, 1); g.drawImage(person(look), -9, 0); g.restore();
  g.drawImage(art(plays, grade), x - 8 + (flip ? -3 : 3), y - 16 - hop, 17, 17);
}

const urls = new Map<string, string>();
/** 28 x 30. */
export function portraitUrl(id: string, look: Look, plays: string, grade: number): string {
  const key = [id, plays, grade].join(); let u = urls.get(key);
  if (!u) { const c = document.createElement('canvas'); c.width = 28; c.height = 30; const g = c.getContext('2d')!; g.imageSmoothingEnabled = false; player(g, look, plays, grade, 13, 28); urls.set(key, u = c.toDataURL()); }
  return u;
}
