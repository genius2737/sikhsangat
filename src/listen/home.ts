// Where "Open player" on the small player leads: each kind of recording goes back to its own page (critique H39).
// Pure, so plain Node tests run it.
import type { ListenKind } from './logic.ts';

type Item = { key: string; id: string; kind: ListenKind; report?: unknown; page?: string; home?: string };

// An address inside this app ("/view?url=..."), never another site's.
export const cleanHome = (v: unknown): string => (typeof v === 'string' && v.length <= 3000 && /^\/(?![/\\])\S*$/.test(v) ? v : '');

// The address of the screen on now, with what it was opened with ("/library/album?id=.."). Dynamic parts ([id]) are
// already in the path, so they are left out of the query.
export function pageAddress(path: string, params: Record<string, string | string[] | undefined>): string {
  const inPath = new Set(path.split('/').filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch { return p; } }));
  const q = Object.entries(params).filter(([, v]) => typeof v === 'string' && v !== '' && !inPath.has(v)).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v as string)}`);
  return cleanHome(path + (q.length ? `?${q.join('&')}` : ''));
}

// The Hukamnama of the day it was played for ("hukamnama:2026-12-24", "katha:2026-12-24").
export const hukamnamaHome = (id: string): string => {
  const d = /(\d{4}-\d{2}-\d{2})$/.exec(id);
  return d ? `/daily-hukamnama?date=${d[1]}` : '/daily-hukamnama';
};

// Recordings saved by an older version of the app carried the kind 'vyakhya' for these two.
export function kindOfKey(kind: ListenKind, key: string): ListenKind {
  if (key.startsWith('daily-hukamnama:')) return 'hukamnama';
  if (key.startsWith('vyakhya:sangrand-')) return 'sangrand';
  return kind;
}

export function playerHome(item: Item, listenOn: boolean): string {
  const kind = kindOfKey(item.kind, item.key);
  if (kind === 'hukamnama') return cleanHome(item.home) || hukamnamaHome(item.id);
  if (kind === 'sangrand') return '/sangrand';
  if (kind === 'library') return '/library';
  if (kind === 'vyakhya') return '/vyakhya';
  if (kind === 'sehaj') return '/sehaj-paath';
  if (kind === 'amritvela') return '/amritvela';
  // Stations play from the Listen tab or the Radio screen; the bar opens whichever the app shows.
  if (item.report && item.page && !listenOn) return '/radio';
  return cleanHome(item.home) || '/listen';
}
