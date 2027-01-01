import { render } from 'preact';
import '@fontsource/jersey-10/latin-400.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-800.css';
import './styles.css';
import { wakeMusic } from './audio/music.ts';
import { wake } from './audio/sound.ts';
import { findSongs, openSongs } from './offline/songs.ts';
import { open } from './offline/update.ts';
import { App } from './ui/App.tsx';
import { guardClicks } from './ui/press.ts';

addEventListener('pointerdown', wake, true);
addEventListener('keydown', wake, true);
// a finger going down is not yet a tap to a browser, so music waits for it to lift
for (const e of ['touchend', 'click', 'keydown']) addEventListener(e, wakeMusic, true);
guardClicks();
// before the first tap, which starts the music
findSongs();
open(() => render(<App />, document.getElementById('app')!)).then(openSongs).catch(() => {});
