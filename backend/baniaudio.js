// Bani audio gaps (feat_bani_audio_fix, on by default since 20 Dec 2026). Zero dependencies; used by server.js,
// scripts/bani-audio-audit.js and backend/baniaudio.test.js.
//
// A bani page plays audio from the Library when the track follows that bani. Only tracks with word timings were found at
// first, so a bani with recordings but no timings (Jaap Sahib, Rehras Sahib) showed auto-scroll only. This adds two things:
//   1. Approved Library tracks under the heading "Nitnem and Paths" whose title names exactly one bani (baniOfTitle).
//   2. Recordings the owner attaches in the dashboard (his own, or with permission), kept with LicenceNote and ProofKept
//      and shown only once the owner has ticked Approved, which needs ProofKept.
// Nothing here fetches or stores audio: a row is only an https link.
const crypto = require('crypto');

// ---------- which bani a Library title names ----------
// The SikhLive.com titles spell the banis many ways ("Japji Sahib", "Jap Ji Sahib", "Japuji", "Rehraas", "Sodar Rehras",
// "Benti Choupai", "Tva Prasaad Svaiye", "Keertan Shoila"), and often add a reciter, a part number or a year. A title
// matches a bani when one of the bani's spellings stands in it as whole words, anywhere. It never guesses:
//   - a title that names two different banis ("Japji Sahib and Jaap Sahib", a Nitnem compilation) matches none;
//   - talk about a bani (katha, viakhya, arth, santhya, a lesson, an intro) or a simran is not the bani: none;
//   - "Anand" needs "Sahib" (or "Anandu"), so "Anandpur Sahib", "Anand Karaj" and a reciter named Anand never match;
//   - "Jaap" with two a's is Jaap Sahib; "Jap Ji" / "Japji" / "Japuji" is Japji Sahib; a bare "Jaap" counts only at the
//     start of the title or before Sahib/Ji, so "Mool Mantar Jaap" and "Waheguru Jaap" (chanting) never match;
//   - "Chaupai" inside "Akal Ustat Chaupai" is that bani (8), not Benti Chaupai (9); "Savaiye" alone (Sri Mukhvak
//     Savaiye, 33 Savaiye) is not Tav-Prasad Savaiye, which needs "Tav Prasad"; "Deenan" is the other set (7).
// Each rule is tried in order and the words it used are taken out, so a later rule cannot read them again.
// `follow`: false where the recording is not one straight reading of the whole bani (a part, sung, Asa di Vaar's kirtan,
// Ardas with its own words): the reader then plays it but does not move the text along by the recording's length.
// id 0: another bani or a chant that only shares a word ("Jaap Waheguru", "Jaap Mool Mantar", the Chaupai of Bachitar
// Natak or Ram Avtar). Its words are taken out like any other, and a title that names it matches nothing.
const RULES = [
  { id: 0, re: /\b(jaa+pu?|japu?)\s(waheguru|vaheguru|wahiguru|waheguroo|vaheguroo|mool|mul|moolmantar|gurmantar|gurmantra|gur\smantar|naam|nam)\b/ },
  { id: 0, re: /\b(bachitt?a?r|bachitra|bachittar)\s?natak\s(\w+\s)?ch(au|ou|ow|o|a)p(aa?|)(i|ee|ie|iee|y|yee|yi|ey)\b|\b(ram|krishna?|krishan)\s?a?v?a?tar\s(\w+\s)?ch(au|ou|ow|o|a)p(aa?|)(i|ee|ie|iee|y|yee|yi|ey)\b|\bcharit(a|t)?r(o|a)?\s(pakhyan\s)?(\w+\s)?ch(au|ou|ow|o|a)p(aa?|)(i|ee|ie|iee|y|yee|yi|ey)\b/ },
  { id: 8, re: /\bakaa?l\s?(ustat|ustati|usatat|ustut|usttat)\s(\w+\s)?ch(au|ou|ow|o|a)p(aa?|)(i|ee|ie|iee|y|yee|yi|ey)\b/ },
  { id: 29, re: /\bakaa?l\s?(ustat|ustati|usatat|ustut|usttat)\b/ },
  { id: 7, re: /\b((tav|tva|twa|tv|tavai|tvai)\s?(pr|par)a?sh?aa?dh?[ie]?\s)?(sava?i?y?y?e|savaiye|svaiye|swaiye|swayai|sawaiye)?\s?(deenan|dinan|dheenan)\b(\s(ki|kee))?/ },
  { id: 6, re: /\b(tav|tva|twa|tv|tavai|tvai)\s?(pr|par)a?sh?aa?dh?[ie]?\b(\s(sava?i?y?y?e|savaiye|svaiye|swaiye|swayai|sawaiye|sawaiyey))?/ },
  { id: 9, re: /\b((kab[yi]o\sbach\s)?(benti|benati|bentee)\s)?ch(au|ou|ow|o|a)p(aa?|u|)(i|ee|ie|iee|y|yee|yi|ey)\b/ },
  { id: 90, re: /\baa?saa?\s?(di|dee|ki|kee)\s?(vaa?r|waa?r)\b/, follow: false },
  // Added 24 Dec 2026 for the Paath audio rows of docs/bani-audio-missing.md. Each needs its full name, never one shared
  // word: Shabad Hazare needs "Patshahi 10" or "P 10" (bare "Shabad Hazare" stays unmatched: it may be the Maajh one),
  // Sadd needs Ramkali before it, and the Ramkali Vaaran need M3, M5 or Rai Balvand.
  { id: 5, re: /\bsh?a?bb?a?d\s?haz(a|aa)r(e|ey|ay|ae)\s(p|patsh?ah(i|ee)|paatsh?ah(i|ee)|pat(i|ee)?sh?ah(i|ee)|patsahi)\s?(10|das(van|vin)?)\b/ },
  { id: 17, re: /\b(f|ph)un(a)?h(e|ey|ay|ae)\b/ },
  { id: 18, re: /\bch(au|ou)bol(e|ey|ay|ae)\b/ },
  { id: 19, re: /\bsh?a?st(a|e)?r\s?naa?m\s?maa?laa?\b/ },
  { id: 22, re: /\baa?rt(i|ee)\s?aa?rt(a|aa)\b/ },
  { id: 30, re: /\b(sa?l(o|a)k|shlok)\s(mahall?aa?|mehla|mohall?a|m)\s?(9|ix|nauv(a|aa|an|en))\b|\bnov(e|en)\s(mahall?e|mehle)\s(de|ke)\s(sa?l(o|a)k|shlok)\b/ },
  { id: 46, re: /\bra+m?kal(i|ee)\s(\w+\s)?sadd?u?\b/ },
  { id: 53, re: /\bu(g|gg)a?r?a?dant(i|ee)\b/ },
  { id: 78, re: /\b(sa?l(o|a)k|shlok)\s((sh?e(i|e)?kh|baba|bhagat)\s)?fa?r(ee|i)dh?\b/ },
  { id: 101, re: /\bra+m?kal(i|ee)\s(ki|kee|di|dee)\s(vaa?r|waa?r)\s(\w+\s)?(rai\s)?balvand\b/ },
  { id: 99, re: /\bra+m?kal(i|ee)\s(ki|kee|di|dee)\s(vaa?r|waa?r)\s(m|mahall?a|mehla)\s?3\b/ },
  { id: 100, re: /\bra+m?kal(i|ee)\s(ki|kee|di|dee)\s(vaa?r|waa?r)\s(m|mahall?a|mehla)\s?5\b/ },
  { id: 21, re: /\b((sodar|so\sdar)\s)?r[ae]h?[ae]?[ie]?raa?ss?(i|e)?\b|\brarhraas\b/ },
  { id: 23, re: /\b((kirtan|keertan|kirtn)\s)?(sohil+aa?|sohel+i?aa?|soheel+aa?|shoil+aa?|sohela)\b/ },
  { id: 31, re: /\bsukh\s?a?man(i|ee|ie|y)\b/ },
  { id: 10, re: /\baa?n(an|a)d[u]?\s(sahib|saheb|sahab|sahi)\b|\banandu\b/ },
  { id: 2, re: /\b(jupji|japuji|japujee|japji|japjee|japjio)\b|\bjapu?\s(ji|jee|jio)\b/ },
  { id: 4, re: /\bjaa+pu?\s(sahib|saheb|sahab|sahi|ji|jee)\b|^((sri|shri|sree)\s)?jaa+pu?\b|\bjap\s(sahib|saheb|sahab|sahi)\b/ },
  { id: 24, re: /\baa?r[ah]?dh?aa?ss?\b/, follow: false },
  // Added 26 Dec 2026 (docs/bani-audio-missing.md): Laavan, Kuchaji, Suchaji and Gunvanti only when the name is the whole
  // title, since each is also a common word in shabads and talks ("Laavan Anand Karaj", "Gunvanti Gun Sare Nitt").
  { id: 11, re: /^laa?[vw]aa?n$/, follow: false },
  { id: 14, re: /^kuchajj?(i|ee)$/, follow: false },
  { id: 15, re: /^suchajj?(i|ee)$/, follow: false },
  { id: 16, re: /^gun[vw]ant(i|ee)$/, follow: false },
];
// Talk about a bani, a lesson or a simran is not a reading of it.
const TALK = /\b(katha|kathaa|viakhya|vyakhya|viakhia|vyakhia|viakheya|vichar|veechar|arth|arath|arthan|meaning|meanings|translation|steek|teeka|tika|santhya|santheya|santhiya|sainchya|interview|lecture|speech|learn|learning|lesson|lessons|intro|introduction|explanation|discourse|simran|simren|sikhya)\b/;
// A part of a bani (Part 2, Side B, Vol 1, Ashtpadi 1-8, 6 Pauris, a trailing 1 or 2; a year such as 2011 is not a part).
const PART = /\b(part|pt|side|vol|volume|bhag|astpadi|ashtpadi|asatpadi|ashtapadi|pauri|pauris|pauree|pauria)\b|\b\d{1,2}\s?(of|to)\s?\d{1,2}\b|\b\d{1,2}\s\d{1,2}$|(^|\s)\d{1,2}$/;
// Sung, not recited (the words "Kirtan Sohila" are the bani's name and are taken out first).
const SUNG = /\b(kirtan|keertan|kirtn|classical|sung|singing)\b/;

