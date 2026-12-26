// Sikh-only News (feat_sikh_news, off by default): the pure pieces. backend/news.js uses them to keep general news out.
//
// What passes: a headline or snippet that names something Sikh (Sikh, Sikhi, Gurdwara, SGPC, Akal Takht, Gurbani, Khalsa,
// kirtan, Gurpurab ... in English, Punjabi or Hindi), or one that matches the owner's allow list; or any item from a source
// that is Sikh by nature (`trusted`) unless the owner's deny list matches. "Punjab" or a Punjab city on its own never
// passes: Punjab news appears only when it also has a Sikh word. The deny list always wins.
//
// NATIVE CHECK NEEDED: every Punjabi and Hindi word below (and the category labels in CATEGORIES) were written
// without a native reader. Do not treat them as final until a Punjabi and a Hindi reader has checked them.
'use strict';

const SIKH_WORDS = [
  // English
  'sikh', 'sikhi', 'sikhism', 'gurdwara', 'gurudwara', 'gurdwaras', 'sgpc', 'shiromani gurdwara', 'akal takht', 'takht sri', 'gurbani', 'gurbaani',
  'khalsa', 'guru nanak', 'guru gobind', 'guru granth', 'guru arjan', 'guru tegh', 'guru angad', 'guru amar', 'guru ram das', 'guru hargobind', 'guru har rai', 'guru har krishan',
  'darbar sahib', 'harmandir', 'golden temple', 'gurpurab', 'gurpurb', 'prakash purab', 'sangrand', 'jathedar', 'nagar kirtan', 'ardas',
  'amritdhari', 'amrit sanchar', 'panthic', 'dastar', 'kirpan', 'bandi chhor', 'hola mohalla', 'nishan sahib',
  'singh sabha', 'kartarpur sahib', 'kartarpur corridor', 'sri hazur sahib', 'takht damdama',
  'sahibzade', 'sahibzada', 'banda singh', 'maharaja ranjit singh', 'sikh empire', 'akali', 'nihang', 'bandi singh', 'saka nankana', 'operation blue star', '1984 sikh', 'anand karaj', 'gutka sahib',
  // Punjabi (Gurmukhi)
  'ਸਿੱਖ', 'ਸਿੱਖੀ', 'ਸਿਖ', 'ਗੁਰਦੁਆਰ', 'ਗੁਰਦੁਆਰਾ', 'ਸ਼੍ਰੋਮਣੀ ਕਮੇਟੀ', 'ਸ਼੍ਰੋਮਣੀ ਗੁਰਦੁਆਰਾ', 'ਐੱਸ.ਜੀ.ਪੀ.ਸੀ', 'ਐਸਜੀਪੀਸੀ', 'ਅਕਾਲ ਤਖ਼ਤ', 'ਅਕਾਲ ਤਖ਼ਤ', 'ਅਕਾਲ ਤਖਤ', 'ਗੁਰਬਾਣੀ',
  'ਖ਼ਾਲਸ', 'ਖਾਲਸ', 'ਗੁਰੂ ਨਾਨਕ', 'ਗੁਰੂ ਗੋਬਿੰਦ', 'ਗੁਰੂ ਗ੍ਰੰਥ', 'ਗੁਰੂ ਅਰਜਨ', 'ਗੁਰੂ ਤੇਗ', 'ਦਰਬਾਰ ਸਾਹਿਬ', 'ਹਰਿਮੰਦਰ', 'ਗੁਰਪੁਰਬ', 'ਗੁਰਪੁਰਬ', 'ਪ੍ਰਕਾਸ਼ ਪੁਰਬ', 'ਪ੍ਰਕਾਸ਼ ਦਿਹਾੜ',
  'ਸੰਗਰਾਂਦ', 'ਜਥੇਦਾਰ', 'ਨਗਰ ਕੀਰਤਨ', 'ਅਰਦਾਸ', 'ਅੰਮ੍ਰਿਤਧਾਰੀ', 'ਪੰਥਕ', 'ਦਸਤਾਰ', 'ਕਿਰਪਾਨ', 'ਬੰਦੀ ਛੋੜ', 'ਹੋਲਾ ਮਹੱਲਾ', 'ਨਿਸ਼ਾਨ ਸਾਹਿਬ',
  'ਕਰਤਾਰਪੁਰ ਸਾਹਿਬ', 'ਕਰਤਾਰਪੁਰ ਲਾਂਘ', 'ਹਜ਼ੂਰ ਸਾਹਿਬ', 'ਸਾਹਿਬਜ਼ਾਦ', 'ਬੰਦਾ ਸਿੰਘ', 'ਮਹਾਰਾਜਾ ਰਣਜੀਤ ਸਿੰਘ', 'ਨਿਹੰਗ', 'ਬੰਦੀ ਸਿੰਘ', 'ਆਨੰਦ ਕਾਰਜ', 'ਗੁਟਕਾ ਸਾਹਿਬ',
  // Hindi (Devanagari)
  'सिख', 'सिक्ख', 'गुरुद्वार', 'गुरद्वार', 'एसजीपीसी', 'शिरोमणि गुरुद्वारा', 'अकाल तख्त', 'अकाल तख़्त', 'गुरबाणी', 'गुरबानी', 'खालसा',
  'गुरु नानक', 'गुरु गोबिंद', 'गुरु ग्रंथ', 'गुरु अर्जन', 'गुरु तेग', 'दरबार साहिब', 'हरमंदिर', 'स्वर्ण मंदिर', 'गुरपर्व', 'प्रकाश पर्व',
  'जत्थेदार', 'नगर कीर्तन', 'अरदास', 'अमृतधारी', 'पंथिक', 'दस्तार', 'कृपाण', 'बंदी छोड़', 'होला मोहल्ला', 'निशान साहिब',
  'करतारपुर साहिब', 'करतारपुर कॉरिडोर', 'करतारपुर गलियार', 'हजूर साहिब', 'साहिबजादे', 'बंदा सिंह', 'महाराजा रणजीत सिंह', 'निहंग', 'आनंद कारज',
];
// Words other faiths and everyday news use too: kirtan and langar (Hindu bhajan-kirtan and bhandara), a turban, Baisakhi
// (the harvest festival all over the north), shaheedi (any martyr, a soldier too) and panth (Kabir panth, Nath panth).
// One of these counts only in a Punjabi (Gurmukhi) headline or beside a Punjab place, and never beside another faith's
// words. "Gutka" alone is chewing tobacco in Indian news, so only "Gutka Sahib" counts (above); "Sankranti" (Makar
// Sankranti, a Hindu festival) is not a Sikh word at all.
const SHARED_WORDS = [
  'kirtan', 'langar', 'turban', 'vaisakhi', 'baisakhi', 'shaheedi',
  'ਕੀਰਤਨ', 'ਲੰਗਰ', 'ਵਿਸਾਖੀ', 'ਸ਼ਹੀਦੀ', 'ਪੰਥ',
  'कीर्तन', 'लंगर', 'बैसाखी', 'शहीदी', 'पंथ',
];
// Sikh places that are also a town, a district or an election seat: "Fatehgarh Sahib police", "BJP wins Patna Sahib",
// a Kartarpur (Jalandhar) road accident. One of these counts only beside a word of pilgrimage or of the sangat (corridor,
// pilgrims, jatha, darshan, sangat, jor mel, samagam, kirtan, langar) and never beside another faith's words. A Sikh word
// above (Gurdwara, Takht Sri Patna Sahib, Kartarpur Sahib, Shaheedi in Gurmukhi) still passes on its own.
const PLACE_WORDS = [
  'nankana', 'kartarpur', 'anandpur sahib', 'fatehgarh sahib', 'chamkaur', 'patna sahib',
  'ਨਨਕਾਣਾ', 'ਕਰਤਾਰਪੁਰ', 'ਸ੍ਰੀ ਆਨੰਦਪੁਰ', 'ਆਨੰਦਪੁਰ ਸਾਹਿਬ', 'ਫਤਿਹਗੜ੍ਹ ਸਾਹਿਬ', 'ਫ਼ਤਿਹਗੜ੍ਹ ਸਾਹਿਬ', 'ਚਮਕੌਰ', 'ਪਟਨਾ ਸਾਹਿਬ',
  'ननकाना', 'करतारपुर', 'आनंदपुर साहिब', 'फतेहगढ़ साहिब', 'चमकौर', 'पटना साहिब',
];
const PILGRIM_WORDS = [
  'corridor', 'pilgrim', 'pilgrimage', 'yatri', 'jatha', 'darshan', 'sangat', 'devotee', 'jor mel', 'samagam', 'kirtan', 'langar',
  'ਲਾਂਘ', 'ਸ਼ਰਧਾਲੂ', 'ਜਥ', 'ਦਰਸ਼ਨ', 'ਸੰਗਤ', 'ਜੋੜ ਮੇਲ', 'ਸਮਾਗਮ', 'ਕੀਰਤਨ', 'ਲੰਗਰ',
  'कॉरिडोर', 'गलियार', 'श्रद्धालु', 'जत्थ', 'दर्शन', 'संगत', 'जोड़ मेल', 'समागम', 'कीर्तन', 'लंगर',
];
// Another faith's words: beside them a shared word says nothing about Sikhs. A Sikh word above still passes.
const OTHER_FAITH = /(?<![\p{L}\p{M}])(?:hindu|mandir|bhajan|bhandara|jagran|jagrata|iskcon|hare krishna|janmashtami|navratri|ram navami|shiv|shiva|krishna|balaji|church|mosque|मंदिर|भजन|भंडार|जागरण|जगराता|जन्माष्टमी|नवरात्र|इस्कॉन|ਮੰਦਰ|ਮੰਦਿਰ|ਭਜਨ|ਭੰਡਾਰ|ਜਾਗਰਣ|ਜਗਰਾਤਾ|ਜਨਮ ਅਸ਼ਟਮੀ|ਨਰਾਤ)/iu;
// A word counts only as a whole word, so it is not found inside another word: "dastar" in "dastardly", the Hindi "पंथ" in
// "वामपंथी" (leftist). Latin words may end in s ("Sikhs"); Punjabi and Hindi stems may take their own endings. A few
// words mean something else with other endings, so they accept only the endings of the Sikh meaning: ਸਿੱਖ is Sikh but
// ਸਿੱਖਿਆ is education and ਸਿੱਖਣ is learning; सिख is Sikh but सिखाना is to teach.
const norm = (s) => String(s || '').toLowerCase().normalize('NFC');
const STRICT_END = { 'ਸਿੱਖ': 'ਾਂ|ਾ', 'ਸਿਖ': 'ਾਂ|ਾ', 'ਸਿੱਖੀ': 'ਆਂ', 'सिख': 'ों|ो', 'सिक्ख': 'ों|ो' };
const esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const LETTER = '\\p{L}\\p{M}';
function wordRe(w) {
  const t = norm(w);
  if (/[a-z0-9]/.test(t)) return `(?<![${LETTER}])${esc(t)}(?:s|es)?(?![${LETTER}])`;
  return `(?<![${LETTER}])${esc(t)}${STRICT_END[t] ? `(?:${STRICT_END[t]})?(?![${LETTER}])` : ''}`;
}
const SIKH_RE = new RegExp(SIKH_WORDS.map(wordRe).join('|'), 'iu');
const SHARED_RE = new RegExp(SHARED_WORDS.map(wordRe).join('|'), 'iu');
const PLACE_RE = new RegExp(PLACE_WORDS.map(wordRe).join('|'), 'iu');
const PILGRIM_RE = new RegExp(PILGRIM_WORDS.map(wordRe).join('|'), 'iu');

