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