// A title in Gurmukhi ("ਜਪੁਜੀ ਸਾਹਿਬ", "ਰਹਿਰਾਸ", "ਸੁਖਮਨੀ ਸਾਹਿਬ - ਭਾਈ ..."): the words the rules read are written in Roman
// letters first, so one set of rules (and its guards) serves both scripts. Every other Gurmukhi word drops out with the
// punctuation. Whole words only: a Gurmukhi letter or vowel sign may not stand on either side.
const GL = '\u0A01-\u0A75';
const gw = (src) => new RegExp(`(?<![${GL}])(?:${src})(?![${GL}])`, 'g');
const GURMUKHI = [
  ['ਜਪੁ\\s?ਜੀਓ?|ਜਪੁਜੀਓ?', 'japji'], ['ਜਪੁ(?=\\sਸਾਹਿ?ਬ)', 'japji'],
  ['ਜਾਪੁ|ਜਾਪ', 'jaap'],
  ['ਤ(?:੍ਵ|ਵ|੍ਵੈ)\\s?ਪ੍ਰਸਾਦਿ?', 'tav prasad'], ['ਸਵ(?:ੱ?ਯੇ|ੈਯੇ|ੱ?ਈਏ|ੈਏ|ਯੈ)', 'savaiye'], ['ਦੀਨਨ', 'deenan'],
  ['ਬੇਨਤੀ', 'benti'], ['ਚੌਪਈ|ਚੌਪਾਈ|ਚਉਪਈ|ਚੌਪਈਂ', 'chaupai'], ['ਬਚਿੱ?ਤ੍ਰ', 'bachitar'], ['ਨਾਟਕ', 'natak'],
  ['ਅਨੰਦੁ', 'anandu'], ['ਆਨੰਦ|ਅਨੰਦ', 'anand'],
  ['ਸੋਦਰੁ?', 'sodar'], ['ਰਹਿ?ਰਾਸਿ?', 'rehras'], ['ਕੀਰਤਨੁ?', 'kirtan'], ['ਸੋਹਿ?ਲਾ|ਸੋਹੀਲਾ', 'sohila'],
  ['ਸੁਖਮਨੀ', 'sukhmani'], ['ਅਕਾਲ', 'akal'], ['ਉਸਤਤਿ?', 'ustat'], ['ਆਸਾ', 'asa'], ['ਦੀ', 'di'], ['ਕੀ', 'ki'], ['ਵਾਰ', 'var'],
  ['ਅਰਦਾਸਿ?', 'ardas'], ['ਸਾਹਿ?ਬ', 'sahib'], ['ਜੀ', 'ji'], ['ਸ੍ਰੀ', 'sri'],
  ['ਵਾਹਿਗੁਰੂ', 'waheguru'], ['ਮੂਲ', 'mool'], ['ਮੰਤ੍ਰ|ਮੰਤਰ', 'mantar'], ['ਗੁਰਮੰਤ੍ਰ|ਗੁਰਮੰਤਰ', 'gurmantar'], ['ਨਾਮੁ?', 'naam'],
  // talk, lessons, parts (TALK and PART below)
  ['ਕਥਾ', 'katha'], ['ਵਿਆਖਿਆ', 'viakhya'], ['ਅਰਥ', 'arth'], ['ਸੰਥਿਆ', 'santhya'], ['ਸਟੀਕ', 'steek'], ['ਟੀਕਾ', 'teeka'],
  ['ਸਿਮਰਨੁ?', 'simran'], ['ਵੀਚਾਰੁ?|ਵਿਚਾਰੁ?', 'vichar'], ['ਸਿੱ?ਖਿਆ', 'sikhya'],
  ['ਭਾਗ', 'bhag'], ['ਅਸ(?:\u0A3C)?ਟਪਦੀ|ਅਸ਼ਟਪਦੀ', 'ashtpadi'], ['ਪਉੜੀ(?:ਆਂ)?', 'pauri'],
].map(([src, roman]) => [gw(src), ` ${roman} `]);
const romanGurmukhi = (s) => {
  let x = String(s || '').normalize('NFC');
  if (!/[\u0A00-\u0A7F]/.test(x)) return x;
  x = x.replace(/[\u0A66-\u0A6F]/g, (d) => String(d.charCodeAt(0) - 0x0A66));
  for (const [re, roman] of GURMUKHI) x = x.replace(re, roman);
  return x;
};

