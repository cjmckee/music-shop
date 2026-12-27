// A click only counts where the finger went down. The street answers as a finger lifts, and panels open or jobs finish
// just then too. The click that follows would otherwise press whatever has just appeared underneath, or close the panel.

const own = (t: EventTarget | null) => (t as Element | null)?.closest?.('button,input,textarea,canvas,#shade') ?? null;

export function guardClicks() {
  let down: Element | null = null;
  addEventListener('pointerdown', e => { down = own(e.target); }, true);
  // the keyboard clicks without a finger, and has no detail
  addEventListener('click', e => { const on = own(e.target); if (e.detail && on && on != down) { e.stopPropagation(); e.preventDefault(); } }, true);
}
