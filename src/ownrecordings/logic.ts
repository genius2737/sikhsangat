// The owner's own recordings of the kinds that have no other list (GET /api/own-recordings/<kind>, backend/kirtanlocal.js): katha by orator,
// a second Sehaj Paath, banis by Ang, and simran. Pure, so plain Node tests run it (logic.test.mjs).
export type OwnKind = 'katha' | 'sehaj' | 'paath' | 'simran';
export type OwnTrack = { id: string; title: string };
export type OwnSeries = { name: string; items: OwnTrack[] };
export type OwnPerson = { name: string; count: number; series: OwnSeries[] };

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const list = (v: unknown): any[] => (Array.isArray(v) ? v : []);
const ID = /^[0-9a-f]{16}$/;

// Anything malformed is left out; a person or a series with nothing left is not shown.
export function cleanOwn(raw: unknown): OwnPerson[] {
  return list((raw as any)?.people).map((p) => {
    const series = list(p?.series).map((s) => ({ name: str(s?.name), items: list(s?.items).map((x) => ({ id: str(x?.id), title: str(x?.title) })).filter((x) => ID.test(x.id) && x.title) }))
      .filter((s) => s.name && s.items.length);
    return { name: str(p?.name), series, count: series.reduce((n, s) => n + s.items.length, 0) };
  }).filter((p) => p.count);
}

// Where each kind stands in the app, so the player leads back to it.
export const HOME: Record<OwnKind, string> = { katha: '/katha', sehaj: '/sehaj-paath', paath: '/paath', simran: '/simran' };

// What the player calls it, and whose "when it ends" choice it follows: katha and simran are not Paath.
export const COLLECTION: Record<OwnKind, 'paath' | 'other'> = { katha: 'other', sehaj: 'paath', paath: 'paath', simran: 'other' };

export const keyOf = (id: string) => `kirtan:own:${id}`;
// One series as the player's list: it plays on in this order. The name of the series is in the title when the title alone says too little ("Part 3").
export function toItems(kind: OwnKind, person: string, series: OwnSeries, server: string, notNamed: string) {
  const base = server.replace(/\/+$/, '');
  return series.items.map((x) => ({
    key: keyOf(x.id), id: x.id, kind: 'kirtan' as const, title: `${series.name}: ${x.title}`, artist: person || notNamed, theme: '', note: '',
    url: `${base}/api/kirtan-local/${x.id}`, license: '', credit: '', home: HOME[kind],
  }));
}

// A long series opens in steps, so 122 rows are never drawn at once.
export const STEP = 25;

// Every own recording of a kind as one list, for a page's search box, with the words each is found by: its series, its own title and who speaks.
export type OwnItem = ReturnType<typeof toItems>[number];
export const allItems = (kind: OwnKind, people: OwnPerson[], server: string, notNamed: string): OwnItem[] =>
  people.flatMap((p) => p.series.flatMap((s) => toItems(kind, p.name, s, server, notNamed)));
export const ownText = (it: { title: string; artist: string }) => `${it.title} ${it.artist}`;