// Lower case, accents and punctuation out, "&" read as "and", one space, a leading track number taken off.
const norm = (s) => romanGurmukhi(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, ' ').trim().replace(/^\d{1,3}\s(?=[a-z])/, '');

// Every bani a normalised text names, in the order of the rules. Each rule takes out every place it matched.
function scan(text) {
  let rest = text;
  const found = [];
  for (const r of RULES) {
    for (let k = 0, m; k < 5 && (m = r.re.exec(rest)) && m[0]; k++) {
      if (!found.some((f) => f.id === r.id)) found.push(r);
      rest = (rest.slice(0, m.index) + ' ' + rest.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim();
    }
  }
  return found;
}

// The bani one Library recording reads, with whether the reader may move the text along by its length, or null.
// album: used only when the title itself is just a part ("Part 2", "02") and names no bani.
function matchTitle(title, album = '') {
  const t = norm(title);
  if (!t || TALK.test(t) || TALK.test(norm(album))) return null;
  let found = scan(t);
  let fromAlbum = false;
  if (!found.length && (PART.test(t) || /^\d{1,3}$/.test(t))) { found = scan(norm(album)); fromAlbum = true; }
  const ids = [...new Set(found.map((f) => f.id))];
  if (ids.length !== 1 || ids[0] === 0) return null;
  const rule = found[0];
  const sung = SUNG.test(t.replace(/\b(kirtan|keertan|kirtn)\s(sohil|sohel|soheel|shoil)\w*/g, ' '));
  return { baniId: ids[0], follow: !(fromAlbum || rule.follow === false || sung || PART.test(t)) };
}
const baniOfTitle = (title, album) => { const m = matchTitle(title, album); return m ? m.baniId : null; };
// The banis a title can be matched to (the /api/library/banis list and the audit's reason).
const TITLE_BANIS = [...new Set(RULES.map((r) => r.id).filter(Boolean))].sort((a, b) => a - b);
const HEADING = 'Nitnem and Paths';

const MAX_OWNED = 500;
const OWNED_FIELDS = ['baniId', 'title', 'artist', 'url', 'credit', 'licenceNote', 'proofKept', 'approved'];
const fieldError = (field, msg) => Object.assign(new Error(msg), { field });

function httpsUrl(v) {
  try { return new URL(v).protocol === 'https:'; } catch { return false; }
}
// One owner-attached recording, checked on the server (the client is never trusted). Throws with the field named.
function cleanOwned(input, prev) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Expected an object');
  const text = (k, max, required) => {
    const v = input[k] == null ? '' : String(input[k]).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
    if (required && !v) throw fieldError(k, `${k} is required`);
    return v;
  };
  const baniId = String(input.baniId == null ? '' : input.baniId).trim();
  if (!/^[1-9]\d{0,3}$/.test(baniId)) throw fieldError('baniId', 'Use the BaniDB bani number, a whole number');
  const url = text('url', 1000, true);
  if (!httpsUrl(url)) throw fieldError('url', 'The audio link must be a valid address starting with https://');
  for (const k of ['proofKept', 'approved']) {
    if (typeof input[k] !== 'boolean') throw fieldError(k, `${k} must be true or false`);
  }
  const licenceNote = text('licenceNote', 300, true);
  // Approved only after the owner ticks it, and only with the proof kept.
  if (input.approved && !input.proofKept) throw fieldError('approved', 'Tick "Proof kept" first: a recording is shown only with its permission on file');
  const id = prev && prev.id ? prev.id : crypto.createHash('sha1').update(`${baniId}|${url}`).digest('hex').slice(0, 12);
  return { id, baniId: Number(baniId), title: text('title', 200, true), artist: text('artist', 200, true), url, credit: text('credit', 200, true),
    licenceNote, proofKept: input.proofKept, approved: input.approved };
}
const cleanOwnedList = (raw) => {
  const out = [];
  for (const r of Array.isArray(raw) ? raw : []) {
    try {
      const c = cleanOwned(r, r);
      if (!out.some((x) => x.id === c.id)) out.push(c);
    } catch { /* a row that does not pass is dropped, never shown */ }
    if (out.length >= MAX_OWNED) break;
  }
  return out;
};
// What the app may see of the owner's recordings: Approved with proof kept, as a Library-shaped track, never the licence note.
const ownedFor = (owned, baniId) => owned
  .filter((o) => o.baniId === baniId && o.approved && o.proofKept)
  .map((o) => ({ id: o.id, title: o.title, artist: o.artist, album: '', audioUrl: o.url, credit: o.credit, timed: false }));

