// One GET to the backend's /api/library/, shared by the hooks and by "Save for offline".
import { API_URL } from '@/content';

const TIMEOUT_MS = 12000;

export class HttpError extends Error { constructor(public status: number) { super(String(status)); } }

// fetch rejects with a TypeError (or an abort) when there is no connection; an HttpError means the server answered.
export async function getJson(path: string): Promise<unknown> {
  if (!API_URL) throw new TypeError('no server');
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(`${API_URL}/api/library/${path}`, { signal: ctl.signal });
    if (!r.ok) throw new HttpError(r.status);
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}

export const wordsPath = (id: string) => `track/${encodeURIComponent(id)}/words`;
export const linesPath = (id: string) => `track/${encodeURIComponent(id)}/lines`;
export const pitchPath = (id: string) => `track/${encodeURIComponent(id)}/pitch`;
export const singWordsPath = (id: string) => `track/${encodeURIComponent(id)}/singwords`;
// The music-only track of a kirtan recording (Sing Kirtan, feat_sing_backing): played straight from this address.
export const backingUrl = (id: string) => (API_URL ? `${API_URL}/api/library/track/${encodeURIComponent(id)}/backing` : '');

// Whether the server has a music-only track for this recording: a HEAD request, no download. true / false, or null when
// it could not be asked (offline): then no switch is shown.
export async function hasBacking(id: string): Promise<boolean | null> {
  const url = backingUrl(id);
  if (!url) return null;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(url, { method: 'HEAD', signal: ctl.signal });
    return r.ok ? true : r.status === 404 ? false : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
