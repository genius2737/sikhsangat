// Amritvela Trust local recordings (feat_amritvela_local, default off): pure helpers, no React Native imports so
// `npm run test:amritvela` can load them in Node. The server lists approved files only (backend/amritvelalocal.js);
// this file also refuses anything that is not a plain, approved-looking track, so a Not-approved row never shows.
import type { ListenItem } from '../listen/logic.ts';

export type LocalTrack = { id: string; title: string; artist: string; date: string; durationSec: number; file: string };

// New Punjabi and Hindi lines are needs-review: a Punjabi and a Hindi reader must check them.
export const LOCAL_TEXT = {
  heading: 'Recordings from the Trust',
  headingPa: 'ਟਰੱਸਟ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ',
  headingHi: 'ट्रस्ट की रिकॉर्डिंग',
  credit: 'Recording by Amritvela Trust, shared with their permission.',
  creditPa: 'ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਟਰੱਸਟ ਦੀ ਰਿਕਾਰਡਿੰਗ, ਉਨ੍ਹਾਂ ਦੀ ਇਜਾਜ਼ਤ ਨਾਲ।',
  creditHi: 'अमृत वेला ट्रस्ट की रिकॉर्डिंग, उनकी अनुमति से।',
  loading: 'Loading the recordings…',
  empty: 'No recordings are available here yet.',
  error: 'The recordings could not be loaded. The trust\'s online players below still work.',
  offline: 'You are offline. The trust\'s online players below work when you are back online.',
  search: 'Search recordings',
  none: 'No recording matches.',
  play: 'Play',
  pause: 'Pause',
  failed: 'This recording could not be played here. Use the trust\'s online player below.',
  artist: 'Bhai Gurpreet Singh (Rinku Veer Ji)',
};

export const audioUrl = (server: string, file: string) => (server ? `${server}/api/amritvela/audio/${encodeURIComponent(file)}` : '');
const plain = (f: unknown): f is string => typeof f === 'string' && f.length > 0 && f === f.split(/[\\/]/).pop() && !f.includes('..') && /\.(mp3|m4a|ogg)$/i.test(f);

// The tracks to show: only well-formed rows from the server's approved list. Anything else is dropped.
export function cleanLocal(raw: unknown): LocalTrack[] {
  const rows = raw && typeof raw === 'object' && Array.isArray((raw as { tracks?: unknown }).tracks) ? (raw as { tracks: unknown[] }).tracks : [];
  const out: LocalTrack[] = [];
  for (const r of rows.slice(0, 2000)) {
    const o = r as Record<string, unknown>;
    if (!o || !plain(o.file) || o.status === 'Not approved') continue;
    out.push({ id: o.file, file: o.file, title: String(o.title || o.file), artist: String(o.artist || ''), date: String(o.date || ''), durationSec: Number(o.durationSec) > 0 ? Number(o.durationSec) : 0 });
  }
  return out;
}

export const filterLocal = (tracks: LocalTrack[], q: string) => {
  const s = q.trim().toLowerCase();
  return s ? tracks.filter((t) => `${t.title} ${t.artist} ${t.date}`.toLowerCase().includes(s)) : tracks;
};

export const clock = (sec: number) => (sec > 0 ? `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}` : '');

export function listenItem(server: string, t: LocalTrack): ListenItem | null {
  const url = audioUrl(server, t.file);
  if (!url) return null;
  return { key: `amritvela:${t.id}`, id: t.id, kind: 'amritvela', title: t.title, artist: t.artist || LOCAL_TEXT.artist, theme: t.date, note: '', url, license: LOCAL_TEXT.credit, credit: LOCAL_TEXT.credit };
}