// A bani sung or read by a ragi is often filed with his kirtan ("Kirtan and Shabads"), so it never reached the bani's page.
// There a title counts only when it is the bani and nothing else ("Jap Ji Saheb", "Choupai Sahib Ji Da Paath"), alone or
// followed by " - <a person>" ("Anand Sahib Da Paath - Harbans Singh (Jagadhri Wale)"), and a person is named. So a Shabad,
// a "Di Mahima", a Guldasta, a sakhi or a bare "Jaap" stays kirtan. They play, but never move the text along (sung).
const KIRTAN = 'Kirtan and Shabads';
const PERSON = /\b(singh|kaur|bhai|bibi|giani|ragi|jatha)\b/i;
const PLAIN_WORDS = /\b(sri|shri|sree|ji|jee|sahib|saheb|sahab|da|di|paath|path|full|complete|sampuran)\b/g;
// A name written in a title, as the Library writes the same person.
const SAME = { 'harbans singh (jagadhri wale)': 'Harbans Singh (Jagadhari Wale)' };
const sameReciter = (name) => SAME[name.toLowerCase()] || name;
function kirtanBani(t) {
  const cut = /^(.*?)\s+-\s+(.+)$/.exec(String(t.title || ''));
  const named = cut && PERSON.test(cut[2]) ? cut : null;
  const title = named ? named[1] : t.title;
  const reciter = named ? sameReciter(named[2].trim()) : String(t.artist || '').trim();
  const m = PERSON.test(reciter) ? matchTitle(title) : null;
  if (!m) return null;
  let rest = norm(title);
  if (rest === 'jaap' || rest === 'jap') return null;
  for (const r of RULES) if (r.id === m.baniId) rest = rest.replace(r.re, ' ');
  return rest.replace(PLAIN_WORDS, ' ').trim() ? null : { baniId: m.baniId, reciter };
}

