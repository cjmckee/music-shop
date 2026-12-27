import { ALBUM_FAME, ALBUM_LINES, ALBUM_SONGS, ALBUMS } from '../content/albums.ts';
import { albumFame, albums, nextAlbum, type Album } from '../sim/band.ts';
import { open, show, state } from '../store.ts';
import { sfx } from '../audio/sound.ts';
import { FameShare, Pic, Stars, Title } from './bits.tsx';

// The third page of the Book: old songs, five to an album.

/** The cover with the record looking out. at: its place in the row, or null for one that is not finished. */
export function Cover({ at, size }: { at: number | null; size: number }) {
  const look = at == null ? null : ALBUMS[at % ALBUMS.length]!;
  return <span class={'cover' + (look ? '' : ' todo')} style={{ '--s': size + 'px', '--bg': look?.cover }}><Pic id="record" locked={!look} /><span>{look && <Pic id={look.art} />}</span></span>;
}
export const AlbumIcon = () => <Cover at={nextAlbum(state.band!).have ? null : albums(state.band!).length - 1} size={40} />;

/** fresh: it was finished a moment ago. */
export function AlbumSheet({ album: a, fresh = false }: { album: Album; fresh?: boolean }) {
  return <>{fresh ? <h2 id="sheet-title">The album is out!</h2> : <Title>In the Book</Title>}
    <div class="prize legendary"><Cover at={a.at} size={fresh ? 104 : 96} /><h3>{a.name}</h3><Stars n={a.stars} size={26} /></div><div class="say small">"{ALBUM_LINES[a.stars - 1]}"</div>
    <div class="lines">{a.songs.map(x => <div key={x.name}><b>{x.name}</b><Stars n={x.stars} /></div>)}</div>
    <div class="total"><b>Every show</b><FameShare share={a.stars * ALBUM_FAME} /></div>
    {fresh && <button class="btn wide stick" onClick={() => { open(null); show('book', 'albums'); }}>Into the Book</button>}</>;
}

/** Newest first, below the one that is filling up. */
export function Albums() {
  const b = state.band!, next = nextAlbum(b), all = albums(b);
  return <>{all.length > 0 && <div class="total"><b>Every show</b><FameShare share={albumFame(b)} /></div>}
    <div class="album"><Cover at={null} size={66} /><div><h3>{next.name}</h3><span class="dots" role="img" aria-label={`${next.have} of ${ALBUM_SONGS} songs`}>{Array.from({ length: ALBUM_SONGS }, (_, i) => <u key={i} class={i < next.have ? 'on' : ''} />)}</span></div><b>{next.have} of {ALBUM_SONGS}</b></div>
    {all.toReversed().map(a => <button key={a.at} class="album" data-album={a.at} onClick={() => { sfx.tap(); open({ kind: 'album', album: a }); }}><Cover at={a.at} size={66} /><div><h3>{a.name}</h3><Stars n={a.stars} /></div><FameShare share={a.stars * ALBUM_FAME} /></button>)}</>;
}
