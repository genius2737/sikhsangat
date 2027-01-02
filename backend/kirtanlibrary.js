// Kirtan library (feat_kirtan_library): the recorded kirtan collection, browsable by raga and by ragi.
// Zero dependencies. Used by server.js, backend/listenseed.js and the dashboard (its data comes from the API).
//
// What goes in:
//   - the Kirtan library list in the dashboard (DATA_DIR/kirtan.json): official kirtan archives and pages, each with
//     raga, ragi or jatha, title, source, official link and credit (starter rows: npm run seed:kirtan);
//   - the Library's kirtan tracks (heading "Kirtan and Shabads", SikhLive.com, streamed from their own links).
// A Library track gets its raga from the Shabad it is attached to in the Kirtan Pothi (DATA_DIR/pothi.json): the
// Shabad's Ang falls inside one raga's Ang range. A track with no attached Shabad gets a raga only when its own title
// names one of the 31 ragas exactly ("(Raag Bilaval, Teen Taal)"); that link is marked via "title". Nothing is guessed
// beyond that: the rest are listed under "Raga not known yet".
//
// Live feeds (SGPC live kirtan, Golden Temple live, any live stream) belong in Radio stations only: isLiveFeed() keeps
// them out of this list (the dashboard refuses them, the starter list may not hold one, and the app never gets one).
//
// No audio is downloaded, stored or proxied: each entry carries the source's own link, and Library tracks keep their
// own https link on sikhlive.com, which the phone streams directly. Credit is on every entry.

const { findRows, keyOf, soundScore } = require('./searchkey.js');
const Media = require('./mediaresolve.js');
const pageAudio = require('./pageaudio.js');

