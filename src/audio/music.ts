import { TRACKS, type Track } from '../content/music.ts';
import { distrust, reachable, source } from '../offline/songs.ts';
import { loudness, wake } from './sound.ts';

// Background music: every song once in a shuffled order, each fading into the next. Two audio elements take turns.
// Fades use GainNodes, because iPhones ignore an element's own volume.

/** How loud the music is under the sound effects, 0 to 1, with both sliders where they start. */
const MUSIC_LEVEL = .2;
/** The share of that left while the player has to listen to something else, and the seconds to get there. */
const HUSHED = .2, HUSH_FADE = .4;
/** Seconds: one song fading into the next at its end, and any change the player asks for. */
const FADE = 3, QUICK_FADE = .35;
/** The next song starts loading this many seconds before it is needed. */
const LOAD_AHEAD = 20;
/** One silent sample. iPhones only let an element play later if it first played during a tap. */
const SILENCE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';

/** Every song once, in a random order that does not begin with the one that just played. */
export function shuffled(count: number, last = -1, random = Math.random): number[] {
  const a = Array.from({ length: count }, (_, i) => i), swap = (i: number, j: number) => { [a[i], a[j]] = [a[j]!, a[i]!]; };
  for (let i = count - 1; i > 0; i--) swap(i, Math.floor(random() * (i + 1)));
  if (count > 1 && a[0] == last) swap(0, 1 + Math.floor(random() * (count - 1)));
  return a;
}

/** An audio element with its fade. track: -1 while it holds no song. kept: it comes from the phone. free: the browser has let it play. leaving: the timer that stops it after fading out. */
interface Deck { el: HTMLAudioElement; gain: GainNode; track: number; kept: boolean; free: boolean; leaving: number; fadeIn: number; from: number; to: number; at: number; length: number }

let audio: AudioContext, out: GainNode | undefined, hushed = false, volume = 1, decks: Deck[] = [], on = true, broken = false, redraw = () => {};
/** cur: the deck being heard. now: the song playing, or about to. Both are places in a list, and -1 is no song. */
let cur = 0, now = -1, queue: number[] = [], past: number[] = [];
/** Songs that would not load since the last one that did. */
const failed = new Set<number>();
/** The player picked another song, which starts once the old one is quiet. */
let due = false, dueTimer = 0;

const level = () => MUSIC_LEVEL * volume * (hushed ? HUSHED : 1);
const active = () => on && !document.hidden;

/** Goes from however loud it is right now. Worked out here because browsers disagree about reading a gain during a fade. */
function fade(d: Deck, to: number, seconds: number) {
  const t = audio.currentTime, g = d.gain.gain; d.from += (d.to - d.from) * Math.min(1, (t - d.at) / d.length); d.to = to; d.at = t; d.length = Math.max(.01, seconds);
  g.cancelScheduledValues(0); g.setValueAtTime(d.from, t); g.linearRampToValueAtTime(to, t + d.length);
}
function halt(d: Deck) { clearTimeout(d.leaving); d.leaving = 0; d.el.pause(); d.from = d.to = 0; fade(d, 0, 0); }
function leave(d: Deck, seconds: number) { if (d.el.paused) return halt(d); fade(d, 0, seconds); clearTimeout(d.leaving); d.leaving = window.setTimeout(() => halt(d), seconds * 1000); }
function load(d: Deck, track: number) {
  halt(d); if (d.track == track) { d.el.currentTime = 0; return; }
  const { url, kept } = source(TRACKS[track]!.file); d.track = track; d.kept = kept;
  // some browsers only tell the worker which piece they want with this on
  if (kept && !d.el.crossOrigin) d.el.crossOrigin = 'anonymous';
  d.el.src = url;
}
/** Fades in once it is really playing. A browser that refuses gets asked again at the next tap, and a bad file has its own event. */
function play(d: Deck) { clearTimeout(d.leaving); d.leaving = 0; d.el.play().then(() => { d.free = true; }, () => {}); if (!d.el.paused && d.el.readyState > 2) fade(d, 1, d.fadeIn); }

/** Without a connection only the songs on the phone count, if there are any. */
const skipped = (i: number) => failed.has(i) || !reachable(TRACKS[i]!.file) && TRACKS.some(t => reachable(t.file));
const hopeless = () => TRACKS.every((_, i) => skipped(i));
/** The song after this one. */
function upcoming(): number {
  if (hopeless()) failed.clear();
  for (;;) { if (!queue.length) queue = shuffled(TRACKS.length, now); if (!skipped(queue[0]!)) return queue[0]!; queue.shift(); }
}

/** Starts the song in `now` on the other deck. */
function begin(fadeIn = QUICK_FADE) { clearTimeout(dueTimer); dueTimer = 0; due = false; cur = 1 - cur; const d = decks[cur]!; load(d, now); d.fadeIn = fadeIn; play(d); }

