import { hadSave, notify } from '../store.ts';

// The icon on the home screen, and asking the browser not to clear the save.

/** Android's own question, kept until the player taps the row in Settings. */
interface Question extends Event { prompt(): Promise<unknown> }
let question: Question | null = null;
const PLAYTEST = !!import.meta.env.VITE_PLAYTEST;
if (!PLAYTEST) {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); question = e as Question; notify(); });
  addEventListener('appinstalled', () => { question = null; notify(); });
}

/** Only iPhones and iPads have this: true when opened from the icon. */
const apple = (navigator as { standalone?: boolean }).standalone;
/** How to get the icon here. 'ask': the browser has its own question. 'steps': an iPhone, where the player does it by hand. Pages inside other apps cannot do it, and those leave out Safari's name. */
export const addHome = (): 'ask' | 'steps' | null => PLAYTEST ? null : question ? 'ask' : apple === false && navigator.maxTouchPoints > 1 && /Safari\//.test(navigator.userAgent) ? 'steps' : null;
export function askHome() { const q = question; question = null; notify(); q?.prompt().catch(() => {}); }

/** An iPhone keeps a separate save for the icon, so a shop that was started in the browser has to be brought along. */
export const bringShop = () => apple === true && !hadSave;

const ASKED = 'music-shop-keep', WEEK = 7 * 24 * 3600_000;
/** Asks for the save never to be cleared. Not on the first visit, and once a week at most, because some browsers put the question to the player. */
export async function keepSave() {
  if (PLAYTEST || !hadSave) return;
  try { if (await navigator.storage.persisted() || Date.now() - +(localStorage.getItem(ASKED) ?? 0) < WEEK) return; localStorage.setItem(ASKED, String(Date.now())); await navigator.storage.persist(); } catch { /* this browser has no such thing */ }
}
