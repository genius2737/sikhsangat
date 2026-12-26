// Vaaran and Granth audio (feat_paath_audio): recordings of the parts of the Granths that are not one of BaniDB's banis, so Paath
// audio cannot hold them: Bhai Gurdas Ji's Vaaran, the Vaar of Bhai Gurdas Singh Ji, Dasam Bani by page, Bhai Nand Lal Ji, the
// Rehatname. Links only, approved rows only (backend/granthaudio.js). What a row is a recording of is its `place`, in the same
// words as there: "B:5", "B:2-3", "D:115-126", "N:30000", "bani:13", with a comma between several. A row stands on a page only
// when one of its places holds that page: never by its title.
// Pure functions, no React: run by src/readaudio/granth.test.mjs.
import type { Place } from './logic.ts';

export type Kind = 'paath' | 'sung' | 'santhya';
export type Covers = 'whole' | 'part' | 'not checked';
export type Spot = { src: string; from: number; to: number };
export type GranthItem = { id: string; title: string; places: Spot[]; artist: string; kind: Kind; covers: Covers; length: string; url: string; credit: string };
// The granths a list of these recordings is grouped by, in the order of the Granths screen; the banis last.
export const GROUPS = ['B', 'S', 'D', 'N', 'R', 'bani'] as const;
export type Group = (typeof GROUPS)[number];

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
export function spotsOf(v: unknown): Spot[] {
  const parts = str(v).split(',').map((x) => x.trim()).filter(Boolean);
  const out: Spot[] = [];
  for (const p of parts) {
    const m = /^(G|D|B|S|N|R|bani):(\d{1,5})(?:-(\d{1,5}))?$/.exec(p);
    const from = m ? Number(m[2]) : 0, to = m ? Number(m[3] ?? m[2]) : -1;
    if (!m || to < from) return []; // one bad place: the row is left out, not half understood
    out.push({ src: m[1], from, to });
  }
  return out;
}
// What the server sends -> rows the app can show. Anything odd is left out, so a damaged copy never breaks a reading page.
export function cleanGranth(raw: unknown): GranthItem[] {
  return (Array.isArray(raw) ? raw : []).flatMap((r: any) => {
    const places = spotsOf(r?.place), url = str(r?.url), title = str(r?.title);
    if (!places.length || !title || !/^https:\/\/[^\s]+$/i.test(url)) return [];
    if (r?.permission != null && r.permission !== 'approved') return [];
    return [{ id: str(r?.id) || url, title, places, artist: str(r?.artist), url, credit: str(r?.credit), length: str(r?.length),
      kind: r?.kind === 'sung' || r?.kind === 'santhya' ? r.kind : 'paath', covers: r?.covers === 'whole' || r?.covers === 'part' ? r.covers : 'not checked' }];
  });
}

// The page as a spot: a bani by its number, a page of a Granth, or one of BaniDB's shabads of N and R. null: no page to match.
export function spotOf(p: Place): { src: string; n: number } | null {
  if (p.baniId) return { src: 'bani', n: p.baniId };
  if (!p.granth) return null;
  if (p.granth === 'N' || p.granth === 'R') return p.shabad ? { src: p.granth, n: p.shabad } : null;
  return p.ang != null ? { src: p.granth, n: p.ang } : null; // Vaaran page 0 is the opening lines: a page of its own
}
const holds = (s: Spot, at: { src: string; n: number }) => s.src === at.src && at.n >= s.from && at.n <= s.to;
// Whether a page could have one at all: the list is not even asked for on an Ang of Sri Guru Granth Sahib.
export const asksGranth = (p: Place) => { const at = spotOf(p); return !!at && at.src !== 'G'; };
// The recordings of this page: read before sung, one that is only of this page before one that reads on, else the owner's order.
export function granthFor(items: readonly GranthItem[], p: Place): GranthItem[] {
  const at = spotOf(p);
  if (!at) return [];
  const rank = (x: GranthItem) => (x.kind === 'paath' ? 0 : 2) + (readsMore(x, p) ? 1 : 0);
  return items.filter((x) => x.places.some((s) => holds(s, at))).map((x, i) => ({ x, i })).sort((a, b) => rank(a.x) - rank(b.x) || a.i - b.i).map(({ x }) => x);
}
// Whether a recording reads more than the page it stands on (Vaar 2 and 3 on one page, pages 115 to 126).
export function readsMore(x: GranthItem, p: Place): boolean {
  const at = spotOf(p);
  const s = at && x.places.find((y) => holds(y, at));
  return !!s && s.src !== 'bani' && s.to > s.from;
}

export const groupOf = (x: GranthItem): Group => (GROUPS as readonly string[]).includes(x.places[0].src) ? (x.places[0].src as Group) : 'bani';
export const granthGroups = (items: readonly GranthItem[]): { group: Group; items: GranthItem[] }[] =>
  GROUPS.map((group) => ({ group, items: items.filter((x) => groupOf(x) === group).map((x, i) => ({ x, i })).sort((a, b) => a.x.places[0].from - b.x.places[0].from || a.i - b.i).map(({ x }) => x) }))
    .filter((g) => g.items.length);

// The two kinds of name that repeat over many rows, in the reader's own language; any other title as the owner wrote it.
export function granthTitle(title: string, say: (k: 'vaar' | 'vaars' | 'pages', v: Record<string, string>) => string): string {
  let m = /^Vaar (\d{1,2})$/.exec(title);
  if (m) return say('vaar', { a: m[1] });
  m = /^Vaar (\d{1,2}) and (\d{1,2})$/.exec(title);
  if (m) return say('vaars', { a: m[1], b: m[2] });
  m = /^Dasam Bani, pages (\d{1,4}) to (\d{1,4})$/.exec(title);
  return m ? say('pages', { a: m[1], b: m[2] }) : title;
}
// What a row must say of itself beyond its name: that it is sung or a lesson, and that it is not, or may not be, all of the text.
export const granthNotes = (x: Pick<GranthItem, 'kind' | 'covers'>): ('sung' | 'santhya' | 'partOf' | 'maybePart')[] =>
  [...(x.kind === 'paath' ? [] : [x.kind]), ...(x.covers === 'part' ? ['partOf' as const] : x.covers === 'whole' ? [] : ['maybePart' as const])];
// Where Read opens the text of a recording: its first page.
export const readParams = (x: GranthItem): { pathname: string; params: Record<string, string> } => {
  const s = x.places[0];
  if (s.src === 'bani') return { pathname: '/bani/[id]', params: { id: String(s.from) } };
  return { pathname: '/granths/read', params: { kind: s.src === 'N' || s.src === 'R' ? 'shabad' : 'page', src: s.src, n: String(s.from) } };
};
