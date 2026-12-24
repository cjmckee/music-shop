import { render } from 'preact';
import '@fontsource/jersey-10/latin-400.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-800.css';
import './styles.css';
import { wake } from './audio/sound.ts';
import { App } from './ui/App.tsx';

addEventListener('pointerdown', wake, true);
addEventListener('keydown', wake, true);
render(<App />, document.getElementById('app')!);