// Punjab words are only used to say a Punjab story is about a place; they never let an item in on their own.
const PUNJAB = /punjab|amritsar|ludhiana|jalandhar|patiala|bathinda|ਪੰਜਾਬ|ਅੰਮ੍ਰਿਤਸਰ|पंजाब|अमृतसर/i;
const GURMUKHI = /[਀-੿]/;
// A shared word counts in Gurmukhi or beside Punjab, and not beside another faith's words.
const sharedCounts = (t) => SHARED_RE.test(t) && (GURMUKHI.test(t) || PUNJAB.test(t)) && !OTHER_FAITH.test(t);
// A Sikh place that is also a town or a seat counts beside a pilgrimage or sangat word only.
const placeCounts = (t) => PLACE_RE.test(t) && PILGRIM_RE.test(t) && !OTHER_FAITH.test(t);
const SIKH = { test: (text) => { const t = norm(text); return SIKH_RE.test(t) || sharedCounts(t) || placeCounts(t); } };

// The five categories, in the order shown. Labels are English here; Punjabi and Hindi labels are in the app (flagged there).
const CATEGORIES = [
  { id: 'sikh-news', label: 'Sikh news' },
  { id: 'history', label: 'Sikh history' },
  { id: 'gurdwara', label: 'Gurdwara and SGPC' },
  { id: 'diaspora', label: 'Diaspora' },
  { id: 'events', label: 'Events' },
];
const CAT_WORDS = {
  events: /nagar kirtan|samagam|gurpurab|gurpurb|prakash purab|vaisakhi|baisakhi|hola mohalla|bandi chhor|sangrand|kirtan darbar|kirtan samellan|\bmela\b|\bevent\b|conference|festival|ਨਗਰ ਕੀਰਤਨ|ਸਮਾਗਮ|ਗੁਰਪੁਰਬ|ਪ੍ਰਕਾਸ਼ ਪੁਰਬ|ਵਿਸਾਖੀ|ਹੋਲਾ ਮਹੱਲਾ|ਬੰਦੀ ਛੋੜ|ਸੰਗਰਾਂਦ|ਮੇਲਾ|नगर कीर्तन|समागम|गुरपर्व|प्रकाश पर्व|बैसाखी|होला मोहल्ला|बंदी छोड़|मेला/i,
  gurdwara: /sgpc|shiromani gurdwara|akal takht|jathedar|gurdwara|gurudwara|darbar sahib|harmandir|golden temple|ਸ਼੍ਰੋਮਣੀ ਕਮੇਟੀ|ਸ਼੍ਰੋਮਣੀ ਗੁਰਦੁਆਰਾ|ਅਕਾਲ ਤਖ|ਜਥੇਦਾਰ|ਗੁਰਦੁਆਰ|ਦਰਬਾਰ ਸਾਹਿਬ|ਹਰਿਮੰਦਰ|एसजीपीसी|शिरोमणि गुरुद्वारा|अकाल तख|जत्थेदार|गुरुद्वारा|दरबार साहिब|हरमंदिर|स्वर्ण मंदिर/i,
  history: /history|historic|heritage|sakhi|shaheed|martyr|1699|1984|partition|sahibzade|sahibzada|banda singh|ranjit singh|sikh empire|anniversary of|ਇਤਿਹਾਸ|ਸ਼ਹੀਦੀ|ਸ਼ਹੀਦ|ਸਾਖੀ|ਸਾਹਿਬਜ਼ਾਦ|ਵਿਰਾਸਤ|इतिहास|शहीदी|शहीद|साखी|साहिबजादे|विरासत/i,
  diaspora: /canada|canadian|united kingdom|\buk\b|britain|england|\busa\b|\bu\.s\.|america|australia|new zealand|italy|germany|diaspora|abroad|overseas|malaysia|singapore|ਕੈਨੇਡਾ|ਅਮਰੀਕਾ|ਇੰਗਲੈਂਡ|ਬਰਤਾਨੀਆ|ਆਸਟ੍ਰੇਲੀਆ|ਨਿਊਜ਼ੀਲੈਂਡ|ਇਟਲੀ|ਜਰਮਨੀ|ਵਿਦੇਸ਼|कनाडा|अमेरिका|इंग्लैंड|ब्रिटेन|ऑस्ट्रेलिया|न्यूज़ीलैंड|इटली|जर्मनी|विदेश/i,
};
// First match wins, so a Gurpurab nagar kirtan in Canada is an Event.
const CAT_ORDER = ['events', 'gurdwara', 'history', 'diaspora'];
function categoryOf(text) { for (const c of CAT_ORDER) if (CAT_WORDS[c].test(text)) return c; return 'sikh-news'; }
// An owner's own item keeps its old topic: panth -> Gurdwara and SGPC, abroad -> Diaspora, anything else -> Sikh news.
const categoryOfTopic = (topic) => (topic === 'panth' ? 'gurdwara' : topic === 'abroad' ? 'diaspora' : 'sikh-news');

