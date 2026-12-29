// Cannot play inside (owner request v5, part 1.4): every source in the media lists that our app cannot play inside
// itself, with the reason, for the dashboard page of the same name. A source is never opened outside instead.
// Decided by the one media resolver (backend/mediaresolve.js), row by row, the same way the app decides.
//   - Radio: a station with no https stream and no allowed official player is not listed in the app at all.
//   - Media link lists (Kirtan, Katha, Videos, Speeches, Dhadi, Paath, Amritvela Trust): a row that is a page, not a stream or an allowed
//     player, stays listed as "Read the page here" (owner's choice, 2 Dec 2026) and never says Play. A SikhNet Play or
//     SikhLive.com page is not counted: its recordings play in the app's own player (19 Dec 2026, backend/pageaudio.js).
//   - Sikh History pages are reading pages, not media; on the website the sites that refuse to be shown are hidden.
// Zero dependencies; used by server.js, tested by backend/cannotplay.test.js.
const media = require('./mediaresolve');
const pageAudio = require('./pageaudio');

const s = (v) => (v == null ? '' : String(v)).trim();
const shown = (r) => !!r && !['hidden', 'needs review'].includes(s(r.status));
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };

// Sites whose pages the website does not list (copy of WEB_HIDDEN_HOSTS in src/links/logic.ts; the test checks it).
const WEB_HIDDEN_HOSTS = ['sikh-history.com', 'akj.org', 'redfm.ca', 'punjabiradiousa.com', 'sikhradio.com'];
const MEDIA_LISTS = ['kirtan_links', 'katha_links', 'videos_links', 'speeches_links', 'dhadi_links', 'paath_links', 'amritvela_links', 'rakhya_links', 'meditative_links'];

const WHY = {
  noStream: 'The station publishes no direct audio stream we can play, and no allowed official player. Its own page is a website player, which would mean opening another site.',
  page: 'This is a page on another site, not an audio or video file and not one of the four allowed official players. The app shows it as "Read the page here" inside the app; it never says Play.',
  history: 'A reading page, not media. sikh-history.com refuses automated checks (HTTP 403), so it cannot be confirmed that it may be shown inside another site: hidden on the website by design (not a bug). The phone app shows it inside its own viewer.',
  insecure: 'The stream is plain http: a secure page cannot play it, and the phone app does not allow plain http.',
};

// A radio station: how it plays, or why it cannot.
function radioRow(r) {
  const st = media.resolveMedia(s(r.stream), { stream: 'any' });
  if (st.kind === 'native-audio' && st.https) return null;
  if (s(r.embed) && media.isAllowedEmbed(s(r.embed))) return null;
  const yt = media.resolveMedia(s(r.url), { live: true });
  if (yt.kind === 'official-embed') return null;
  if (s(r.kind) === 'Amritvela') return null; // opens the in-app Amritvela screen (YouTube-nocookie embeds)
  return { reason: st.kind === 'native-audio' && !st.https ? WHY.insecure : WHY.noStream, hiddenFromApp: true };
}

// One row of a media link list.
function linkRow(r) {
  const st = media.resolveMedia(s(r.stream), { stream: 'any' });
  if (st.kind === 'native-audio' && st.https) return null;
  const res = media.resolveMedia(s(r.url));
  if (res.kind !== 'blocked') return null;
  // A SikhNet Play or SikhLive.com page plays its recordings in the app's own player (19 Dec 2026, backend/pageaudio.js).
  if (pageAudio.readable(s(r.url))) return null;
  return { reason: WHY.page, hiddenFromApp: false, shownAs: 'Read the page here' };
}

// The whole report. load(collection) returns that collection's rows; labels names the lists.
function report(load, labels = {}) {
  const items = [];
  const add = (list, r, hit, extra = {}) => items.push({
    list, listLabel: labels[list] || list, id: s(r.id), title: s(r.title) || s(r.name), url: s(r.url), host: hostOf(s(r.url)),
    reason: hit.reason, hiddenFromApp: hit.hiddenFromApp, hiddenOnWeb: !!extra.hiddenOnWeb || hit.hiddenFromApp, shownAs: hit.shownAs || '',
  });
  for (const r of load('radio').filter(shown)) { const hit = radioRow(r); if (hit) add('radio', r, hit); }
  for (const list of MEDIA_LISTS) for (const r of load(list).filter(shown)) { const hit = linkRow(r); if (hit) add(list, r, hit); }
  for (const r of load('history_links').filter(shown)) {
    const h = hostOf(s(r.url));
    if (WEB_HIDDEN_HOSTS.some((b) => h === b || h.endsWith(`.${b}`))) add('history_links', r, { reason: WHY.history, hiddenFromApp: false, shownAs: 'Phone app only' }, { hiddenOnWeb: true });
  }
  const byList = {};
  for (const it of items) byList[it.list] = (byList[it.list] || 0) + 1;
  const byHost = {};
  for (const it of items) byHost[it.host || '(none)'] = (byHost[it.host || '(none)'] || 0) + 1;
  return { total: items.length, hiddenFromApp: items.filter((i) => i.hiddenFromApp).length, hiddenOnWeb: items.filter((i) => i.hiddenOnWeb).length, byList, byHost, items, reasons: WHY };
}

module.exports = { report, radioRow, linkRow, WHY, WEB_HIDDEN_HOSTS, MEDIA_LISTS };