// The 31 ragas of Sri Guru Granth Sahib in SGGS order, with their Ang ranges. Source: BaniDB /v2/raags (checked
// 2026-11-20), cross-checked with the raag sections of the Shabad OS database. Two of BaniDB's Start/End numbers
// disagree with its own labels and with the Angs themselves: Maaroo starts on Ang 989 (the field says 889, which is
// Raamkalee) and Jaijaavantee ends on Ang 1353 (the field says 1429; from 1353 on the Angs are Salok Sehskritee and the
// closing banis, checked with /v2/angs/1353 and /v2/angs/1359). The ranges below follow the Angs.
// en: the usual roman name; pa: Gurmukhi as BaniDB writes it (Bhairo written with ਉ, BaniDB has ੳ and a double space);
// hi: Devanagari, to be checked by a Hindi speaker. aliases: spellings seen in recording titles (lower case, no spaces).
const RAGAS = [
  { n: 1, id: 'sri', en: 'Sri Raag', pa: 'ਸਿਰੀ ਰਾਗੁ', hi: 'सिरी राग', start: 14, end: 93, banidb: 5, aliases: ['sri', 'siri', 'sree', 'siree', 'shri', 'shree'] },
  { n: 2, id: 'majh', en: 'Majh', pa: 'ਰਾਗੁ ਮਾਝ', hi: 'राग माझ', start: 94, end: 150, banidb: 6, aliases: ['majh', 'maajh', 'maanjh', 'manjh', 'maaj'] },
  { n: 3, id: 'gauri', en: 'Gauri', pa: 'ਰਾਗੁ ਗਉੜੀ', hi: 'राग गउड़ी', start: 151, end: 346, banidb: 7, aliases: ['gauri', 'gauree', 'gaudi', 'gaurhi', 'gaoudi', 'gourhi', 'gouri', 'guaree', 'gori', 'gaudee'] },
  { n: 4, id: 'asa', en: 'Asa', pa: 'ਰਾਗੁ ਆਸਾ', hi: 'राग आसा', start: 347, end: 488, banidb: 8, aliases: ['asa', 'aasa', 'aasaa', 'asaa'] },
  { n: 5, id: 'gujri', en: 'Gujri', pa: 'ਰਾਗੁ ਗੂਜਰੀ', hi: 'राग गूजरी', start: 489, end: 526, banidb: 9, aliases: ['gujri', 'gujari', 'goojri', 'goojaree', 'gujree', 'gurjri', 'goojree'] },
  { n: 6, id: 'devgandhari', en: 'Devgandhari', pa: 'ਰਾਗੁ ਦੇਵਗੰਧਾਰੀ', hi: 'राग देवगंधारी', start: 527, end: 536, banidb: 10, aliases: ['devgandhari', 'dayvgandhaaree', 'devgandhaari', 'devgandharee', 'devghandhari', 'dayvgandhari'] },
  { n: 7, id: 'bihagra', en: 'Bihagra', pa: 'ਰਾਗੁ ਬਿਹਾਗੜਾ', hi: 'राग बिहागड़ा', start: 537, end: 556, banidb: 11, aliases: ['bihagra', 'bihaagraa', 'bihagda', 'bihagara', 'bihaagra', 'bihagraa', 'behagri', 'behagra', 'bihagri', 'bihaagri'] },
  { n: 8, id: 'vadhans', en: 'Vadhans', pa: 'ਰਾਗੁ ਵਡਹੰਸੁ', hi: 'राग वडहंस', start: 557, end: 594, banidb: 12, aliases: ['vadhans', 'wadhans', 'wadahans', 'vadahans', 'vadhhans', 'badhans'] },
  { n: 9, id: 'sorath', en: 'Sorath', pa: 'ਰਾਗੁ ਸੋਰਠਿ', hi: 'राग सोरठि', start: 595, end: 659, banidb: 13, aliases: ['sorath', 'sorathi', 'sorat'] },
  { n: 10, id: 'dhanasri', en: 'Dhanasri', pa: 'ਰਾਗੁ ਧਨਾਸਰੀ', hi: 'राग धनासरी', start: 660, end: 695, banidb: 14, aliases: ['dhanasri', 'dhanaasree', 'dhanasari', 'dhanasree', 'dhanashri', 'dhanaasri', 'dnasri', 'dhanasiri'] },
  { n: 11, id: 'jaitsri', en: 'Jaitsri', pa: 'ਰਾਗੁ ਜੈਤਸਰੀ', hi: 'राग जैतसरी', start: 696, end: 710, banidb: 15, aliases: ['jaitsri', 'jaithsree', 'jaitsree', 'jaitshri', 'jaitsari'] },
  { n: 12, id: 'todi', en: 'Todi', pa: 'ਰਾਗੁ ਟੋਡੀ', hi: 'राग टोडी', start: 711, end: 718, banidb: 16, aliases: ['todi', 'todee', 'toddi', 'dhodi', 'todhi'] },
  { n: 13, id: 'bairari', en: 'Bairari', pa: 'ਰਾਗੁ ਬੈਰਾੜੀ', hi: 'राग बैराड़ी', start: 719, end: 720, banidb: 17, aliases: ['bairari', 'bairaaree', 'bairaari', 'bairadi'] },
  { n: 14, id: 'tilang', en: 'Tilang', pa: 'ਰਾਗੁ ਤਿਲੰਗ', hi: 'राग तिलंग', start: 721, end: 727, banidb: 18, aliases: ['tilang', 'tilaang', 'tilung', 'tirang'] },
  { n: 15, id: 'suhi', en: 'Suhi', pa: 'ਰਾਗੁ ਸੂਹੀ', hi: 'राग सूही', start: 728, end: 794, banidb: 19, aliases: ['suhi', 'soohi', 'soohee', 'suhee'] },
  { n: 16, id: 'bilaval', en: 'Bilaval', pa: 'ਰਾਗੁ ਬਿਲਾਵਲ', hi: 'राग बिलावल', start: 795, end: 858, banidb: 20, aliases: ['bilaval', 'bilawal', 'bilaaval', 'bilaawal', 'bilavalu', 'bilawalu'] },
  { n: 17, id: 'gond', en: 'Gond', pa: 'ਰਾਗੁ ਗੋਂਡ', hi: 'राग गोंड', start: 859, end: 875, banidb: 21, aliases: ['gond', 'gound'] },
  { n: 18, id: 'ramkali', en: 'Ramkali', pa: 'ਰਾਗੁ ਰਾਮਕਲੀ', hi: 'राग रामकली', start: 876, end: 974, banidb: 22, aliases: ['ramkali', 'raamkalee', 'raamkali', 'ramkalee', 'ramkli'] },
  { n: 19, id: 'nat-narayan', en: 'Nat Narayan', pa: 'ਰਾਗੁ ਨਟ ਨਾਰਾਇਨ', hi: 'राग नट नारायन', start: 975, end: 983, banidb: 23, aliases: ['natnarayan', 'natnaaraayan', 'natnarain', 'natnaraen', 'nat', 'nutnarain', 'nattnarayan', 'natnaraain'] },
  { n: 20, id: 'mali-gaura', en: 'Mali Gaura', pa: 'ਰਾਗੁ ਮਾਲੀ ਗਉੜਾ', hi: 'राग माली गउड़ा', start: 984, end: 988, banidb: 24, aliases: ['maligaura', 'maaleegauraa', 'maligauda', 'maaligaura', 'maligoura', 'maleegaura'] },
  { n: 21, id: 'maru', en: 'Maru', pa: 'ਰਾਗੁ ਮਾਰੂ', hi: 'राग मारू', start: 989, end: 1106, banidb: 25, aliases: ['maru', 'maaru', 'maaroo', 'maroo'] },
  { n: 22, id: 'tukhari', en: 'Tukhari', pa: 'ਰਾਗੁ ਤੁਖਾਰੀ', hi: 'राग तुखारी', start: 1107, end: 1117, banidb: 26, aliases: ['tukhari', 'tukhaari', 'tukhaaree', 'tukharee'] },
  { n: 23, id: 'kedara', en: 'Kedara', pa: 'ਰਾਗੁ ਕੇਦਾਰਾ', hi: 'राग केदारा', start: 1118, end: 1124, banidb: 27, aliases: ['kedara', 'kaydaaraa', 'kedaara', 'kedar', 'kedaraa'] },
  { n: 24, id: 'bhairo', en: 'Bhairo', pa: 'ਰਾਗੁ ਭੈਰਉ', hi: 'राग भैरउ', start: 1125, end: 1167, banidb: 28, aliases: ['bhairo', 'bhairao', 'bhairon', 'bhairav', 'bhairau'] },
  { n: 25, id: 'basant', en: 'Basant', pa: 'ਰਾਗੁ ਬਸੰਤ', hi: 'राग बसंत', start: 1168, end: 1196, banidb: 29, aliases: ['basant', 'basantu', 'vasant', 'bassant'] },
  { n: 26, id: 'sarang', en: 'Sarang', pa: 'ਰਾਗੁ ਸਾਰੰਗ', hi: 'राग सारंग', start: 1197, end: 1253, banidb: 30, aliases: ['sarang', 'saarang', 'saarag', 'sarag'] },
  { n: 27, id: 'malar', en: 'Malar', pa: 'ਰਾਗੁ ਮਲਾਰ', hi: 'राग मलार', start: 1254, end: 1293, banidb: 31, aliases: ['malar', 'malaar', 'malhar', 'malhaar'] },
  { n: 28, id: 'kanara', en: 'Kanara', pa: 'ਰਾਗੁ ਕਾਨੜਾ', hi: 'राग कानड़ा', start: 1294, end: 1318, banidb: 32, aliases: ['kanara', 'kaanraa', 'kaanra', 'kanra', 'kaanada', 'kanada', 'kaanara', 'kaanrha', 'kanrha', 'kanhra'] },
  { n: 29, id: 'kalyan', en: 'Kalyan', pa: 'ਰਾਗੁ ਕਲਿਆਨ', hi: 'राग कलिआन', start: 1319, end: 1326, banidb: 33, aliases: ['kalyan', 'kalyaan', 'kaliaan', 'kalian', 'kalyaana'] },
  { n: 30, id: 'parbhati', en: 'Parbhati', pa: 'ਰਾਗੁ ਪ੍ਰਭਾਤੀ', hi: 'राग प्रभाती', start: 1327, end: 1351, banidb: 34, aliases: ['parbhati', 'prabhaatee', 'prabhati', 'parbhaati', 'prabhaati', 'parbhatee', 'parbati', 'parbhaatee'] },
  { n: 31, id: 'jaijavanti', en: 'Jaijavanti', pa: 'ਰਾਗੁ ਜੈਜਾਵੰਤੀ', hi: 'राग जैजावंती', start: 1352, end: 1353, banidb: 35, aliases: ['jaijavanti', 'jaijaavantee', 'jaijawanti', 'jaijaivanti', 'jaijavantee', 'jaivanti', 'jaiwanti'] },
];
const RAGA_BY_ID = new Map(RAGAS.map((r) => [r.id, r]));
// Raga forms that are part of the SGGS raga ("Gauri Purbi", "Asa Kafi", "Bilaval Dakhni", ...): a title raag of the
// raga name followed by one of these still counts as that raga. Anything else after the name ("Maaru Bihag",
// "Sarang Shudh") is a different raag and is not linked.
const FORMS = ['purbi', 'poorbi', 'bairagan', 'bairaagan', 'guareri', 'gwareri', 'cheti', 'chaiti', 'dipki', 'deepki', 'majh', 'maajh', 'malva', 'maalva', 'mala', 'maala',
  'sorath', 'kafi', 'kaafi', 'asavari', 'asaavari', 'dakhni', 'dakhani', 'dakhnee', 'lalit', 'mangal', 'hindol', 'bhopali', 'bibhas', 'vibhas', 'purbideepki'];