const termIn = (text, term) => norm(text).includes(norm(term));
// An allow word lets a story in, so it must be a whole word ("ram" must not let in "program"); a deny word only hides,
// so it keeps matching inside words (the safe side).
const wordIn = (text, term) => new RegExp(wordRe(term), 'iu').test(norm(text));

// The owner's allow and deny words: plain text, at most 100 each, each 2 to 40 characters, no duplicates.
const MAX_TERMS = 100;
function cleanTerms(v) {
  if (!Array.isArray(v)) return null;
  const out = [];
  for (const x of v) {
    if (typeof x !== 'string') return null;
    const t = norm(x).replace(/[\u0000-\u001F\u007F-\u009F]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!t) continue;
    if (t.length < 2 || t.length > 40) return null;
    if (!out.includes(t)) out.push(t);
  }
  return out.length <= MAX_TERMS ? out : null;
}

// { pass, reason } for one headline. `trusted` is true for a source that is Sikh by nature.
// reason: 'denied' | 'allowed' | 'sikh-word' | 'trusted-source' | 'not-sikh'
function relevance(item, { trusted = false, allow = [], deny = [] } = {}) {
  const text = `${item.title || ''} ${item.snippet || ''}`;
  if (deny.some((d) => termIn(text, d))) return { pass: false, reason: 'denied' };
  if (allow.some((a) => wordIn(text, a))) return { pass: true, reason: 'allowed' };
  if (SIKH.test(text)) return { pass: true, reason: 'sikh-word' };
  if (trusted) return { pass: true, reason: 'trusted-source' };
  return { pass: false, reason: 'not-sikh' };
}

