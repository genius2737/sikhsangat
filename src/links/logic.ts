// Owner request D (29 Nov 2026), tightened 30 Nov 2026: NOTHING may send the person out of the app. Pure rules, no React, so the tests run them directly
// (src/links/logic.test.mjs). The opener is src/links/open.ts; the screen is app/view.tsx.
//
// Order of preference, for every outside link (code, seed data, live data and rows added in the dashboard alike):
//  a) our own screen, where we have our own or licensed content (callers do this before they ever get a link);
//  b) the provider's official player (YouTube, SoundCloud, a station's stream), shown by the screens that have one;
//  c) the in-app viewer: our header, Back, and the source's name. Phones show the page in a WebView inside the app.
//     The web shows it in a frame only when the site's own headers allow framing (asked by the server, backend/
//     framecheck.js); otherwise the viewer shows our card saying so. There is no button that leaves the app: a link
//     whose site forbids framing is hidden on the web (WEB_HIDDEN_HOSTS) and shows inside the phone app only.
// A site's framing block is never worked around: no proxy. The one exception to "no copy" is the four sites whose
// pages the owner has permission to copy (SikhNet, Gurmat Veechar, Sri Guru Granth Darpan, sikh-history.com): their
// pages are saved on the server and shown in the app's own reader with the site's name (src/savedpages).