// Title matches among the tracks the library shows (index "on": approved, licensed, not hidden). Whole readings come
// first, then parts and sung ones (follow: false), then the ones from kirtan, each group in the library's own order.
function titleTracks(shownTracks, baniId) {
  const hits = [], sung = [];
  for (const t of shownTracks) {
    if (t.heading === KIRTAN) {
      const k = kirtanBani(t);
      if (k && k.baniId === baniId) sung.push({ id: t.id, title: t.title, artist: k.reciter, album: t.album || '', audioUrl: t.url, credit: t.credit, timed: false, follow: false });
      continue;
    }
    if (t.heading !== HEADING) continue;
    const m = matchTitle(t.title, t.album);
    if (!m || m.baniId !== baniId) continue;
    hits.push({ id: t.id, title: t.title, artist: t.artist, album: t.album || '', audioUrl: t.url, credit: t.credit, timed: false, ...(m.follow ? {} : { follow: false }) });
  }
  return [...hits.filter((h) => h.follow !== false), ...hits.filter((h) => h.follow === false), ...sung];
}

// timed (from baniTracks) first, then title matches and the owner's, no repeats. The reader opens on the first one, so the
// recordings its text can move with (whole readings) stand before those that only play (follow: false).
function mergeTracks(timed, matched, owned) {
  const seen = new Set();
  const out = [];
  for (const t of [...timed.map((x) => ({ ...x, timed: true })), ...matched, ...owned]) {
    if (seen.has(t.id)) continue;
    seen.add(t.id);
    out.push(t);
  }
  return [...out.filter((t) => t.follow !== false), ...out.filter((t) => t.follow === false)];
}