const ALIAS = new Map();
for (const r of RAGAS) for (const a of [r.id.replace(/-/g, ''), ...r.aliases]) ALIAS.set(a.toLowerCase(), r.id);
// "Asavari" alone is a form of Asa in the SGGS (Asa Asavari, Ang 369).
ALIAS.set('asavari', 'asa'); ALIAS.set('aasavari', 'asa');

const s = (v) => (v == null ? '' : String(v)).trim();
const loose = (v) => s(v).toLowerCase().normalize('NFC');

// The raga an Ang belongs to, or null (Angs 1 to 13 and 1353 on hold the Nitnem banis and closing banis, not a raga;
// Ang 1353 itself opens with the last Jaijavanti Shabad, so it is given to Jaijavanti).
function ragaOfAng(ang) {
  const a = Number(ang);
  if (!Number.isInteger(a)) return null;
  return RAGAS.find((r) => a >= r.start && a <= r.end) || null;
}

// A raga named by id, by any listed spelling, by its Gurmukhi or Hindi name, or "Raag <name>": the raga or null.
function ragaByName(v) {
  const t = loose(v);
  if (!t) return null;
  if (RAGA_BY_ID.has(t)) return RAGA_BY_ID.get(t);
  const exact = RAGAS.find((r) => loose(r.en) === t || loose(r.pa) === t || loose(r.hi) === t || loose(r.pa).replace(/^ਰਾਗੁ\s*/, '') === t);
  if (exact) return exact;
  const key = t.replace(/^(raa?g[ua]?|ragu)\s+/, '').replace(/\s+(raa?g[ua]?)$/, '').replace(/[^a-z]/g, '');
  return ALIAS.has(key) ? RAGA_BY_ID.get(ALIAS.get(key)) : null;
}

