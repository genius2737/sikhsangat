// Owner, 24 Dec 2026: every link opens inside the app. On the website a page of another site is shown inside the app (in
// a frame) where that site's own headers allow it. Pure rules, no React, so tests run them in Node (webFrame.test.mjs).
//
// FRAME_SITES: the sites in the app's content whose pages sent no framing block (no X-Frame-Options DENY or SAMEORIGIN,
// no Content-Security-Policy frame-ancestors) when checked on 24 Dec 2026 with `node scripts/links/inventory.cjs
// --probe` (headers only; nothing kept). The website's Content-Security-Policy lets frames come from these sites only
// (webCsp in embed.ts), and the viewer asks the server again (GET /api/framecheck) each time a page opens, so a site
// that has since started to block framing gets the plain card, never a broken frame. A framing block is never worked
// around: no proxy, no copy. Only https pages are framed (a secure page cannot frame a plain http one).
// Not here on purpose: play.sikhnet.com and SikhNet (their recordings are the app's own Recordings screen), and the
// official players (youtube, soundcloud, spotify, apple music), which play in their embed players instead.
export const FRAME_CHECKED_ON = '2026-12-24';
export const FRAME_SITES = [
  'sikhlive.com', 'gurmatveechar.com', 'gurugranthdarpan.net', 'kirtan.sgpc.net',
  'rozanaspokesman.com', 'khalsavox.com', 'nawanzamana.in', 'sikhcoalition.org', 'sikhsiyasatnews.net',
  'mypunjabiradio.com', 'harmanradio.com', 'radioindia.ca', 'panjabradio.co.uk', 'gurbanikirtan247.com', 'amritbani.com',
  'desiradio.org.uk', 'radio.baani.net', 'dsgmc.in', 'sikhchannel.tv',
] as const;

// Sites in the content that refuse to be shown inside another site on the web, or that could not be checked, with the
// plain reason the website gives instead of a button (checked the same day).
export const NOT_FRAMED: Record<string, string> = {
  'sgpc.net': 'SGPC (sgpc.net) does not allow its pages to be shown inside other websites (X-Frame-Options).',
  'sikh-history.com': 'Sikh History (sikh-history.com) refuses automated checks (HTTP 403), so it cannot be confirmed that it allows being shown inside other websites.',
  'unitedsikhs.org': 'UNITED SIKHS (unitedsikhs.org) does not allow its pages to be shown inside other websites.',
  'akj.org': 'AKJ.org does not allow its pages to be shown inside other websites (X-Frame-Options SAMEORIGIN).',
  'redfm.ca': 'RED FM (redfm.ca) does not allow its pages to be shown inside other websites.',
  'punjabiradiousa.com': 'Punjabi Radio USA refuses automated checks (HTTP 403), so it cannot be confirmed that it allows being shown inside other websites.',
  'sikhradio.com': 'Sikh Radio (sikhradio.com) did not answer the check (its certificate could not be verified).',
  'jiosaavn.com': 'JioSaavn does not allow its pages to be shown inside other websites and offers no player the app may use.',
  'deezer.com': 'Deezer does not allow its pages to be shown inside other websites, and its player is not on the app’s list of official players.',
  'music.amazon.in': 'Amazon Music does not allow its pages to be shown inside other websites and offers no player the app may use.',
};

const bare = (h: string) => h.toLowerCase().replace(/^www\./, '');
function parse(url: string): URL | null {
  try { const u = new URL(String(url || '').trim()); return u.username || u.password ? null : u; } catch { return null; }
}
const siteOf = (host: string, list: readonly string[]) => { const h = bare(host); return list.find((s) => h === s) || ''; };

// May the website show this page inside the app in a frame (before the live header check)? https, default port, and a
// site on FRAME_SITES only.
export function framesOnWeb(url: string): boolean {
  const u = parse(url);
  return !!u && u.protocol === 'https:' && !u.port && !!siteOf(u.hostname, FRAME_SITES);
}

// The plain reason the website cannot show a page inside the app, for a site known to refuse, else ''.
export function notFramedReason(url: string): string {
  const u = parse(url);
  if (!u) return '';
  const h = bare(u.hostname);
  const key = Object.keys(NOT_FRAMED).find((s) => h === s || h.endsWith(`.${s}`));
  return key ? NOT_FRAMED[key] : '';
}

// The plain line a row shows on the website, in place of a link, when the page cannot be shown inside the app there.
// `tr`: the screen's translator. The sites' own reasons are written in English only, so in Punjabi and Hindi the plain
// general line is said for them too (it is as true of them).
type Tr = (en: string, values?: Record<string, string | number>) => string;
const plain: Tr = (en, v) => en.replace(/\{(\w+)\}/g, (m, k) => (v && k in v ? String(v[k]) : m));
export function notHereLine(url: string, tr: Tr = plain): string {
  let h = '';
  try { h = bare(new URL(url).hostname); } catch { /* not an address */ }
  const line = '{site} is not one of the sites checked to allow being shown inside another website.';
  const general = h ? tr(line, { site: h }) : '';
  const why = (general === plain(line, { site: h }) && notFramedReason(url)) || general;
  return `${why} ${tr('The source page opens inside the Sangat Saathi phone app.')}`.trim();
}

// The frame-src sources the website's Content-Security-Policy adds for these pages (bare and www. forms).
export const FRAME_PAGE_SOURCES = FRAME_SITES.flatMap((s) => [`https://${s}`, `https://www.${s}`]);