/** Changes the song. overlap: seconds for the old one to fade out under the new one. Without it the old one goes first, so quick taps never pile up songs. */
function change(track: number, overlap = 0) {
  now = track; queue = queue.filter(q => q != track);
  if (overlap) { leave(decks[cur]!, overlap); begin(overlap); }
  else { due = true; clearTimeout(dueTimer); dueTimer = 0; if (active()) { decks.forEach(d => leave(d, QUICK_FADE)); dueTimer = window.setTimeout(begin, QUICK_FADE * 1000); } }
  redraw();
}

/** Gets the right song playing, if there should be one. Does nothing when all is well. */
function ensure() {
  if (!decks.length || !active()) return;
  wake();
  if (now < 0) { if (hopeless()) return; now = upcoming(); queue.shift(); due = true; redraw(); }
  if (due) { if (!dueTimer) begin(); return; }
  const d = decks[cur]!; if (d.el.paused || d.leaving) { d.fadeIn = QUICK_FADE; play(d); }
}

function newDeck(out: AudioNode): Deck {
  const el = new Audio(), gain = audio.createGain(), d: Deck = { el, gain, track: -1, kept: false, free: false, leaving: 0, fadeIn: 0, from: 0, to: 0, at: 0, length: 1 };
  el.preload = 'auto'; gain.gain.value = 0; audio.createMediaElementSource(el).connect(gain).connect(out);
  const heard = () => d == decks[cur] && d.track >= 0 && !due && !d.leaving;
  el.addEventListener('playing', () => { if (!heard()) return; if (!active()) return el.pause(); failed.clear(); if (d.to != 1) fade(d, 1, d.fadeIn); });
  // the song's own clock decides when to move on, so nothing can go off while it is paused
  el.addEventListener('timeupdate', () => {
    const left = el.duration - el.currentTime, other = decks[1 - cur]!; if (!heard() || !active() || el.paused || other.leaving) return;
    if (left <= Math.min(FADE, el.duration / 2)) { past.push(now); change(upcoming(), Math.max(left, QUICK_FADE)); }
    else if (left < LOAD_AHEAD && other.track != upcoming()) load(other, upcoming());
  });
  // only when the fade was missed, such as a file that does not know its own length
  el.addEventListener('ended', () => { if (heard()) { past.push(now); change(upcoming()); } });
  el.addEventListener('error', () => {
    if (d.track < 0) return;
    // the copy on the phone is gone or won't play, so try the internet
    if (d.kept) { const { track } = d; distrust(TRACKS[track]!.file); d.track = -1; load(d, track); if (heard() && active()) { d.fadeIn = QUICK_FADE; play(d); } return; }
    failed.add(d.track); d.track = -1; if (d != decks[cur] || due) return;
    if (hopeless()) { now = -1; redraw(); } else change(upcoming());
  });
  return d;
}

/** Call during a tap or key press: browsers allow no music before one. */
export function wakeMusic() {
  if (broken || !active()) return;
  if (!decks.length) try {
    audio = wake()!; out = audio.createGain(); out.gain.value = level(); out.connect(audio.destination); decks = [newDeck(out), newDeck(out)];
    document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(dueTimer); dueTimer = 0; decks.forEach(halt); } else { failed.clear(); ensure(); } });
    // iPhones: keep to the silent switch, and leave the player's own music or podcast playing
    const session = (navigator as { audioSession?: { type: string } }).audioSession; if (session) session.type = 'ambient';
  } catch { broken = true; decks = []; return; }
  ensure();
  const spare = decks[1 - cur]!; if (!spare.free && !spare.leaving) { spare.track = -1; spare.el.src = SILENCE; spare.el.play().then(() => { spare.free = true; }, () => {}); }
}

/** Turns the music down for a moment, whichever song is on. */
export function hush(v: boolean) { if (v == hushed) return; hushed = v; out?.gain.setTargetAtTime(level(), audio.currentTime, HUSH_FADE / 3); }

/** Follows the slider, 0 to 1. At 0 the music stops. Up again resumes the same song, but the first time ever needs wakeMusic. */
export function setMusic(slider: number) {
  // at 0 the song fades out by itself, from however loud it was
  const v = slider > 0; if (v) { volume = loudness(slider); out?.gain.setTargetAtTime(level(), audio.currentTime, .02); }
  if (v == on) return; on = v;
  if (v) { failed.clear(); ensure(); } else { clearTimeout(dueTimer); dueTimer = 0; decks.forEach(d => leave(d, QUICK_FADE)); }
}
/** Called whenever the song changes, also by itself. */
export const onMusicChange = (f: () => void) => { redraw = f; };
/** Nothing before the first tap, with music off, or when no song will load. */
export const nowPlaying = (): Track | null => on && TRACKS[now] || null;

const chosen = (track: number) => { failed.clear(); change(track); };
export function playTrack(id: string) { const i = TRACKS.findIndex(t => t.id == id); if (i < 0 || !decks.length || i == now) return; if (now >= 0) past.push(now); chosen(i); }
export function nextTrack() { if (now < 0) return; past.push(now); chosen(upcoming()); }
/** The song before this one, or this one from the top. The one left behind comes next again. */
export function previousTrack() { if (now < 0) return; const from = now, to = past.pop() ?? now; chosen(to); if (to != from) queue = [from, ...queue.filter(q => q != from)]; }