export type LinkKind = 'web' | 'phone' | 'email' | 'other';
export function linkKind(url: string): LinkKind {
  const u = String(url || '').trim();
  if (/^https?:\/\//i.test(u)) return 'web';
  if (/^tel:/i.test(u)) return 'phone';
  if (/^mailto:/i.test(u)) return 'email';
  return 'other';
}

export function hostOf(url: string) {
  try { return new URL(url).hostname.toLowerCase().replace(/^www\./, ''); } catch { return ''; }
}

// Plain names for the sites the app links to most; anything else shows its address.
const NAMES: Record<string, string> = {
  'sikh-history.com': 'Sikh History (sikh-history.com)',
  'sikhlive.com': 'SikhLive.com',
  'play.sikhnet.com': 'SikhNet',
  'sikhnet.com': 'SikhNet',
  'sgpc.net': 'SGPC',
  'kirtan.sgpc.net': 'SGPC Kirtan',
  'hs.sgpc.net': 'SGPC',
  'youtube.com': 'YouTube',
  'm.youtube.com': 'YouTube',
  'soundcloud.com': 'SoundCloud',
  'openstreetmap.org': 'OpenStreetMap',
  'gurmatveechar.com': 'Gurmat Veechar',
  'gurugranthdarpan.net': 'Guru Granth Darpan',
  'tunein.com': 'TuneIn',
  'rozanaspokesman.com': 'Rozana Spokesman',
  'nawanzamana.in': 'Nawan Zamana',
  'sikhsiyasatnews.net': 'Sikh Siyasat News',
};
export function siteName(url: string, given?: string) {
  const g = String(given || '').trim();
  if (g) return g;
  const h = hostOf(url);
  return NAMES[h] || h || 'this site';
}

// The viewer's address in the app: /view?url=&title=&source=
// A news headline also carries its snippet and time, so the viewer can show our own story card when the paper's page
// cannot be shown (owner request v4, part 3b). Nothing else of the story is carried or copied.
// asPage: show the page itself, never the Recordings screen (a reading page, such as a Sikh History topic).
// next: the video after this one in its list, for the player that opens on the page (src/inpage/Sheet.tsx).
export type NextVideo = { title: string; go: () => void };
export type ViewerOpts = { title?: string; source?: string; snippet?: string; published?: string; asPage?: boolean; next?: NextVideo; kept?: string }; // kept: the source's own title, which Save keeps when `title` is that name in the app language
export function viewerParams(url: string, opts: ViewerOpts = {}) {
  const p: { url: string; title: string; source: string; snippet?: string; published?: string; page?: string } = { url, title: String(opts.title || '').slice(0, 200), source: siteName(url, opts.source) };
  if (opts.asPage) p.page = '1';
  if (opts.snippet) p.snippet = String(opts.snippet).slice(0, 300);
  if (opts.published && Number.isFinite(Date.parse(opts.published))) p.published = String(opts.published).slice(0, 40);
  return p;
}

// What the web viewer does with the server's framing answer. Only 'allowed' shows the page in a frame.
export type Framing = 'checking' | 'allowed' | 'blocked' | 'unknown';
export function parseFraming(j: unknown): Exclude<Framing, 'checking'> {
  const f = j && typeof j === 'object' ? (j as { framing?: unknown }).framing : null;
  return f === 'allowed' || f === 'blocked' ? f : 'unknown';
}

// Inside the phone viewer (a WebView): web pages stay in it, wherever they lead; anything else (another app's link,
// a phone number, a download scheme) is not opened by itself; the viewer shows a card instead.
export function stayInViewer(url: string) {
  return /^https?:\/\//i.test(url) || url === 'about:blank' || /^about:srcdoc/.test(url);
}

// Names for the kinds of other-app link a page may offer, for the phone viewer's card. None of them is opened.
const OTHER_APPS: [RegExp, string][] = [[/^tel:/i, 'the phone dialler'], [/^mailto:/i, 'your email app'], [/^sms:/i, 'your messages app'],
  [/^whatsapp:/i, 'WhatsApp'], [/^market:/i, 'the Play Store'], [/^itms-apps:/i, 'the App Store']];
export function otherAppName(url: string): string | null {
  const hit = OTHER_APPS.find(([re]) => re.test(String(url || '')));
  return hit ? hit[1] : null;
}

// The line under the header. The name a link row gives is shown only next to the page's real site, so a made-up
// address (sangatsaathi://view?url=…&source=SGPC) can never pass a page off as someone else's (review of 8181f90).
export function sourceLine(url: string, given?: string, tr: (en: string, v?: Record<string, string>) => string = (en, v) => en.replace('{site}', v?.site ?? '')) {
  const host = hostOf(url);
  const known = NAMES[host];
  const g = String(given || '').trim();
  // The host comes first, and a given name is capped (40 characters), so a long name can never hide the address or
  // push the screen wider (tester, 2bb085f).
  const raw = known || g;
  // A known name that has the address in it ("Sikh History (sikh-history.com)") says both.
  if (known && known.toLowerCase().includes(host)) return tr('From {site}. Not made by Sangat Saathi.', { site: known });
  const name = raw.length > 40 ? `${raw.slice(0, 39)}…` : raw;
  if (!host) return tr('From an outside site. Not made by Sangat Saathi.');
  return tr('From {site}. Not made by Sangat Saathi.', { site: !name || name === host ? host : `${host} (${name})` });
}

export const LINK_TEXT = {
  notOpened: 'This page tried to open something that is not a web page. It was not opened.',
  otherApp: (app: string) => `This link would open ${app}. Sangat Saathi does not open other apps, so it was not opened.`,
  back: 'Back',
  checking: (s: string) => `Checking whether ${s} can be shown here…`,
  blockedTitle: 'This page cannot be shown inside the app here',
  blocked: (s: string) => `${s} does not allow its pages to be shown inside other apps on the web. We respect that, so the page is not copied or shown here.`,
  unknown: (s: string) => `${s} could not be checked just now, so the page is not shown inside the app.`,
  phoneHint: 'On the Sangat Saathi phone app this page opens inside the app.',
  // 24 Dec 2026: the website now also shows pages of the sites that allow it (src/links/webFrame.ts).
  webPages: (s: string) => `On the website, Sangat Saathi shows official players and the pages of sites that allow it, never another site’s page without that, so ${s}’s page is not shown or copied here.`,
  storyNote: (s: string) => `${s}’s page cannot be shown inside the app here, so this is the headline as the paper gave it. Sangat Saathi does not copy the story.`,
  notWeb: 'This link would open another app. Sangat Saathi does not open other apps.',
  failed: 'The page did not load. Check the connection and try again.',
  retry: 'Try again',
  searchApp: { en: 'Search the app for', pa: 'ਐਪ ਵਿੱਚ ਖੋਜੋ:', hi: 'ऐप में खोजें:' } as Record<'en' | 'pa' | 'hi', string>,
  embedNote: (p: string) => `${p}'s own player, inside Sangat Saathi. Nothing plays until you press play.`,
  mapNote: (p: string) => `${p}'s own map, inside Sangat Saathi.`,
  mapFailed: (p: string) => `${p}'s map did not load here. Check the connection and try again.`,
  embedFailed: (p: string) => `${p}'s player did not load here. Check the connection and try again.`,
  videoFailed: 'This video cannot play here just now.',
};
// The line above an embed in the viewer (src/links/EmbedView.tsx). A map is not a player and has nothing to play, so it
// never says "player" or "press play" (14 Dec review: the Gurdwara map said "OpenStreetMap's own player").
// A video says nothing above itself: it is large, it plays, and its title and channel stand beside it (owner, 31 Dec 2026).
export const embedNoteFor = (e: { kind: string; provider: string }) => (e.kind === 'video' ? '' : e.kind === 'map' ? LINK_TEXT.mapNote(e.provider) : LINK_TEXT.embedNote(e.provider));
export const embedFailedFor = (e: { kind: string; provider: string }) => (e.kind === 'video' ? LINK_TEXT.videoFailed : e.kind === 'map' ? LINK_TEXT.mapFailed(e.provider) : LINK_TEXT.embedFailed(e.provider));

// Sites whose pages cannot be shown inside the app on the web: their headers forbid framing, or they refuse the
// check. Rows that link to them are hidden on the web (they still open inside the phone app's own viewer). Checked
// 2026-12-01 with scripts/links/inventory.cjs --probe; the list for the owner is in docs/OPEN-INSIDE-APP.md.
export const WEB_HIDDEN_HOSTS = ['sikh-history.com', 'akj.org', 'redfm.ca', 'punjabiradiousa.com', 'sikhradio.com'];
// True when a row with this link may be listed on this platform. Links with an official embed (YouTube and the
// rest, src/links/embed.ts) always show: the embed plays everywhere. So does a page with a saved copy (saved: the app's
// own reader shows it, src/savedpages; owner, 20 Dec 2026).
// (19 Dec 2026: there is no button that leaves the app, so such rows stay hidden on the web whatever the switches say.)
export function shownOn(platform: string, url: string, hasEmbed = false, saved = false): boolean {
  if (platform !== 'web' || hasEmbed || saved) return true;
  const h = hostOf(url);
  return !WEB_HIDDEN_HOSTS.some((b) => h === b || h.endsWith(`.${b}`));
}
