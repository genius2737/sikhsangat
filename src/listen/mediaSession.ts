// Lock-screen and notification controls on the web (feat_lockscreen_controls, off by default): the browser Media Session
// API shows the title and ragi and routes Play, Pause, Next, Previous and Back / Forward 10 s to the shared player.
// On the phone app expo-audio does this natively (PlayerProvider start(): setActiveForLockScreen).
// Not possible here: embedded YouTube / SoundCloud players (they play inside their own frame and own their own session).
import { SEEK_STEP } from './queue';
import type { ListenItem } from './logic';

type Session = {
  metadata: unknown;
  playbackState: 'none' | 'paused' | 'playing';
  setActionHandler: (action: string, handler: (() => void) | null) => void;
  setPositionState?: (s?: { duration: number; position: number; playbackRate: number }) => void;
};

export type MediaMeta = { title: string; artist: string; album: string };

export function metaOf(it: ListenItem): MediaMeta {
  return {
    title: it.title,
    artist: it.kind === 'radio' ? it.note || 'Live radio' : it.artist || 'Kirtan',
    album: (it.kind === 'library' || it.kind === 'vyakhya') && it.theme ? it.theme : 'Sangat Saathi',
  };
}

// Which actions to offer: Next and Previous only with a list, seek only for a recording (a live radio has no position).
export function actionsFor(o: { hasNext: boolean; hasPrev: boolean; live: boolean }): string[] {
  const a = ['play', 'pause'];
  if (o.hasNext) a.push('nexttrack');
  if (o.hasPrev) a.push('previoustrack');
  if (!o.live) a.push('seekbackward', 'seekforward', 'seekto');
  return a;
}

export function sessionOf(): Session | null {
  const nav = (typeof navigator !== 'undefined' ? navigator : null) as (Navigator & { mediaSession?: Session }) | null;
  return nav?.mediaSession ?? null;
}

export type Controls = {
  play: () => void; pause: () => void; next: () => void; prev: () => void;
  seekBy: (s: number) => void; seekTo: (s: number) => void;
};

// Sets the title, state and handlers; returns a cleanup. A browser without the API does nothing.
export function attach(
  ms: Session | null,
  it: ListenItem | null,
  o: { playing: boolean; hasNext: boolean; hasPrev: boolean; duration: number; position: number },
  c: Controls,
): () => void {
  if (!ms || !it) return () => {};
  const M = (globalThis as { MediaMetadata?: new (m: { title: string; artist: string; album: string }) => unknown }).MediaMetadata;
  const m = metaOf(it);
  try { if (M) ms.metadata = new M({ title: m.title, artist: m.artist, album: m.album }); } catch {}
  ms.playbackState = o.playing ? 'playing' : 'paused';
  const live = it.kind === 'radio';
  const on = actionsFor({ hasNext: o.hasNext, hasPrev: o.hasPrev, live });
  const handlers: Record<string, (d?: { seekOffset?: number; seekTime?: number }) => void> = {
    play: c.play, pause: c.pause, nexttrack: c.next, previoustrack: c.prev,
    seekbackward: (d) => c.seekBy(-(d?.seekOffset || SEEK_STEP)),
    seekforward: (d) => c.seekBy(d?.seekOffset || SEEK_STEP),
    seekto: (d) => { if (typeof d?.seekTime === 'number') c.seekTo(d.seekTime); },
  };
  for (const a of Object.keys(handlers)) {
    try { ms.setActionHandler(a, on.includes(a) ? (handlers[a] as () => void) : null); } catch {}
  }
  try {
    if (!live && o.duration > 0 && ms.setPositionState) ms.setPositionState({ duration: o.duration, position: Math.min(o.position, o.duration), playbackRate: 1 });
  } catch {}
  return () => { for (const a of Object.keys(handlers)) { try { ms.setActionHandler(a, null); } catch {} } };
}

// The position bar alone (after a seek or a pause). Nothing for a live stream or an unknown length.
export function setPositionState(ms: Session | null, duration: number, position: number) {
  try {
    if (ms?.setPositionState && duration > 0 && isFinite(duration)) ms.setPositionState({ duration, position: Math.max(0, Math.min(position, duration)), playbackRate: 1 });
  } catch {}
}
