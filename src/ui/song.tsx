import { useEffect, useMemo, useRef } from 'preact/hooks';
import { person } from '../art/people.ts';
import { INK } from '../art/draw.ts';
import { player } from '../art/player.ts';
import { art } from '../art/sprites.ts';
import { sfx, tone } from '../audio/sound.ts';
import { MEMBERS, SCORES } from '../content/band.ts';
import { BEAT, LEAD, NEARLY, PERFECT, TUNES } from '../content/tunes.ts';
import { game, tipNow } from '../game.ts';
import { goes, isAway, jamScore, jamShare, onStage, starChance, type Score } from '../sim/band.ts';
import { state } from '../store.ts';
import { tryName, TryPic } from './band.tsx';
import { Pic, Title } from './bits.tsx';

const LANE = ['#ff7a6a', '#ffc53d', '#4fd8c0'], KEYS = ['1', '2', '3'];
/** The tune before this one, so that the same one never comes twice in a row. */
let lastTune = -1;

/**
 * Tap a pad when its note reaches the line. The meter fills towards a better chance of one more star.
 * Every song is played: leaving ends the game with the lowest score. Only when the page itself goes away
 * does the song wait for another go.
 */
export function JamSheet() {
  const canvas = useRef<HTMLCanvasElement>(null), meter = useRef<HTMLElement>(null), star = useRef<HTMLElement>(null), chance = useRef<HTMLElement>(null), strike = useRef<(lane: number) => void>(() => {});
  const tune = useMemo(() => { const n = TUNES.length; let i = Math.floor(Math.random() * n); if (i == lastTune) i = (i + 1) % n; lastTune = i; return TUNES[i]!; }, []);
  useEffect(() => {
    const notes = tune.map(([beat, lane, midi]) => ({ at: LEAD + beat * BEAT, lane, midi, state: '' as '' | 'hit' | 'missed' })), end = notes.at(-1)!.at + 1.2, flash = [0, 0, 0];
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let t = 0, hits = 0, wrong = 0, score: Score = 0, combo = 0, word = '', wordFor = 0, beat = -1, last = performance.now(), id = 0;
    const count = () => {
      const share = jamShare(hits, wrong, notes.length), now = jamScore(share); if (meter.current) meter.current.style.width = share * 100 + '%'; if (now == score) return;
      if (now > score) sfx.good(); score = now; if (chance.current) chance.current.textContent = starChance(state.band!, now) + '%'; if (star.current) star.current.dataset.score = `${now}`;
    };
    strike.current = lane => {
      if (tipNow()) return; flash[lane] = 1; const n = notes.find(n => !n.state && n.lane == lane && Math.abs(n.at - t) < NEARLY);
      if (!n) { tone(41, .07, 'sawtooth', .04); combo = 0; if (t > LEAD - .5) { wrong++; count(); } return; }
      n.state = 'hit'; hits++; combo++; word = Math.abs(n.at - t) < PERFECT ? 'Perfect!' : 'Nice'; wordFor = .5;
      tone(n.midi + 12, .28, 'square', .07); tone(n.midi, .3, 'triangle', .14);
      count();
    };
    const keys = (e: KeyboardEvent) => { const lane = KEYS.indexOf(e.key); if (lane >= 0 && !e.repeat) { e.preventDefault(); strike.current(lane); } }; addEventListener('keydown', keys);
    const frame = (now: number) => {
      // a hidden page gets no frames, so the song waits. It also waits for the cat to finish
      const dt = tipNow() ? 0 : Math.min(.1, (now - last) / 1000); t += dt; last = now; const c = canvas.current; if (!c) return;
      const dpr = Math.min(devicePixelRatio || 1, 3), W = Math.round(c.clientWidth * dpr), H = Math.round(c.clientHeight * dpr); if (c.width != W || c.height != H) { c.width = W; c.height = H; }
      const k = Math.max(1, Math.floor(W / 170)), g = c.getContext('2d')!, w = Math.ceil(W / k), h = Math.ceil(H / k), line = h - 14, lane = Math.floor(w / 3), speed = 62;
      const R = (x: number, y: number, w: number, h: number, col: string) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); }, T = (t: string, y: number, size: number, col: string) => { g.font = `400 ${size}px "Jersey 10",Impact,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(t, w / 2 + 1, y + 1); g.fillStyle = col; g.fillText(t, w / 2, y); };
      g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = false;
      const b = Math.floor((t - LEAD) / BEAT); if (b != beat) { beat = b; if (t > LEAD - 4 * BEAT && t < end - .8) tone(b % 2 ? 45 : 33, .08, 'triangle', .16); }
      R(0, 0, w, h, '#241a44');
      for (let i = 0; i < 3; i++) { const x = i * lane; R(x + 1, 0, lane - 2, h, i % 2 ? '#33275e' : '#2d2254'); if (flash[i]! > 0) { g.globalAlpha = flash[i]! * .35; R(x + 1, 0, lane - 2, h, LANE[i]!); g.globalAlpha = 1; flash[i]! -= dt * 4; } R(x + 3, line - 8, lane - 6, 16, INK); R(x + 5, line - 6, lane - 10, 12, '#4a3c80'); }
      for (let i = b; i < b + 8; i++) { const y = line - (LEAD + i * BEAT - t) * speed; if (y > 0 && y < line) R(0, y, w, 1, '#ffffff18'); } R(0, line, w, 1, '#fff');
      const on = onStage(state.band!); on.forEach((m, i) => { const x = Math.round(w / 2 + (i - (on.length - 1) / 2) * 30), hop = !calm && combo > 4 ? Math.round(Math.abs(Math.sin(t * 8)) * 3) : 0; g.globalAlpha = .9; if (isAway(state.band!)) g.drawImage(person(MEMBERS[m.id]!.look), x - 9, 8 - hop); else player(g, MEMBERS[m.id]!.look, m.product, m.grade, x, 34, i >= on.length / 2, hop); g.globalAlpha = 1; });
      for (const n of notes) {
        if (!n.state && t - n.at > NEARLY) { n.state = 'missed'; combo = 0; } if (n.state) continue;
        const x = n.lane * lane + Math.floor(lane / 2), y = line - (n.at - t) * speed; if (y < -12) continue;
        R(x - 16, y - 7, 32, 14, INK); R(x - 15, y - 6, 30, 12, LANE[n.lane]!); R(x - 15, y - 6, 30, 3, '#ffffff88'); g.drawImage(art('note'), x - 7, Math.round(y - 7), 14, 14);
      }
      wordFor -= dt; if (t < LEAD - .5) T('Ready...', h / 2, 22, '#fff'); else if (wordFor > 0) T(word, h / 2, 20, '#ffe08a');
      if (t > end) game.finishSong(score); else id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame); return () => { cancelAnimationFrame(id); removeEventListener('keydown', keys); };
  }, [tune]);
  return <><Title leave={() => game.finishSong(0)}>Write a song</Title>
    <div class="tries">{goes(state.band!).map((x, i) => <i key={i} role="img" aria-label={x.take == null ? `${tryName(x)} has a try` : tryName(x)}><TryPic {...x} /></i>)}<span class="meter"><span><i ref={meter} style={{ width: 0 }} />{SCORES.slice(1).map(x => <u key={x.name} style={{ left: x.from * 100 + '%' }} />)}</span></span><i ref={star} class="more" role="img" aria-label="A chance of one more star"><Pic id="star" size={22} /><b ref={chance}>{starChance(state.band!, 0)}%</b></i></div>
    <canvas id="jam" ref={canvas} aria-hidden="true" />
    <div class="pads">{LANE.map((color, i) => <button key={i} style={{ background: color }} aria-label={`Lane ${i + 1}`} onPointerDown={e => { e.preventDefault(); strike.current(i); }} onClick={e => { if (!e.detail) strike.current(i); }}>{i + 1}</button>)}</div></>;
}
