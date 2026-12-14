// Reads one play.sikhnet.com HTML page (its __NEXT_DATA__ block). Pure, so parse.test.mjs can run it offline.
// Only names, durations and page addresses are read. The page's audio addresses ("resource" fields) are never read.
export const ORIGIN = 'https://play.sikhnet.com';

export function nextData(html) {
  const m = /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/.exec(html);
  if (!m) throw new Error('no page data');
  return JSON.parse(m[1]).props.pageProps;
}

const SLUG = /^(track|playlist|album|collection|artist)\/[^\s?#\\/]+(\/tracks)?$/;
export const goodSlug = (s) => typeof s === 'string' && SLUG.test(s) && !s.includes('..');
const text = (v) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '');
const duration = (v) => (/^(\d+:)?\d{1,2}:\d{2}$/.test(text(v)) ? text(v) : '');

// Every track row on the page, and every playlist, album or collection page it links to.
export function readPage(pageProps) {
  const tracks = [];
  const links = new Set();
  const walk = (o) => {
    if (Array.isArray(o)) return o.forEach(walk);
    if (!o || typeof o !== 'object') return;
    const slug = o.action?.pathSlug;
    if (goodSlug(slug) && slug.startsWith('track/')) {
      const info = o.action.trackInfo || {};
      const title = text(info.name) || text(o.title);
      if (title) {
        tracks.push({
          title, slug,
          artist: text(info.artistName) || text(o.subtitle),
          album: text(info.albumName),
          duration: duration(info.playbackTime) || duration(o.rightTitle),
        });
      }
    }
    for (const [k, v] of Object.entries(o)) {
      if (k === 'pathSlug' && goodSlug(v) && /^(playlist|album|collection)\//.test(v)) links.add(v);
      else if (k !== 'trackInfo') walk(v);
    }
  };
  const page = pageProps.pageData || pageProps.categoriesPage;
  walk(page);
  return { title: text(page?.standardPage?.attributes?.title), tracks, links: [...links] };
}

// Links on /browse, with the name each category has there.
export function categoryLinks(pageProps) {
  const found = new Map();
  const walk = (o) => {
    if (Array.isArray(o)) return o.forEach(walk);
    if (!o || typeof o !== 'object') return;
    const slug = o.action?.pathSlug;
    if (goodSlug(slug) && slug.startsWith('collection/') && !found.has(slug)) found.set(slug, text(o.title));
    Object.values(o).forEach(walk);
  };
  walk(pageProps.categoriesPage);
  return [...found].map(([slug, title]) => ({ slug, title: title || slug.slice(11).replace(/-/g, ' ') }));
}

export const CSV_HEAD = ['category', 'artist', 'album', 'title', 'duration', 'url'];
const cell = (v) => (/[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
export const toCsv = (rows) => [CSV_HEAD.join(','), ...rows.map((r) => CSV_HEAD.map((k) => cell(r[k] || '')).join(','))].join('\r\n') + '\r\n';
export function fromCsv(src) {
  const lines = [];
  let row = [], v = '', quoted = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { v += '"'; i++; } else if (c === '"') quoted = false; else v += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(v); v = ''; }
    else if (c === '\n') { row.push(v); lines.push(row); row = []; v = ''; }
    else if (c !== '\r') v += c;
  }
  return lines.slice(1).map((l) => Object.fromEntries(CSV_HEAD.map((k, i) => [k, l[i] || ''])));
}
