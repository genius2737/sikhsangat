// Network calls for Kirtan Pothi: Gurbani from BaniDB (the same API and retry rules as the Reader), and the Library
// tracks for a Shabad from our backend. The audio itself is streamed by the shared player from each track's own link.
import { fetchJson } from '@/api/banidb';
import { API_URL } from '@/content';
import { SEARCH_TYPE, matchLines, parseAngShabads, parseKirtanList, parseSearch, parseShabad, parseTracks, type KirtanList, type PothiShabad, type PothiTrack, type ShabadRef, type SearchHit } from './logic';

const BASE = 'https://api.banidb.com/v2';
const RESULTS = 20;
const TRACKS_TIMEOUT_MS = 12000;

export async function fetchShabad(id: number): Promise<PothiShabad> {
  const s = parseShabad(await fetchJson(`${BASE}/shabads/${id}`));
  if (!s) throw new Error('BaniDB returned no Shabad');
  return s;
}

export type SearchKind = keyof typeof SEARCH_TYPE;
export type SearchPage = { hits: SearchHit[]; total: number; pages: number; page: number };
// Guru Granth Sahib only; raag (a BaniDB raag id) narrows it to one raag.
export async function searchPage(kind: SearchKind, q: string, page = 1, raag: number | null = null): Promise<SearchPage> {
  const url = `${BASE}/search/${encodeURIComponent(q)}?searchtype=${SEARCH_TYPE[kind]}&source=G&results=${RESULTS}&page=${page}${raag ? `&raag=${raag}` : ''}`;
  return { ...parseSearch(await fetchJson(url)), page };
}

export async function fetchAngShabads(ang: number): Promise<ShabadRef[]> {
  const out = parseAngShabads(await fetchJson(`${BASE}/angs/${ang}/G`));
  if (!out.length) throw new Error('BaniDB returned no lines');
  return out;
}

// The Shabads the dashboard attached kirtan to, with their source (for the filter). Empty without a backend.
export async function fetchKirtanList(): Promise<KirtanList> {
  if (!API_URL) return { sources: [], shabads: [] };
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TRACKS_TIMEOUT_MS);
  try {
    const r = await fetch(`${API_URL}/api/pothi/shabads`, { signal: ctl.signal });
    if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status });
    return parseKirtanList(await r.json());
  } finally {
    clearTimeout(timer);
  }
}

// Tracks the dashboard attached to this Shabad, then ones whose titles match its first and Rahao lines.
export async function fetchTracks(s: PothiShabad): Promise<PothiTrack[]> {
  if (!API_URL) return [];
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TRACKS_TIMEOUT_MS);
  try {
    const lines = encodeURIComponent(matchLines(s).join('|'));
    const r = await fetch(`${API_URL}/api/pothi/shabad/${s.id}/tracks?lines=${lines}`, { signal: ctl.signal });
    if (!r.ok) return [];
    return parseTracks(await r.json());
  } finally {
    clearTimeout(timer);
  }
}