// Words that carry no meaning for telling two headlines apart.
const STOP = new Set(['the', 'a', 'an', 'of', 'in', 'on', 'at', 'to', 'for', 'and', 'by', 'with', 'is', 'are', 'as', 'from', 'after', 'over']);
const tokens = (s) => norm(s).replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').split(' ').filter((w) => w && !STOP.has(w));
// Same story from two papers (or twice from one): the same words in the headline, 80% or more. Keeps the first in the list.
// The owner's own item (`own`) is never dropped: the owner wrote it on purpose, so it stays even beside a paper's newer
// headline of the same story (and a paper's later copy of it is still dropped).
const alike = (a, b) => {
  if (!a.size || !b.size) return false;
  let both = 0; for (const w of a) if (b.has(w)) both++;
  return both / (a.size + b.size - both) >= 0.8;
};
function dedupe(list) {
  const kept = [], sets = [];
  for (const it of list) {
    const set = new Set(tokens(it.title));
    if (!it.own && sets.some((o) => alike(set, o))) continue;
    kept.push(it); sets.push(set);
  }
  return kept;
}
// For the stories in `ids` (a Set): id -> the other stories of the list that tell the same. The owner's own items have none.
function twins(list, ids) {
  const sets = ids.size ? list.map((i) => new Set(tokens(i.title))) : [], out = new Map();
  list.forEach((it, n) => { if (ids.has(it.id) && !it.own) out.set(it.id, list.filter((x, m) => m !== n && alike(sets[n], sets[m]))); });
  return out;
}

module.exports = { SIKH, PUNJAB, CATEGORIES, categoryOf, categoryOfTopic, cleanTerms, relevance, dedupe, twins, MAX_TERMS };