// The raga a recording's own title names: "(Raag Bilaval, Teen Taal)", "Raag Asa Kafi - ...", "Siri Raag", "(Raag Maajh
// Mahalla 2)". Only one of the 31 names (or a listed form of one) counts. A title naming two different ragas, or a raag
// outside the 31 ("Raag Maaru Bihag", "Raag Sarang Shudh", "Raag Basant Purvi Ang"), gives null: not guessed.
// The title may also give the Ang ("Ang 201", "SGGS Page 603"): a raga by that Ang counts too, and a title whose raga
// name and Ang disagree gives null. "<raga> Mohalla 5" without the word Raag counts as well ("Gori Mohalla 5").
const MAHALLA = /^(mohalla|mahalla|mahla|mehla|mehal|mahal|m)$/;
function ragaFromTitle(title) {
  const t = loose(title).replace(/\braa?g\s+(darbar|raagni|ragni|rattan|ratan|sabha|kirtan|keertan|guldasta)\b/g, ' ');
  const found = new Set();
  const named = (w1, w2, w3) => {
    // Two-word names first ("Nut Narain", "Dev Gandhari", "Jai Vanti", "Mali Gaura").
    const two = w2 && ALIAS.get(w1 + w2);
    const id = two || ALIAS.get(w1);
    if (!id) return MAHALLA.test(w1) ? '' : '?'; // "Raag Mohalla 4": names no raga, but no other raag either
    const next = two ? w3 : w2;
    return next && NOT_SGGS.has(next) ? '?' : id;
  };
  let m;
  const re = /\b(?:raa?g[ua]?)\s+([a-z]+)(?:\s+([a-z]+))?(?:\s+([a-z]+))?/g;
  while ((m = re.exec(t))) { const id = named(m[1], m[2] || '', m[3] || ''); if (id) found.add(id); }
  const re2 = /(?:^|[(\[,\-]\s*)([a-z]+)(?:\s+([a-z]+))?\s+(?:mohalla|mahalla|mahla|mehla)\b/g;
  while ((m = re2.exec(t))) {
    const [, w1, w2 = ''] = m;
    // "(Gori Mohalla", "(Raag Maajh Mahalla", "(Dev Ghandhari Mohalla", "(Gauri Guareri Mohalla".
    const id = (w2 && ALIAS.get(w1 + w2)) || (w2 ? ALIAS.get(w2) || (FORMS.includes(w2) ? ALIAS.get(w1) : '') : ALIAS.get(w1));
    if (id) found.add(id);
  }
  if (/\b(sri|siri|sree|siree|shri)\s+raa?g\b/.test(t) && !/\braa?gan\s+vich\b/.test(t)) found.add('sri');
  const angs = [...t.matchAll(/\b(?:ang|anng|page|panna)\s+(\d{1,4})\b/g)].map((x) => ragaOfAng(Number(x[1])));
  if (angs.some((r) => !r)) found.add('?');
  for (const r of angs) if (r) found.add(r.id);
  if (found.size !== 1 || found.has('?')) return null;
  return RAGA_BY_ID.get([...found][0]);
}
// Words that, right after a raga name, make it a different raag than the SGGS one.
const NOT_SGGS = new Set(['bihag', 'bihaag', 'shudh', 'shuddh', 'bahaar', 'bahar', 'purvi', 'poorvi', 'yaman', 'darbari', 'bageshri', 'bhimpalasi', 'khamaj', 'des', 'desh',
  'jaunpuri', 'multani', 'marwa', 'puriya', 'pilu', 'kauns', 'kalingra', 'bhatiyar', 'hamir', 'chandni', 'nand', 'vardhans', 'ramdasi', 'mian', 'miyan']);

// Live feeds belong in Radio stations only. A row is a live feed when its kind says so, or its title or link is a
// live broadcast (SGPC live kirtan, Golden Temple live, a live stream, a radio channel). A live recording of a
// kirtan darbar is a recording, not a feed: "live" alone does not count.
const LIVE_KINDS = ['Official live kirtan', 'Live kirtan', 'Live stream'];
function isLiveFeed(r) {
  if (!r || typeof r !== 'object') return false;
  if (LIVE_KINDS.includes(s(r.kind))) return true;
  const title = loose(r.title || r.name);
  const url = loose(r.url);
  if (/\blive\s*(kirtan|keertan|stream|streaming|feed|broadcast|telecast|radio|tv)\b|\b(kirtan|keertan)\s+live\b|\blive\s+from\b|ਸਿੱਧਾ ਪ੍ਰਸਾਰਣ|लाइव|सीधा प्रसारण/.test(title)) return true;
  if (/\/live-kirtan|\/live_stream|live_stream\?|\/live(\/|$|\?)|play\.sikhnet\.com\/radio|\.m3u8?(\?|$)|\.pls(\?|$)|youtube\.com\/(c\/)?sgpcamritsar|youtube\.com\/@sgpcamritsar|\/radio\//.test(url)) return true;
  return false;
}
const LIVE_NOTE = 'This is a live feed. Live feeds (SGPC live kirtan, Golden Temple live, any live stream) belong in Radio stations only: add it there, and keep the Kirtan library for recordings and archives.';

// UI words in the three languages, shared by the dashboard and the app (src/kirtanlibrary/logic.ts keeps a copy for the
// phone; npm run test:kirtan-library checks they match). Our own words.
const LABELS = {
  en: { title: 'Kirtan library', byRaga: 'By raga', byRagi: 'Kirtaniye / Ragi Jathe', all: 'All', allRagas: 'All ragas', allRagis: 'All ragis', unknownRaga: 'Raga not known yet', search: 'Search title, ragi or raga',
    ang: 'Ang', angs: 'Angs', recordings: 'recordings', ragi: 'Ragi or jatha', raga: 'Raga', source: 'Source', open: 'Open the source', play: 'Play', noResults: 'Nothing matches.',
    intro: 'Kirtan recordings to play at any time. Choose a Kirtaniya or Ragi Jatha, or a raga, or search. Live kirtan is in Radio.', more: 'Show more', offline: 'You are offline. The saved list is shown.',
    off: 'The Kirtan library is not switched on in this version of the app.', error: 'The list could not be loaded. Please try again later.', loading: 'Loading…',
    opensNote: 'Opens on the source’s own website.', creditNote: 'Each recording is credited to its source. We are not affiliated with them.', back: 'Back',
    karaoke: 'Sing along', karaokeOnly: 'Only those to sing along', karaokeNote: 'The lines light up as they are sung.',
    portals: 'More kirtan collections', opensPlayer: 'Opens official player', bySource: 'By source', allSources: 'All sources', allRecordings: 'Kirtan and Shabads' },
  pa: { title: 'ਕੀਰਤਨ ਲਾਇਬ੍ਰੇਰੀ', byRaga: 'ਰਾਗ ਅਨੁਸਾਰ', byRagi: 'ਕੀਰਤਨੀਏ / ਰਾਗੀ ਜਥੇ', all: 'ਸਾਰੇ', allRagas: 'ਸਾਰੇ ਰਾਗ', allRagis: 'ਸਾਰੇ ਰਾਗੀ', unknownRaga: 'ਰਾਗ ਹਾਲੇ ਪਤਾ ਨਹੀਂ', search: 'ਸਿਰਲੇਖ, ਰਾਗੀ ਜਾਂ ਰਾਗ ਲੱਭੋ',
    ang: 'ਅੰਗ', angs: 'ਅੰਗ', recordings: 'ਰਿਕਾਰਡਿੰਗਾਂ', ragi: 'ਰਾਗੀ ਜਾਂ ਜਥਾ', raga: 'ਰਾਗ', source: 'ਸਰੋਤ', open: 'ਸਰੋਤ ਖੋਲ੍ਹੋ', play: 'ਚਲਾਓ', noResults: 'ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ।',
    intro: 'ਕੀਰਤਨ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ, ਜਦੋਂ ਚਾਹੋ ਸੁਣੋ। ਰਾਗੀ ਜਾਂ ਰਾਗ ਚੁਣੋ, ਜਾਂ ਲੱਭੋ। ਸਿੱਧਾ ਕੀਰਤਨ ਰੇਡੀਓ ਵਿੱਚ ਹੈ।', more: 'ਹੋਰ ਵੇਖੋ', offline: 'ਤੁਸੀਂ ਆਫ਼ਲਾਈਨ ਹੋ। ਸੰਭਾਲੀ ਸੂਚੀ ਵਿਖਾਈ ਗਈ ਹੈ।',
    off: 'ਇਸ ਐਪ ਵਿੱਚ ਕੀਰਤਨ ਲਾਇਬ੍ਰੇਰੀ ਹਾਲੇ ਚਾਲੂ ਨਹੀਂ ਹੈ।', error: 'ਸੂਚੀ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕੀ। ਕਿਰਪਾ ਕਰਕੇ ਬਾਅਦ ਵਿੱਚ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', loading: 'ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ…',
    opensNote: 'ਸਰੋਤ ਦੀ ਆਪਣੀ ਵੈੱਬਸਾਈਟ ਉੱਤੇ ਖੁੱਲ੍ਹਦਾ ਹੈ।', creditNote: 'ਹਰ ਰਿਕਾਰਡਿੰਗ ਉਸ ਦੇ ਸਰੋਤ ਦੇ ਨਾਂ ਨਾਲ ਹੈ। ਸਾਡਾ ਉਹਨਾਂ ਨਾਲ ਕੋਈ ਸੰਬੰਧ ਨਹੀਂ।', back: 'ਪਿੱਛੇ',
    karaoke: 'ਨਾਲ ਗਾਓ', karaokeOnly: 'ਸਿਰਫ਼ ਨਾਲ ਗਾਉਣ ਵਾਲੇ', karaokeNote: 'ਗਾਈ ਜਾ ਰਹੀ ਪੰਗਤੀ ਨਾਲ-ਨਾਲ ਚਮਕਦੀ ਹੈ।',
    portals: 'ਕੀਰਤਨ ਦੇ ਹੋਰ ਸੰਗ੍ਰਹਿ', opensPlayer: 'ਅਧਿਕਾਰਤ ਪਲੇਅਰ ਖੋਲ੍ਹਦਾ ਹੈ', bySource: 'ਸਰੋਤ ਅਨੁਸਾਰ', allSources: 'ਸਾਰੇ ਸਰੋਤ', allRecordings: 'ਕੀਰਤਨ ਅਤੇ ਸ਼ਬਦ' },
  hi: { title: 'कीर्तन लाइब्रेरी', byRaga: 'राग के अनुसार', byRagi: 'कीर्तनिये / रागी जत्थे', all: 'सभी', allRagas: 'सभी राग', allRagis: 'सभी रागी', unknownRaga: 'राग अभी पता नहीं', search: 'शीर्षक, रागी या राग खोजें',
    ang: 'अंग', angs: 'अंग', recordings: 'रिकॉर्डिंग', ragi: 'रागी या जत्था', raga: 'राग', source: 'स्रोत', open: 'स्रोत खोलें', play: 'चलाएँ', noResults: 'कुछ नहीं मिला।',
    intro: 'कीर्तन की रिकॉर्डिंग, जब चाहें सुनें। रागी या राग चुनें, या खोजें। सीधा कीर्तन रेडियो में है।', more: 'और देखें', offline: 'आप ऑफ़लाइन हैं। सहेजी गई सूची दिखाई गई है।',
    off: 'इस ऐप में कीर्तन लाइब्रेरी अभी चालू नहीं है।', error: 'सूची नहीं खुल सकी। कृपया बाद में फिर से कोशिश करें।', loading: 'खुल रहा है…',
    opensNote: 'स्रोत की अपनी वेबसाइट पर खुलता है।', creditNote: 'हर रिकॉर्डिंग उसके स्रोत के नाम के साथ है। हमारा उनसे कोई संबंध नहीं।', back: 'वापस',
    karaoke: 'साथ गाएँ', karaokeOnly: 'सिर्फ़ साथ गाने वाले', karaokeNote: 'गाई जा रही पंक्ति साथ-साथ चमकती है।',
    portals: 'कीर्तन के और संग्रह', opensPlayer: 'आधिकारिक प्लेयर खोलता है', bySource: 'स्रोत के अनुसार', allSources: 'सभी स्रोत', allRecordings: 'कीर्तन और शबद' },
};
// The Punjabi and Hindi words are ours and still need a check by a native speaker (docs/KIRTAN-LIBRARY.md).

const KIRTAN_HEADING = 'Kirtan and Shabads';
const MAX_PAGE = 100;
const UNKNOWN = 'unknown';

// trackId -> { shabadId, ang } from the Kirtan Pothi: tracks attached (never mere suggestions) to a Sri Guru Granth Sahib
// Shabad (source G) with an Ang. A track attached to several Shabads takes the first by Ang.
function shabadOfTracks(pothiLinks) {
  const out = new Map();
  const sh = pothiLinks && pothiLinks.shabads && typeof pothiLinks.shabads === 'object' ? pothiLinks.shabads : {};
  const list = Object.entries(sh).filter(([, e]) => e && e.source === 'G' && Number.isInteger(e.ang) && Array.isArray(e.tracks) && e.tracks.length)
    .sort((a, b) => a[1].ang - b[1].ang || Number(a[0]) - Number(b[0]));
  for (const [id, e] of list) for (const t of e.tracks) if (!out.has(t)) out.set(t, { shabadId: Number(id), ang: e.ang, first: s(e.first) });
  return out;
}

// One Ang ("847") or a range ("847-848"): the first Ang, or null.
const firstAng = (v) => { const m = /^(\d{1,4})(?:\s*[-–]\s*\d{1,4})?$/.exec(s(v)); return m ? Number(m[1]) : null; };

// The entries: list rows first (the owner's order), then Library kirtan tracks. Every entry:
//   { id, from: 'list'|'library', title, gurmukhi, ragi, ragiGurmukhi, raga (id or ''), ang, shabadId, via, kind,
//     source, credit, url (the official link: the source's page), audio (a direct link the phone may stream, or ''),
//     opens, trackId }
// via: how the raga is known: 'owner' (set in the list), 'ang' (the Pothi Shabad's Ang or the row's Ang), 'title'
// (the recording's own title), '' (not known).
function buildEntries({ rows = [], tracks = [], pothiLinks = null } = {}) {
  const out = [];
  for (const r of Array.isArray(rows) ? rows : []) {
    // A row with no link stays in (the dashboard counts it under "no link"); the app never gets it (publicEntries).
    if (!r || typeof r !== 'object' || isLiveFeed(r) || !s(r.title)) continue;
    const owner = ragaByName(r.raga);
    const ang = firstAng(r.ang);
    const byAng = !owner && ang ? ragaOfAng(ang) : null;
    const raga = owner || byAng;
    const how = playOfRow(r);
    out.push({
      id: `list:${s(r.id)}`, from: 'list', title: s(r.title), gurmukhi: s(r.title_gurmukhi), ragi: s(r.artist), ragiGurmukhi: '',
      raga: raga ? raga.id : '', ang, shabadId: /^\d{1,6}$/.test(s(r.shabad_id)) ? Number(r.shabad_id) : null,
      via: owner ? 'owner' : byAng ? 'ang' : '', kind: s(r.kind), source: s(r.source) || hostOf(r.url), credit: s(r.credit) || s(r.license),
      url: isHttps(r.url) ? s(r.url) : '', audio: how.audio, play: how.play, opens: how.play === 'bar' ? 'in-app player' : 'official page', trackId: '', row: r,
    });
  }
  const shabads = shabadOfTracks(pothiLinks);
  for (const t of Array.isArray(tracks) ? tracks : []) {
    if (!t || t.heading !== KIRTAN_HEADING || !s(t.url)) continue;
    const sh = shabads.get(t.id);
    const byAng = sh ? ragaOfAng(sh.ang) : null;
    // The title first; the album only when the title names no raag at all (an album "Raag Darbar" names none).
    const byTitle = byAng ? null : ragaFromTitle(t.title) || (/raa?g/i.test(s(t.title)) ? null : ragaFromTitle(t.album));
    const raga = byAng || byTitle;
    out.push({
      id: `library:${t.id}`, from: 'library', title: s(t.title), gurmukhi: '', ragi: s(t.artist), ragiGurmukhi: s(t.artistGurmukhi),
      raga: raga ? raga.id : '', ang: sh ? sh.ang : null, shabadId: sh ? sh.shabadId : null, shabadFirst: sh ? sh.first : '',
      via: byAng ? 'ang' : byTitle ? 'title' : '', kind: 'Recording', source: /^https:\/\/www\.sikhnet\.com\//i.test(s(t.url)) ? 'SikhNet' : 'SikhLive.com', credit: s(t.credit) || 'Source: SikhLive.com',
      url: isHttps(t.page) ? s(t.page) : isHttps(t.url) ? s(t.url) : '', audio: isHttps(t.url) ? s(t.url) : '', play: isHttps(t.url) ? 'bar' : isHttps(t.page) ? 'official' : 'none',
      opens: isHttps(t.url) ? 'in-app player' : 'official page', trackId: t.id, album: s(t.album), row: t,
    });
  }
  return out;
}
const isHttps = (u) => /^https:\/\/\S+$/i.test(s(u));
// A direct audio file (same rule as isDirectAudio in backend/adminplay.js and src/vyakhya/logic.ts).
const isDirectAudio = (u) => /^https:\/\/[^\s]+\.(mp3|m4a|aac|ogg|opus|wav)(\?[^\s]*)?$/i.test(s(u));
// How a Kirtan library list row plays, never claiming in-app play that is not true:
//   'bar'      the official stream address (`stream`, https) or a direct https audio file the row is set to play
//              in-app (a licensed stream): it plays in our own player bar, streamed straight from the source;
//   'official' a page or official player only (the starter portals and playlists): the button says Opens official player;
//   'none'     no usable https link.
function playOfRow(r) {
  if (isHttps(r.stream)) return { play: 'bar', audio: s(r.stream) };
  if (s(r.opens) !== 'official page' && isDirectAudio(r.url)) return { play: 'bar', audio: s(r.url) };
  return isHttps(r.url) ? { play: 'official', audio: '' } : { play: 'none', audio: '' };
}
const PLAY_KINDS = ['bar', 'official', 'none'];
const hostOf = (u) => s(u).replace(/^https?:\/\//i, '').replace(/^www\./, '').split('/')[0];

const hay = (e) => {
  const r = e.raga ? RAGA_BY_ID.get(e.raga) : null;
  return `${e.title} ${e.gurmukhi} ${e.ragi} ${e.ragiGurmukhi} ${e.album || ''} ${e.source} ${e.shabadFirst || ''} ${e.ang ? `ang ${e.ang}` : ''} ${r ? `${r.en} ${r.pa} ${r.hi} ${r.aliases.join(' ')}` : ''}`.toLowerCase();
};

// Karaoke: a Library track, or one of our own copies, whose kirtan line timings are graded A or B (and deployable) shows
// its lines lit in time in the app's existing player (src/library/KirtanLines.tsx). grades: Map of id -> 'A' | 'B' (the
// track's id, or the copy's own), built from the timing files in DATA_DIR/wordsync (only servable ones). Anything else is
// ignored: list rows never get the badge, and grade C is never shown. Returns new entries; the cached ones are not changed.
// tunes (Sing Kirtan, feat_sing_guide): a Set of track ids whose tune guide the app may load (the same rules as GET
// /api/library/track/:id/pitch). A karaoke entry in it gets tune: true, so the list can say which ones have a guide.
const KARAOKE_GRADES = ['A', 'B'];
// backings (feat_sing_backing): the track ids with a music-only track; a karaoke entry in it gets backing: true.
function markKaraoke(entries, grades, tunes, backings) {
  const g = grades instanceof Map ? grades : new Map();
  const t = tunes instanceof Set ? tunes : new Set();
  const b = backings instanceof Set ? backings : new Set();
  return (entries || []).map((e) => {
    const k = e.from === 'library' && e.trackId ? g.get(e.trackId) : e.from === 'local' && e.local ? g.get(e.local) : '';
    if (!KARAOKE_GRADES.includes(k)) return e.karaoke || e.tune || e.backing ? { ...e, karaoke: '', tune: false, backing: false } : e;
    return { ...e, karaoke: k, tune: !!e.trackId && t.has(e.trackId), backing: !!e.trackId && b.has(e.trackId) };
  });
}

// Counts per raga (SGGS order, every raga listed even at 0, then "not known yet") and per ragi (most recordings first).
function counts(entries) {
  const byRaga = new Map(RAGAS.map((r) => [r.id, 0])); let unknown = 0;
  const byRagi = new Map(), bySource = new Map();
  const play = { bar: 0, official: 0, none: 0 };
  for (const e of entries) {
    play[PLAY_KINDS.includes(e.play) ? e.play : 'none']++;
    if (e.source) bySource.set(e.source, (bySource.get(e.source) || 0) + 1);
    if (e.raga) byRaga.set(e.raga, byRaga.get(e.raga) + 1); else unknown++;
    const k = e.ragi || '';
    const c = byRagi.get(k) || { name: k, gurmukhi: '', count: 0, ragas: new Set() };
    c.count++; if (!c.gurmukhi && e.ragiGurmukhi) c.gurmukhi = e.ragiGurmukhi; if (e.raga) c.ragas.add(e.raga);
    byRagi.set(k, c);
  }
  return {
    ragas: RAGAS.map((r) => ({ id: r.id, n: r.n, en: r.en, pa: r.pa, hi: r.hi, start: r.start, end: r.end, count: byRaga.get(r.id) })),
    unknownRaga: unknown,
    karaoke: entries.filter((e) => e.karaoke).length,
    tune: entries.filter((e) => e.karaoke && e.tune).length,
    backing: entries.filter((e) => e.karaoke && e.backing).length,
    // How the entries play: in our own player bar, by opening the official player, or not at all (no link).
    play,
    sources: [...bySource.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    ragis: [...byRagi.values()].map((c) => ({ name: c.name, gurmukhi: c.gurmukhi, count: c.count, ragas: c.ragas.size }))
      .sort((a, b) => (!a.name) - (!b.name) || b.count - a.count || a.name.localeCompare(b.name)),
  };
}

// scoped (always, from the public route): q also matches across scripts (Gurmukhi, roman and Hindi spellings meet, so a roman
// query finds a Gurmukhi first line and the other way round); see searchkey.js.
// Filters: raga (an id, "unknown" for not known yet, or '' for all), ragi (exact name; '' all), q (every word must
// appear), from ('list' | 'library' | ''), karaoke (true: only entries with karaoke, see markKaraoke). Sorted by raga
// in SGGS order, then Ang, then ragi, then title; list rows keep the owner's order inside each raga. The dashboard can
// also ask for one grade ('A' | 'B') and another order (SORTS); a blank value goes last.
const SORTS = {
  title: (a, b) => a.title.localeCompare(b.title),
  ragi: (a, b) => (!a.ragi) - (!b.ragi) || a.ragi.localeCompare(b.ragi) || a.title.localeCompare(b.title),
  ang: (a, b) => (a.ang || 1e9) - (b.ang || 1e9) || a.title.localeCompare(b.title),
  grade: (a, b) => (a.karaoke || 'Z').localeCompare(b.karaoke || 'Z') || a.title.localeCompare(b.title),
};
function query(entries, { raga = '', ragi = '', q = '', from = '', source = '', play = '', karaoke = false, tune = false, grade = '', sort = '', offset = 0, limit = 50, scoped = false, maxLimit = MAX_PAGE } = {}) {
  const words = loose(q).split(/\s+/).filter(Boolean);
  const ragiSet = new Set(ragi.includes('|') ? ragi.split('|') : []); // one person under several spellings (feat_clean_names): names joined by |
  const order = (e) => (e.raga ? RAGA_BY_ID.get(e.raga).n : 99);
  let hits = entries.filter((e) => (!raga || (raga === UNKNOWN ? !e.raga : e.raga === raga)) && (!ragi || e.ragi === ragi || ragiSet.has(e.ragi)) && (!from || e.from === from)
    && (!source || e.source === source) && (!play || e.play === play) && (!karaoke || !!e.karaoke) && (!tune || (!!e.karaoke && !!e.tune)) && (!grade || e.karaoke === grade));
  let near = false; // only spelled like what was typed: the Search screen leaves them out when another section has the words themselves
  if (words.length && scoped) ({ rows: hits, near } = findRows(hits, q, hay));
  else if (words.length) hits = hits.filter((e) => { const h = hay(e); return words.every((w) => h.includes(w)); });
  const isList = (e) => (e.from === 'list' ? 0 : 1);
  hits = hits.map((e, i) => ({ e, i })).sort((a, b) => order(a.e) - order(b.e) || isList(a.e) - isList(b.e)
    || (isList(a.e) === 0 ? a.i - b.i : 0)
    || (a.e.ang || 1e9) - (b.e.ang || 1e9) || (!a.e.ragi) - (!b.e.ragi) || a.e.ragi.localeCompare(b.e.ragi) || a.e.title.localeCompare(b.e.title) || a.i - b.i).map((x) => x.e);
  if (SORTS[sort]) hits.sort(SORTS[sort]);
  // A search with no order chosen: the recordings whose title (or the first line of their Shabad) is what was typed come
  // first, best first; the others keep the raga order (critique H14).
  else if (words.length && scoped) {
    const key = keyOf(q);
    const score = new Map(hits.map((e) => [e, Math.max(...[e.title, e.gurmukhi, e.shabadFirst].map((x) => soundScore(key, x)))]));
    const best = (e) => { const v = score.get(e); return v >= 0.6 ? v : 0; };
    hits = hits.map((e, i) => ({ e, i })).sort((a, b) => best(b.e) - best(a.e) || a.i - b.i).map((x) => x.e);
  }
  const lim = Math.max(1, Math.min(maxLimit, Number(limit) | 0 || 50));
  const off = Math.max(0, Number(offset) | 0);
  return { total: hits.length, sing: hits.filter((e) => e.karaoke).length, offset: off, limit: lim, items: hits.slice(off, off + lim), ...(near ? { near } : {}) };
}

// What the app gets for one entry (no dashboard fields).
const publicEntry = (e) => {
  const out = { id: e.id, from: e.from, title: e.title, ragi: e.ragi, raga: e.raga, via: e.via, source: e.source, credit: e.credit, url: e.url, opens: e.opens, play: e.play };
  if (e.gurmukhi) out.gurmukhi = e.gurmukhi;
  if (e.ragiGurmukhi) out.ragiGurmukhi = e.ragiGurmukhi;
  if (e.ang) out.ang = e.ang;
  if (e.shabadId) out.shabadId = e.shabadId;
  if (e.audio) out.audio = e.audio;
  if (e.trackId) out.trackId = e.trackId;
  if (e.album) out.album = e.album;
  if (e.karaoke) out.karaoke = e.karaoke;
  if (e.karaoke && e.tune) out.tune = true;
  if (e.karaoke && e.backing) out.backing = true;
  return out;
};

// The query string of GET /api/kirtan-library and /api/admin/kirtan-library: { opts } or { error, field }.
function parseQuery(params, { max = MAX_PAGE } = {}) {
  const get = (k) => s(params && typeof params.get === 'function' ? params.get(k) : params && params[k]);
  const raga = get('raga');
  if (raga && raga !== UNKNOWN && !RAGA_BY_ID.has(raga)) return { error: `Unknown raga "${raga}". Use one of: ${RAGAS.map((r) => r.id).join(', ')}, or ${UNKNOWN}`, field: 'raga' };
  const from = get('from');
  if (from && !['list', 'library', 'local'].includes(from)) return { error: 'from must be list, library or local (our own copies)', field: 'from' };
  const karaoke = get('karaoke');
  if (karaoke && !['0', '1'].includes(karaoke)) return { error: 'karaoke must be 1 (only tracks with karaoke) or 0', field: 'karaoke' };
  const tune = get('tune');
  if (tune && !['0', '1'].includes(tune)) return { error: 'tune must be 1 (only tracks with a tune guide) or 0', field: 'tune' };
  const play = get('play');
  if (play && !PLAY_KINDS.includes(play)) return { error: `play must be one of: ${PLAY_KINDS.join(', ')}`, field: 'play' };
  const grade = get('grade');
  if (grade && !KARAOKE_GRADES.includes(grade)) return { error: 'grade must be A or B', field: 'grade' };
  const sort = get('sort');
  if (sort && !Object.prototype.hasOwnProperty.call(SORTS, sort)) return { error: `sort must be one of: ${Object.keys(SORTS).join(', ')}`, field: 'sort' };
  const num = (k, d) => { const v = get(k); return v === '' ? d : /^\d{1,6}$/.test(v) ? Number(v) : NaN; };
  const offset = num('offset', 0), limit = num('limit', 50);
  if (Number.isNaN(offset)) return { error: 'offset must be a whole number', field: 'offset' };
  if (Number.isNaN(limit) || limit < 1) return { error: 'limit must be a whole number from 1', field: 'limit' };
  return { opts: { raga, ragi: get('ragi').slice(0, 1000), q: get('q').slice(0, 200), from, source: get('source').slice(0, 200), play, karaoke: karaoke === '1', ...(tune === '1' && { tune: true }), ...(get('web') === '1' && { web: true }), ...(grade && { grade }), ...(sort && { sort }), offset, limit: Math.min(limit, max) } };
}

// Whether the website can play or show a link inside the app (the same rule as deadOnWeb in src/links/plan.ts): an
// audio or video file, an official player or map, a SikhNet Play or SikhLive.com page (the Recordings screen), or
// SikhNet Play's home or radio page (the app's own screens). Another site's own page cannot be shown on the website.
function webShows(url) {
  const r = Media.resolveMedia(url);
  if (r.kind === 'native-audio' || r.kind === 'native-video' || r.kind === 'official-embed') return true;
  if (Media.mapFor(url) || pageAudio.readable(url)) return true;
  try {
    const u = new URL(url);
    return u.hostname.toLowerCase() === 'play.sikhnet.com' && !u.username && !u.password && ['', '/radio', '/browse/artist-directory'].includes(u.pathname.replace(/\/+$/, ''));
  } catch { return false; }
}

// What the app may list: entries with an https link (a row with no link is for the dashboard only). web: the website
// asks (web=1) and gets no entry whose tap would open a page it cannot show (owner, 20 Dec 2026); counts follow.
const publicEntries = (entries, web = false) => (entries || []).filter((e) => e.play !== 'none' && e.url && (!web || e.play === 'bar' || webShows(e.url)));
// The Kirtan library list rows (official portals, playlists and ragi pages), in the owner's order: the app's Portals
// section at the top. Sent with the first page only.
const MAX_PORTALS = 50;
const portals = (entries) => (entries || []).filter((e) => e.from === 'list').slice(0, MAX_PORTALS);

// sing: how many of the rows asked for can be sung along with (karaoke is the count of the whole library).
// The public answer: counts for the filters, the Portals (first page only), then one page of entries.
function view(entries, opts) {
  const shown = publicEntries(entries, !!(opts && opts.web));
  const page = query(shown, opts);
  return { ...counts(shown), total: page.total, sing: page.sing, offset: page.offset, limit: page.limit, ...(page.offset ? {} : { portals: portals(shown).map(publicEntry) }), items: page.items.map(publicEntry) };
}

module.exports = { webShows, RAGAS, FORMS, LABELS, LIVE_KINDS, LIVE_NOTE, KIRTAN_HEADING, MAX_PAGE, UNKNOWN, ragaOfAng, ragaByName, ragaFromTitle, isLiveFeed,
  shabadOfTracks, buildEntries, markKaraoke, KARAOKE_GRADES, counts, query, publicEntry, publicEntries, portals, parseQuery, view, playOfRow, isDirectAudio, PLAY_KINDS };
