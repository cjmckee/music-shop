{
  const LOOKS = [
    ['tower', 'Tower', 'The tower', 'The version you have already played. Each department is a floor, and you scroll up.', 'Clear, tidy and proven.', 'It looks a lot like Tiny Tower.', 'Swipe up and down'],
    ['street', 'Street', 'Instrument Street', 'Every department is a building shaped like a giant instrument. The street gets longer as you grow, and the band plays in the garage at the end.', 'Instantly says music. Each new shop is a landmark, and venues could sit on the same street.', 'You see one shop at a time. The yellow arrows point to customers and crates waiting further along.', 'Swipe sideways'],
    ['floor', 'Open floor', 'The open floor', 'One cozy room seen from above. Knock through walls to make space. The band plays on a small stage at the back.', 'The whole shop is visible at once, and players could arrange it their own way.', 'Space is limited, and it leans towards Kairosoft.', 'Tap a wall to knock through'],
    ['record', 'Record', 'The record', 'The shop rides on a giant spinning record. Flick it to spin. Instruments in stock play a note when they pass the needle, and the band plays on top.', 'Like nothing else, and fun to touch. Your stock becomes a tune.', 'Things move and hide at the back, so it is the hardest to read.', 'Flick to spin it']
  ], STAGES = [['opening-day', 'Day one'], ['the-band', 'Band arrives'], ['on-tour', 'Full size']];
  let l = 'street', s = 'on-tour'; const q = x => document.querySelector(x), toast = t => { const e = q('#toast'); e.textContent = t; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 2200); };
  function draw() {
    q('#looks').innerHTML = LOOKS.map(x => `<button data-l="${x[0]}" aria-pressed="${x[0] == l}">${x[1]}</button>`).join(''); q('#stages').innerHTML = STAGES.map(x => `<button data-s="${x[0]}" aria-pressed="${x[0] == s}">${x[1]}</button>`).join('');
    const x = LOOKS.find(x => x[0] == l); q('#pitch').innerHTML = `<h2>${x[2]}</h2><p>${x[3]}</p><h3>Best thing about it</h3><p>${x[4]}</p><h3>Watch out for</h3><p>${x[5]}</p>`; toast(x[6]);
  }
  const set = (a, b) => { l = a; s = b; shop.style(l); shop.go(s); history.replaceState(null, '', '#' + l); draw(); };
  q('#looks').onclick = e => { const b = e.target.closest('[data-l]'); if (b) set(b.dataset.l, s); }; q('#stages').onclick = e => { const b = e.target.closest('[data-s]'); if (b) set(l, b.dataset.s); };
  const h = location.hash.slice(1); set(LOOKS.some(x => x[0] == h) ? h : 'street', 'on-tour');
}
