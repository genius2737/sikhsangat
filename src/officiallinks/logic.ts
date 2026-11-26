// Official links (SikhNet Play and SikhLive.com): deep links to each source's own page, with credit, shown in the
// Kirtan library, Katha, Videos and more, Paath and Gurus (Sikh history). The rows come from GET /api/links/:list
// (backend/officiallinks.js), with the bundled starter list until the first answer. A tap opens the official site; a
// row with an official https stream address plays in the app's player bar. Nothing is downloaded, stored or copied.
// Plain TypeScript with no React Native imports, so `npm run test:official-links` can load it in Node.

export type ListId = 'kirtan_links' | 'katha_links' | 'media_links' | 'paath_links' | 'history_links';
export type LinkRow = { id: string; title: string; section: string; group: string; site: string; url: string; credit: string; stream?: string };

// Copies of LISTS in backend/officiallinks.js (the tests check they match): the switch and the sections of each list.
export const LISTS: Record<ListId, { flag: string; sections: string[] }> = {
  kirtan_links: { flag: 'sources', sections: ['Listen', 'Simran', 'Browse by artist'] },
  katha_links: { flag: 'katha', sections: ['Katha', 'Kirtan with katha'] },
  media_links: { flag: 'videos', sections: ['Videos', 'Speeches', 'Dhadi Vaar', 'SikhSong'] },
  paath_links: { flag: 'sources', sections: ['Paath'] },
  history_links: { flag: 'sources', sections: ['History'] },
};

// Our own words. OPENS is the same as PLAY_TEXT.opensSite in src/listen/logic.ts (the tests check it).
export const TEXT = {
  opens: 'Opens official site',
  plays: 'Plays here',
  search: 'Search names',
  all: 'All',
  none: 'Nothing matches.',
  showAll: 'Show all',
  showLess: 'Show less',
  failed: 'The browser could not be opened on this device. You can visit this address yourself:',
  offline: 'Saved copy: the list could not be refreshed.',
  kathaTitle: 'Katha',
  kathaIntro: 'Katha and kirtan with katha from SikhNet Play and SikhLive.com. Each name opens the source’s own page.',
  kathaOff: 'Katha is not switched on in this version of the app.',
  mediaTitle: 'Videos and more',
  mediaIntro: 'Videos, speeches, dhadi vaaran and Sikh songs from SikhLive.com. Each name opens the source’s own page; videos play there.',
  mediaOff: 'Videos and more is not switched on in this version of the app.',
  kirtanHeading: 'Official collections',
  paathHeading: 'Official paath pages',
  historyHeading: 'Sikh history',
  historyIntro: 'Early Gursikhs, the chronology of events, the Bhakti movement and the Bhagats, warriors and martyrs: topics from the SikhLive.com History menu, each opening its own page.',
} as const;

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const isHttps = (u: string) => /^https:\/\/\S+$/i.test(u);

// The answer cleaned: rows without a name or an https link left out; a stream only when it is https.
export function cleanRows(raw: unknown): LinkRow[] {
  const items = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as { items?: unknown }).items : raw;
  const out: LinkRow[] = [];
  const seen = new Set<string>();
  for (const x of Array.isArray(items) ? items : []) {
    if (!x || typeof x !== 'object') continue;
    const r = x as Record<string, unknown>;
    if (['hidden', 'needs review'].includes(str(r.status))) continue; // the bundled list still has the owner's statuses
    const title = str(r.title), url = str(r.url), id = str(r.id) || url;
    if (!title || !isHttps(url) || seen.has(id)) continue;
    seen.add(id);
    const stream = str(r.stream);
    out.push({ id, title, section: str(r.section), group: str(r.group), site: str(r.site), url, credit: str(r.credit), ...(isHttps(stream) ? { stream } : {}) });
  }
  return out;
}

// The sections of a list that have rows, in the list's own order.
export const sectionsOf = (list: ListId, rows: LinkRow[]) => LISTS[list].sections.filter((s) => rows.some((r) => r.section === s));

// Every word of the search in the name, sub-section or site (case and accents ignored).
const fold = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
export function matches(r: LinkRow, q: string) {
  const words = fold(q).split(/\s+/).filter(Boolean);
  const hay = fold(`${r.title} ${r.group} ${r.site}`);
  return words.every((w) => hay.includes(w));
}

export type Group = { name: string; rows: LinkRow[] };
// Rows of one section ('' for all), grouped by sub-section in the order they first appear (the source's own order).
export function groupsOf(rows: LinkRow[], section: string, q = ''): Group[] {
  const out: Group[] = [];
  const at = new Map<string, Group>();
  for (const r of rows) {
    if (section && r.section !== section) continue;
    if (q.trim() && !matches(r, q)) continue;
    const name = r.group || r.section;
    let g = at.get(name);
    if (!g) { g = { name, rows: [] }; at.set(name, g); out.push(g); }
    g.rows.push(r);
  }
  return out;
}

// A long group shows its first rows with Show all (dhadi jathas have up to 95 vaaran).
export const FIRST_ROWS = 8;

// What a tap does: an official https stream plays in the app's player bar; anything else opens the official site.
export const tapAction = (r: LinkRow): 'play' | 'open' => (r.stream && isHttps(r.stream) ? 'play' : 'open');
export const buttonText = (r: LinkRow) => (tapAction(r) === 'play' ? TEXT.plays : TEXT.opens);
export const detailOf = (r: LinkRow) => [r.group && r.group !== r.section ? r.group : '', r.site].filter(Boolean).join(' · ');

// The player's item for a row with a stream (the same shape as src/listen/logic.ts ListenItem).
export function toPlayerItem(r: LinkRow) {
  return {
    key: `links:${r.id}`, id: r.id, kind: 'kirtan' as const, title: r.title, artist: r.group, theme: r.section, note: '',
    url: String(r.stream || ''), license: '', page: r.url, credit: r.credit ? `Source: ${r.credit}` : '',
  };
}

// The credit line under a list: every source that has a row, named once.
export function creditLine(rows: LinkRow[]): string {
  const who = [...new Set(rows.map((r) => r.credit).filter(Boolean))];
  if (!who.length) return '';
  const list = who.length > 1 ? `${who.slice(0, -1).join(', ')} and ${who[who.length - 1]}` : who[0];
  return `Links to ${list}. Each opens on the source’s own site. We are not affiliated with them.`;
}

// The bundled starter rows the app may show before the server answers: shown rows only, the app's fields only.
export function bundled(rows: unknown): LinkRow[] {
  return cleanRows(rows);
}