// The audit: for every bani, why it has or lacks audio. banis: [{ ID, transliteration, gurmukhiUni }].
// all: every library row ({ id, heading, title, approved, license, url }); shownIds: ids the app shows;
// timedIds: bani id -> track ids with valid word timings; hasLicence: the library's own check.
function audit({ banis, all, shownIds, timedByBani, owned = [] }) {
  const byId = new Map(all.map((t) => [t.id, t]));
  return banis.map((b) => {
    const id = Number(b.ID);
    const timed = (timedByBani.get(id) || []).filter((tid) => shownIds.has(tid));
    const timedHidden = (timedByBani.get(id) || []).filter((tid) => !shownIds.has(tid));
    const rows = all.filter((t) => t.heading === HEADING && baniOfTitle(t.title, t.album) === id);
    const shown = rows.filter((t) => shownIds.has(t.id));
    const unapproved = rows.filter((t) => !shownIds.has(t.id));
    const own = owned.filter((o) => o.baniId === id);
    const ownOn = ownedFor(own, id);
    let audio = 'none', why = '';
    if (timed.length) { audio = 'audio with word timing'; }
    else if (shown.length || ownOn.length) { audio = 'audio without timing (auto-scroll follows)'; why = 'no timing file for this bani: the page shows the recording and auto-scroll, no lit words'; }
    else if (timedHidden.length) { why = 'a timing file exists but its track is not Approved or is hidden'; }
    else if (unapproved.length) { why = 'library rows exist but none is Approved with a licence note'; }
    else if (own.length) { why = 'an attached recording is waiting for the owner to tick Approved with proof kept'; }
    else { why = TITLE_BANIS.includes(id) ? 'no library row with this title' : 'no library row (title match is only defined for the main banis)'; }
    void byId;
    return { baniId: id, name: b.transliteration || '', gurmukhi: b.gurmukhiUni || '', timedTracks: timed.length, approvedTitleMatches: shown.length,
      attachedApproved: ownOn.length, unapprovedRows: unapproved.length, status: audio, reason: why };
  });
}

module.exports = { TITLE_BANIS, HEADING, norm, matchTitle, baniOfTitle, cleanOwned, cleanOwnedList, ownedFor, titleTracks, kirtanBani, mergeTracks, audit, OWNED_FIELDS, MAX_OWNED };
