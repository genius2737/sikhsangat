// Ask Sangat Saathi, the free way (feat_ask_pages): a typed or spoken question in English, Punjabi or Hindi, also in English letters, is matched
// with what the app already holds and has approved: common questions, Gurus, terms, Gurdwaras, Gursikhs, sakhis, journeys, About Sikhism and the
// calendar. The answer is those pages' own words, with their sources and a way to the page. Nothing is written, guessed or sent: this runs on the
// phone. Where nothing fits it says so and offers the nearest pages. No React Native imports, so Node can test it (src/ask/find.test.mjs).
import { hasDevanagari, hasGurmukhiText, keyOf, skeleton } from '../../backend/searchkey.js';
import { aboutParts, paragraphs, sourcesList, toHistoric, toPersonalities, toTerms, type Lang } from '../review/logic.ts';
import { eventDay } from '../search/logic.ts';
import { pairs, partsOf, toTopics } from '../topics/logic.ts';

export type { Lang };
type Three = Record<Lang, string>;
type Row = Record<string, unknown>;
export type Kind = 'topic' | 'question' | 'about' | 'term' | 'guru' | 'gurdwara' | 'person' | 'sakhi' | 'journey' | 'day';
export type Href = { pathname: string; params?: Record<string, string> };
/** One page of the app: what it is called, what it says, and where it opens. `head`: words that name it, in any language. */
export type Page = { id: string; kind: Kind; title: Three; text: Three; head: string[]; href: Href; sources: string[]; day?: string };
export type Found = { page: Page; text: string; lang: Lang; heading?: string };
export type Reply = { answer: Found | null; near: Page[]; words: string };

const str = (v: unknown) => (v == null ? '' : String(v).trim());
const three = (o: Row, k: string): Three => ({ en: str(o[k]), pa: str(o[k + 'Pa']), hi: str(o[k + 'Hi']) });
const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.filter((r) => r && typeof r === 'object') : []) as Row[];
export const inThe = (t: Three, l: Lang) => t[l] || t.en;

// ---------- words ----------
const key = (w: string) => keyOf(w).tokens;
const keysOf = (s: string) => new Set(s.split(/[\s,]+/).filter(Boolean).flatMap(key));
// Words that carry no subject of their own, in the three languages and in English letters.
const STOP = keysOf(`a an the is are was were be been do does did can could should would will shall may must have has had i me my we us our you your he she his her him it its they them their this that these those there here of to in on at by for from with about into as and or if not no so than then
 what which who whom whose when where why how much please tell explain say says said mean means meaning called name names word give gave made make come came go goes get gets know want need use used any some someone somebody anybody people person thing things ji shri sri sahib saheb dev sikh sikhs sikhi sikhism religion history more also only just very really kind exactly actual happen happened happens
 ki kee kya hai hain han si san san tha thi the da di de dian diyan ka ke ko nu nun noon ne vich vichon mein main se ton te par pe ate aur kaun kon kaon kis kisne kihda kihdi kithe kithon kitthe kahan kado kadon kad kab kiven kive kaise kyon kyun kiun kyu kinne kine kitne kitni kihre kehre kihri kehri kaunse kaunsi baare bare dasso daso batao bataiye matlab arth hunda hundi hunde hota hoti hote hoya hoye hoia hua hui hue karde karna karo karda jaanda janda jata jate jaate oh uh eh ih woh yeh vo ye bhi vi hi sikhan sikhon sanu saanu asi hum naam dont doesnt cant wont isnt arent many much kihde kihdian kehde kaunsi let us lets may tell
 ਕੀ ਹੈ ਹਨ ਸੀ ਸਨ ਦਾ ਦੀ ਦੇ ਦੀਆਂ ਨੂੰ ਨੇ ਵਿੱਚ ਵਿਚ ਵਿੱਚੋਂ ਤੋਂ ਤੇ ਉੱਤੇ ਅਤੇ ਜਾਂ ਕੌਣ ਕਿਸ ਕਿਸਨੇ ਕਿੱਥੇ ਕਿਥੇ ਕਿੱਥੋਂ ਕਦੋਂ ਕਿਵੇਂ ਕਿਉਂ ਕਿੰਨੇ ਕਿੰਨੀ ਕਿੰਨੀਆਂ ਕਿਹੜੇ ਕਿਹੜਾ ਕਿਹੜੀ ਕਿਹੜੀਆਂ ਕਿਨ੍ਹਾਂ ਬਾਰੇ ਦੱਸੋ ਮਤਲਬ ਅਰਥ ਹੁੰਦਾ ਹੁੰਦੀ ਹੁੰਦੇ ਹੋਇਆ ਹੋਈ ਹੋਏ ਕਰਦੇ ਕਰਨਾ ਕਰਦਾ ਕਹਿੰਦੇ ਕਹਿੰਦੀ ਕਹਿੰਦਾ ਜਾਂਦਾ ਜਾਂਦੀ ਜਾਂਦੇ ਜਾ ਕੇ ਉਹ ਇਹ ਵੀ ਹੀ ਸਾਨੂੰ ਅਸੀਂ ਮੈਂ ਜੀ ਸ੍ਰੀ ਸਾਹਿਬ ਦੇਵ ਸਿੱਖ ਸਿੱਖਾਂ ਸਿੱਖੀ ਧਰਮ ਇਤਿਹਾਸ ਨਾਮ ਨਾਂ ਲਈ ਨਾਲ ਜੋ ਹੋ ਸੀ ਚਾਹੀਦਾ ਸਕਦਾ
 क्या है हैं था थी थे का की के को ने में से पर और या कौन किस किसने कहाँ कहां कब कैसे क्यों कितने कितनी कौनसे सा सी से कौनसी किनकी बारे बताओ बताइए मतलब अर्थ होता होती होते हुआ हुई हुए करते करना करता कहते कहती कहता जाता जाती जाते जाकर कर वह यह भी ही हमें हम मैं मुझे जी श्री साहिब देव सिख सिखों सिखी धर्म इतिहास नाम लिए साथ जो हो चाहिए सकता`);
// Different words for one thing. The first is the word both sides are read as.
const SAME = new Map<string, string>();
for (const line of `born birth birthday birthplace janam janm janmdin ਜਨਮ ਜਨਮਦਿਨ जन्म जन्मदिन
hair kesh kes keshas uncut cut cutting trim shave ਕੇਸ ਕੇਸਾਂ केश केशों
turban turbans dastar pagri pagg pag ਦਸਤਾਰ ਪੱਗ ਪਗੜੀ दस्तार पगड़ी
panj five 5 paanch punj ਪੰਜ ਪੰਜਾਂ पाँच पांच पंज
three 3 tinn teen ਤਿੰਨ तीन
four 4 char chaar ਚਾਰ चार
ten 10 das dus ਦਸ ਦਸਾਂ दस
kakar k ks kakkar kakaar kakars articles ਕਕਾਰ ਕਕਾਰਾਂ ककार ककारों
langar kitchen ਲੰਗਰ लंगर
gurdwara gurdwaras gurudwara gurudwaras gurduara temple temples ਗੁਰਦੁਆਰਾ ਗੁਰਦੁਆਰੇ ਗੁਰਦੁਆਰਿਆਂ गुरुद्वारा गुरुद्वारे गुरुद्वारों
woman women female girl girls lady ladies aurat aurtan ਔਰਤ ਔਰਤਾਂ ਇਸਤਰੀ स्त्री महिला महिलाएँ औरत
man men male males mard ਮਰਦ ਮਰਦਾਂ पुरुष मर्द
equal equality barabar barabari ਬਰਾਬਰ ਬਰਾਬਰੀ बराबर बराबरी समान
caste castes casteism jaat jaati jati ਜਾਤ ਜਾਤੀ ਜਾਤਾਂ जात जाति
marriage wedding weddings marry married viah vyah shaadi shadi vivah karaj ਵਿਆਹ ਕਾਰਜ विवाह शादी कारज
seva service volunteer volunteering volunteers serve serving ਸੇਵਾ सेवा
god waheguru vaheguru rabb rab ishwar bhagwan parmatma ਵਾਹਿਗੁਰੂ ਰੱਬ ਪਰਮਾਤਮਾ ਪ੍ਰਭੂ परमात्मा ईश्वर भगवान प्रभु वाहेगुरु वाहिगुरु
visit behave behaviour behavior manners etiquette visiting visitor visitors enter entering ਜਾਣਾ जाना
wear wearing worn wears sajaunde pehnde ਪਹਿਨਣਾ ਪਹਿਨਦੇ ਸਜਾਉਂਦੇ पहनना पहनते सजाते
keep celebrate celebrated celebrates celebrating celebration manaya manaunde manate ਮਨਾਇਆ ਮਨਾਉਂਦੇ मनाया मनाते keeping kept keeps rakhna rakhde rakhte ਰੱਖਦੇ ਰੱਖਣਾ रखते रखना
eat eating food meal meals khana ਖਾਣਾ ਭੋਜਨ खाना भोजन
child children baby babies kid kids bacha bache bachhe ਬੱਚਾ ਬੱਚੇ ਬੱਚਿਆਂ बच्चा बच्चे बच्चों
story stories sakhi sakhis saakhi kahani ਸਾਖੀ ਕਹਾਣੀ साखी कहानी
scripture scriptures granth granths granthsahib ਗ੍ਰੰਥ ग्रंथ
turned shahid shaheed shaheedi martyr martyred martyrdom martyrs killed executed die died dies death ਮੌਤ मृत्यु ਸ਼ਹੀਦ ਸ਼ਹੀਦੀ ਸ਼ਹਾਦਤ शहीद शहीदी शहादत
built build building founded started began begin start found establish established banaya ਬਣਾਇਆ ਬਣਵਾਇਆ ਵਸਾਇਆ बनाया बनवाया बसाया
forbidden prohibited never avoid kurahit kurahits kurehit kurahitan ਕੁਰਹਿਤ ਕੁਰਹਿਤਾਂ कुरहित कुरहितें
wounded injured hurt zakhmi ਜ਼ਖ਼ਮੀ ਜ਼ਖ਼ਮੀਆਂ घायल घायलों
king kings raja rajas raje prince princes rulers ਰਾਜੇ ਰਾਜਾ राजा राजे राजाओं
free freed freedom release released rihai ਆਜ਼ਾਦ ਰਿਹਾਅ आज़ाद रिहा
smoke smoking smokes tobacco tambaku cigarette cigarettes ਤੰਬਾਕੂ तंबाकू तम्बाकू
travel travels travelled traveled traveling journey journeys udasi udasis yatra yatras ਉਦਾਸੀ ਉਦਾਸੀਆਂ ਯਾਤਰਾ उदासी उदासियाँ यात्रा यात्राएँ
thug thag thugs deceiver cheat ਠੱਗ ठग
believe believes belief beliefs ਵਿਸ਼ਵਾਸ विश्वास
water jal paani pani ਜਲ ਪਾਣੀ जल पानी
baptism baptised baptized baptise initiation amritdhari sanchar amrit ਅੰਮ੍ਰਿਤ ਸੰਚਾਰ अमृत संचार`.split('\n')) { const w = line.split(' ').flatMap(key); for (const x of w) if (!SAME.has(x)) SAME.set(x, w[0]); }
// Names people use for a thing the app calls something else.
const PHRASES: [RegExp, string][] = [
  [/golden temple|swarn mandir|darbar sahib(?!.*(nanak|tarn))|ਸੁਨਹਿਰੀ ਮੰਦਰ|ਦਰਬਾਰ ਸਾਹਿਬ(?!.*(ਨਾਨਕ|ਤਰਨ))|स्वर्ण मंदिर|दरबार साहिब(?!.*(नानक|तरन))/gi, ' harmandir '],
  [/holy book|sikh bible|holy scripture|guru granth sahib( ji)?/gi, ' guru granth '], [/free (kitchen|food|meal)s?/gi, ' langar '], [/\b(5|five)\s*k'?s?\b/gi, ' panj kakar '],
  [/\b(5|five) (beloved|loved)( ones)?/gi, ' panj pyare '], [/sikh (flag|pennant)/gi, ' nishan sahib '], [/diwali|deepavali|ਦੀਵਾਲੀ|दीवाली|दिवाली/gi, ' bandi chhor '], [/baisakhi/gi, ' vaisakhi '],
  [/har[iy]? ?go[bv]ind(?! singh)|ਹਰਿ? ?ਗੋਬਿੰਦ|हरि? ?गोबिंद/gi, ' hargobind '], [/fifty.?two|ਬਵੰਜਾ|बावन/gi, ' 52 '], [/\bpages?\b/gi, ' ang '],
  [/non.?sikhs?\b|not (a )?sikhs?\b|gair.?sikh|ਜੋ ਸਿੱਖ ਨਹੀਂ|ਗ਼ੈਰ.?ਸਿੱਖ|ਗੈਰ.?ਸਿੱਖ|जो सिख नहीं|ग़ैर.?सिख|गैर.?सिख/gi, ' nonsikh '],
  [/baal (kat|cut|rakh)|vaal (kat|cut|rakh)|ਵਾਲ (ਕੱਟ|ਕਟ|ਰੱਖ)|बाल (काट|कट|रख)/gi, ' hair '],
  [/daily prayers?/gi, ' nitnem '], [/sweet (pudding|offering)|prasad\b|parshad\b/gi, ' karah parshad '], [/passed away|joti jot|jyoti jot|ਜੋਤੀ ਜੋਤਿ?|ज्योति ज्योत|ज्योती जोत/gi, ' jotijot '],
];
// Words that say little by themselves: a page without them can still be the answer.
const LIGHT = new Set(['keep', 'wear', 'visit', 'story', 'believe', 'important', 'allowed', 'free', 'start', 'ceremony', 'rule', 'rules', 'different', 'difference'].flatMap(key).map((k) => SAME.get(k) ?? k));
// A plain English ending off, so "teachings" and "teaching", "wives" and "wife's" meet.
const stem = (w: string) => (/^[a-z]+$/.test(w) && w.length > 4 ? w.replace(/(ing|ings|ed|es|s)$/, (e, _x, i) => (i >= 3 ? '' : e)) : w);
type Word = { w: string; sk: string };
const wordCache = new Map<string, Word[]>();
export function wordsOf(text: string): Word[] {
  let got = wordCache.get(text);
  if (!got) {
    let s = ` ${text.toLowerCase().replace(/[’']s\b/g, '').replace(/[’']/g, '')} `;
    for (const [re, to] of PHRASES) s = s.replace(re, to);
    got = s.split(/[^0-9a-z\u00C0-\u024F\u0900-\u0963\u0966-\u097F\u0A00-\u0A7F]+/).filter(Boolean).flatMap((raw) => {
      const plain = key(raw), same = plain.map((k) => SAME.get(k)).find(Boolean);
      if (same) return [{ w: same, sk: skeleton(same) }];
      if (plain.length && plain.every((k) => STOP.has(k))) return [];
      return key(stem(raw)).map((w) => { const x = SAME.get(w) ?? w; return { w: x, sk: skeleton(x) }; });
    });
    if (wordCache.size > 4000) wordCache.clear();
    wordCache.set(text, got);
  }
  return got;
}
/** How well one word of the question meets a set of words: the same word, or the same sound written another way. */
function meets(q: Word, set: Set<string>, sounds: Set<string>): number {
  if (set.has(q.w)) return 1;
  return q.sk.length >= 3 && sounds.has(q.sk) ? 0.8 : 0;
}

// ---------- the pages ----------
export type Lists = { topics?: unknown; questions?: unknown; about_sikhism?: unknown; sikh_terms?: unknown; gurus?: unknown; guru_facts?: unknown; historic_gurdwaras?: unknown; personalities?: unknown; sakhis?: unknown; journeys?: unknown; events?: unknown };
type Tr = (lang: Lang, en: string, values?: Record<string, string>) => string;
type Prepared = { page: Page; head: Set<string>; headSounds: Set<string>; own: number; also: Set<string>[]; parts: { set: Set<string>; sounds: Set<string> }[]; all: Set<string>; allSounds: Set<string> };
export type Book = { pages: Prepared[]; weight: Map<string, number>; most: number; gurus: Row[]; facts: Map<string, Row>; events: Row[] };
const setOf = (texts: string[]) => { const w = texts.flatMap(wordsOf); return { set: new Set(w.map((x) => x.w)), sounds: new Set(w.map((x) => x.sk).filter((x) => x.length >= 3)) }; };
const LANGS: Lang[] = ['en', 'pa', 'hi'];

/** Every page the question may be about, from lists that are on and approved. `name`: the app's own Punjabi and Hindi names. */
export function pagesOf(lists: Lists, name: Tr = (_l, en) => en): Page[] {
  const named = (en: string, pa = '', hi = ''): Three => ({ en, pa: pa || name('pa', en), hi: hi || name('hi', en) });
  const out: Page[] = [];
  const add = (id: string, kind: Kind, title: Three, text: Three, href: Href, sources: unknown, more: string[] = []) => { if (title.en && text.en) out.push({ id: `${kind}:${id}`, kind, title, text, head: [title.en, title.pa, title.hi, ...more], href, sources: Array.isArray(sources) ? sources : sourcesList(sources) }); };
  for (const t of toTopics(lists.topics)) {
    const text = (l: Lang) => (t.one[l] ? [t.one[l], ...partsOf(t.parts[l]).map((p) => p.text), ...pairs(t.timeline[l]).map(([y, w]) => `${y}: ${w}`)].join('\n\n') : '');
    add(t.id, 'topic', t.name, { en: text('en'), pa: text('pa'), hi: text('hi') }, { pathname: '/topic/[id]', params: { id: t.id } }, t.sources, t.also);
  }
  for (const q of rows(lists.questions)) add(str(q.id), 'question', three(q, 'question'), three(q, 'answer'), { pathname: '/questions' }, q.sources);
  for (const a of aboutParts(lists.about_sikhism)) add(a.id, 'about', a.heading, a.text, { pathname: '/about-sikhism' }, a.sources);
  for (const t of toTerms(lists.sikh_terms)) add(t.id, 'term', { en: t.term, pa: t.gurmukhi, hi: t.hindi }, { en: t.en, pa: t.pa, hi: t.hi }, { pathname: '/terms', params: { q: t.term } }, t.sources);
  for (const g of rows(lists.gurus)) {
    const parts = (['essence', 'summary', 'teachings'] as const).map((k) => three(g, k));
    const all = (l: Lang) => parts.map((p) => inThe(p, l)).filter(Boolean).join('\n\n');
    add(str(g.id), 'guru', named(str(g.name)), { en: all('en'), pa: all('pa'), hi: all('hi') }, { pathname: '/guru/[id]', params: { id: str(g.id) } }, '');
  }
  for (const p of toHistoric(lists.historic_gurdwaras)) add(p.id, 'gurdwara', named(p.name, p.gurmukhi), { en: p.history, pa: p.historyPa, hi: p.historyHi }, { pathname: '/historic-gurdwaras', params: { open: p.id } }, p.sources, [p.place]);
  for (const p of toPersonalities(lists.personalities)) add(p.id, 'person', named(p.name, p.gurmukhi), { en: `${p.summary}\n\n${p.body}`, pa: [p.summaryPa, p.bodyPa].filter(Boolean).join('\n\n'), hi: [p.summaryHi, p.bodyHi].filter(Boolean).join('\n\n') }, { pathname: '/personalities', params: { q: p.name } }, p.sources);
  for (const s of rows(lists.sakhis)) {
    const text = (l: Lang) => { const k = l === 'en' ? '' : l === 'pa' ? 'Pa' : 'Hi'; return ['summary', 'body', 'lesson'].map((f) => str(s[f + k])).filter(Boolean).join('\n\n'); };
    add(str(s.id), 'sakhi', three(s, 'title'), { en: text('en'), pa: text('pa'), hi: text('hi') }, { pathname: '/sakhi/[id]', params: { id: str(s.id) } }, s.sources);
  }
  for (const j of rows(lists.journeys)) add(str(j.id), 'journey', three(j, 'place'), three(j, 'story'), { pathname: '/journeys' }, j.sources, ['journey udasi travels ਉਦਾਸੀ उदासी']);
  return out;
}

export function buildBook(lists: Lists, name?: Tr): Book {
  const pages = pagesOf(lists, name).map((page): Prepared => {
    const head = setOf(page.head), parts = LANGS.flatMap((l) => paragraphs(page.text[l]).map((p) => setOf([p])));
    const own = new Set(wordsOf(page.title.en).map((x) => x.w)).size;
    // Another name of a topic ("Partition of Punjab"): the whole of it in a question names the page as its title does.
    const also = page.kind === 'topic' ? page.head.slice(1).map((h) => setOf([h]).set).filter((x) => x.size) : [];
    return { page, head: head.set, headSounds: head.sounds, own, also, parts, all: new Set([...head.set, ...parts.flatMap((p) => [...p.set])]), allSounds: new Set([...head.sounds, ...parts.flatMap((p) => [...p.sounds])]) };
  });
  const seen = new Map<string, number>();
  for (const p of pages) for (const w of p.all) seen.set(w, (seen.get(w) ?? 0) + 1);
  const n = pages.length || 1, weight = new Map([...seen].map(([w, c]) => [w, Math.log(1 + n / c)]));
  return { pages, weight, most: Math.log(1 + n) * 1.1, gurus: rows(lists.gurus), facts: new Map(rows(lists.guru_facts).map((f) => [str(f.guru), f])), events: rows(lists.events) };
}

// ---------- one question ----------
const ORDINALS = ['first 1st pehle pehla pahile ਪਹਿਲੇ ਪਹਿਲਾ पहले पहला', 'second 2nd dooje duje doosre ਦੂਜੇ ਦੂਸਰੇ दूसरे दूजे', 'third 3rd teeje tisre ਤੀਜੇ ਤੀਸਰੇ तीसरे तीजे', 'fourth 4th chauthe ਚੌਥੇ चौथे', 'fifth 5th panjve panjven paanchve ਪੰਜਵੇਂ पाँचवें पांचवें',
  'sixth 6th chheve chhathe ਛੇਵੇਂ छठे छठवें', 'seventh 7th satve satven saatve ਸੱਤਵੇਂ सातवें', 'eighth 8th athve athven aathve ਅੱਠਵੇਂ आठवें', 'ninth 9th nauve nauven ਨੌਵੇਂ नौवें', 'tenth 10th dasve dasven dasam ਦਸਵੇਂ दसवें'].map((l) => l.split(' '));
// The name that sets each Guru apart, as it is written and as it is often typed.
const GURU_NAMES = ['nanak ਨਾਨਕ नानक', 'angad ਅੰਗਦ अंगद', 'amar das|amardas|ਅਮਰ ਦਾਸ|ਅਮਰਦਾਸ|अमर दास|अमरदास', 'ram das|ramdas|ਰਾਮ ਦਾਸ|ਰਾਮਦਾਸ|राम दास|रामदास', 'arjan arjun ਅਰਜਨ अर्जन अर्जुन', 'hargobind|hargovind|har gobind|ਹਰਿਗੋਬਿੰਦ|ਹਰਗੋਬਿੰਦ|ਹਰਿ ਗੋਬਿੰਦ|हरगोबिंद|हरिगोबिंद',
  'har rai|harrai|ਹਰਿ ਰਾਇ|ਹਰਿਰਾਇ|ਹਰਿ ਰਾਏ|हर राय|हरि राय|हरराय', 'har krishan|harkrishan|harkishan|har kishan|ਹਰਿ ਕ੍ਰਿਸ਼ਨ|ਹਰਿਕ੍ਰਿਸ਼ਨ|हर कृष्ण|हरि कृष्ण|हरकृष्ण|हरिकृष्ण|हरिकृष्न|हर कृष्न', 'tegh bahadur|teg bahadur|tegh bahadar|teg bahadar|ਤੇਗ ਬਹਾਦਰ|ਤੇਗ਼ ਬਹਾਦਰ|तेग बहादुर|तेग़ बहादुर', 'gobind singh|govind singh|gobindsingh|ਗੋਬਿੰਦ ਸਿੰਘ|गोबिंद सिंह|गोविंद सिंह']
  .map((l) => (l.includes('|') ? l.split('|') : l.split(' ')));
const spaced = (s: string) => ` ${s.toLowerCase().replace(/[^0-9a-z\u0900-\u0963\u0966-\u097F\u0A00-\u0A7F]+/g, ' ').trim()} `;
const holds = (q: string, list: string[]) => list.some((w) => q.includes(` ${w} `));
/** The Guru a question names, by name or by place ("the fifth Guru"), 1 to 10, or 0. */
export function guruAsked(question: string): number {
  const q = spaced(question), named = GURU_NAMES.map((l, i) => (holds(q, l) ? i + 1 : 0)).filter(Boolean);
  if (named.length) return named.length === 1 ? named[0] : 0;
  return holds(q, ['guru', 'guruji', 'patshah', 'patshahi', 'ਗੁਰੂ', 'ਪਾਤਸ਼ਾਹ', 'ਪਾਤਸ਼ਾਹੀ', 'गुरु', 'गुरू', 'पातशाह', 'पातशाही']) ? ORDINALS.findIndex((l) => holds(q, l)) + 1 : 0;
}
type Fact = 'born' | 'died' | 'father' | 'mother' | 'wife' | 'children' | 'bani' | 'guruship' | 'towns';
const FACTS: [Fact, RegExp][] = [
  ['father', / (father|dad|parents|pita|pitaji|ਪਿਤਾ|पिता|पिताजी|ਮਾਤਾ ਪਿਤਾ|माता पिता) /], ['mother', / (mother|mom|maa|mataji|ਮਾਂ|ਮਾਤਾ|माँ|मां|माता) /], ['wife', / (wife|wives|married|marry|spouse|patni|mahil|supatni|ਪਤਨੀ|ਸੁਪਤਨੀ|ਮਹਿਲ|पत्नी) /],
  ['children', / (sons?|children|daughters?|kids|puttar|bete|ਪੁੱਤਰ|ਬੱਚੇ|ਸੰਤਾਨ|पुत्र|बेटे|बच्चे|संतान) /], ['died', / (die|died|dies|death|passed away|pass away|joti jot|jyoti jot|ਜੋਤੀ ਜੋਤ|ਜੋਤੀ ਜੋਤਿ|ज्योति ज्योत|ज्योती जोत|जोती जोत|निधन) /],
  ['born', / (born|birth|birthday|birthplace|janam|janm|ਜਨਮ|ਪ੍ਰਕਾਸ਼|जन्म|प्रकाश) /], ['guruship', / (gurgaddi|gurgadi|guruship|gaddi|become guru|became guru|ਗੁਰਗੱਦੀ|ਗੁਰਿਆਈ|गुरगद्दी|गुरुगद्दी) /],
  ['bani', / (bani|shabads?|hymns?|wrote|composed|written|likhi|likhe|ਬਾਣੀ|ਸ਼ਬਦ|ਲਿਖੀ|ਰਚੀ|बाणी|शबद|लिखी|रची) /], ['towns', / (founded|town|towns|city|cities|ਵਸਾਇਆ|ਵਸਾਏ|ਸ਼ਹਿਰ|ਨਗਰ|बसाया|शहर|नगर) /],
];
const LABEL: Record<Fact, string> = { born: 'Born', died: 'Joti jot', father: 'Father', mother: 'Mother', wife: 'Married to', children: 'Sons and daughters', bani: 'Bani', guruship: 'Guruship', towns: 'Towns and places' };
const WHEN = / (when|date|day|this year|next|kab|kado|kadon|kad|ਕਦੋਂ|ਤਾਰੀਖ਼|ਤਾਰੀਖ|कब|तारीख|तारीख़) /, PAST = / (was|were|did|si|tha|hoya|hoia|hua|ਸੀ|ਹੋਇਆ|था|हुआ|थी) /;
const DAY = / (gurpurab|gurpurabs|gurpurb|prakash purab|parkash purab|jayanti|sangrand|sankranti|puranmashi|masya|amavas|hola mohalla|hola|vaisakhi|baisakhi|maghi|bandi chhor|diwali|ਗੁਰਪੁਰਬ|ਪ੍ਰਕਾਸ਼ ਪੁਰਬ|ਸੰਗਰਾਂਦ|ਪੂਰਨਮਾਸ਼ੀ|ਮੱਸਿਆ|ਹੋਲਾ ਮਹੱਲਾ|ਵਿਸਾਖੀ|ਮਾਘੀ|ਬੰਦੀ ਛੋੜ|ਦੀਵਾਲੀ|गुरपुरब|प्रकाश पर्व|संग्रांद|पूर्णिमा|पूरनमाशी|अमावस्या|होला मोहल्ला|वैसाखी|बैसाखी|माघी|बंदी छोड़|दीवाली|दिवाली) /;

export type Tools = { tr: Tr; date: (iso: string, lang: Lang) => string; born: (text: string, lang: Lang) => string; now?: Date };

/** Sentences of a text; a short form like "c. 1534" does not end one. */
export function sentences(text: string): string[] {
  const out: string[] = [];
  for (const piece of text.match(/[^.!?।]+[.!?।]*[”"’)]*\s*/g) ?? []) {
    const last = out[out.length - 1];
    if (last && (/(^|[\s(])(c|ca|St|Dr|Mr|No|approx|ed|b|d|r)\.\s*$/.test(last) || !/\s$/.test(last))) out[out.length - 1] = last + piece; else out.push(piece);
  }
  return out.map((s) => s.trim()).filter(Boolean);
}
const MAX_WORDS = 70;
const count = (s: string) => s.split(/\s+/).filter(Boolean).length;
/** The part of a page that answers: its best paragraph, whole when it is short, else the sentences from the one that fits best. */
function partFor(text: string, q: Word[], weight: (w: string) => number, first: boolean, head: string[]): string {
  const mine = setOf(head), rest = q.filter((w) => !meets(w, mine.set, mine.sounds)), by = rest.length ? rest : q; // the page's own name is in every part of it
  const score = (s: string) => { const x = setOf([s]); return by.reduce((n, w) => n + weight(w.w) * meets(w, x.set, x.sounds), 0); };
  const all = paragraphs(text), best = first ? all[0] ?? '' : all.map((p) => ({ p, s: score(p) })).reduce((a, b) => (b.s > a.s ? b : a), { p: all[0] ?? '', s: 0 }).p;
  if (count(best) <= MAX_WORDS) return best;
  const list = sentences(best), from = first ? 0 : list.map(score).reduce((a, s, i, l) => (s > l[a] ? i : a), 0);
  let out = '';
  for (let i = from; i < list.length && (!out || count(out + ' ' + list[i]) <= MAX_WORDS); i++) out = out ? `${out} ${list[i]}` : list[i];
  return out;
}

const WHY = / (why|kyon|kyun|kiun|kyu|ਕਿਉਂ|क्यों) /, WHO = / (who|kaun|kon|kaon|ਕੌਣ|कौन) /, STORY = / (story|stories|sakhi|saakhi|kahani|ਸਾਖੀ|ਕਹਾਣੀ|साखी|कहानी) /;
const ENOUGH = 0.7; // of the question's words, by how much each tells, a page must hold to be its answer
const BONUS: Partial<Record<Kind, number>> = { question: 0.1, topic: 0.08, term: 0.05, sakhi: -0.05, journey: -0.05 };
export const langOfQuestion = (q: string, app: Lang): Lang => (hasGurmukhiText(q) ? 'pa' : hasDevanagari(q) ? 'hi' : app);

export function reply(question: string, book: Book, app: Lang, tools: Tools): Reply {
  const lang = langOfQuestion(question, app), qs = spaced(question), q = [...new Map(wordsOf(question).map((w) => [w.w, w])).values()];
  const weight = (w: string) => (LIGHT.has(w) ? 0.6 : book.weight.get(w) ?? book.most);
  const why = WHY.test(qs), who = WHO.test(qs), story = STORY.test(qs);
  // A term's meaning answers a question about the word itself, not one that asks something more about it.
  const fits = (p: Page, cover: number) => (why ? (p.head.some((h) => WHY.test(spaced(h))) ? 0.4 : 0) : 0) + (who && p.kind === 'person' ? 0.15 : 0) + (story && p.kind === 'sakhi' ? 0.4 : 0) + (p.kind === 'term' && cover < 0.99 ? -0.3 : BONUS[p.kind] ?? 0);
  const total = q.reduce((n, w) => n + weight(w.w), 0);
  const scored = book.pages.map((p) => {
    let held = 0, inHead = 0;
    for (const part of p.parts.length ? p.parts : [{ set: p.all, sounds: p.allSounds }]) {
      let h = 0; inHead = 0;
      for (const w of q) { const a = meets(w, p.head, p.headSounds), b = meets(w, part.set, part.sounds); h += weight(w.w) * Math.max(a, b, 0.5 * meets(w, p.all, p.allSounds)); if (a) inHead += a; }
      held = Math.max(held, h);
    }
    const cover = total ? held / total : 0, named = p.own ? Math.min(1, inHead / p.own) : 0, name = p.also.some((a) => [...a].every((x) => q.some((w) => w.w === x))) ? Math.max(0.6, named) : named;
    return { p, cover, name, score: cover ? cover + 0.35 * named + fits(p.page, cover) : 0 };
  }).filter((x) => x.score > 0.25).sort((a, b) => b.score - a.score);

  const words = q.map((w) => w.w).join(' '), made = (page: Page, text: string, heading?: string): Found => ({ page, text, lang: text === '' ? 'en' : lang, heading });
  const near = (skip?: Page) => scored.filter((x) => x.p.page !== skip && (x.cover >= 0.35 || x.name >= 0.5)).slice(0, 4).map((x) => x.p.page);
  const guru = guruAsked(question), row = guru ? book.gurus.find((g) => str(g.id) === `g${guru}`) : undefined, guruPage = row && book.pages.find((p) => p.page.id === `guru:${str(row.id)}`)?.page;

  // A day of the calendar: the next time it comes.
  const day = DAY.test(qs) && (WHEN.test(qs) || / (gurpurab|gurpurb|ਗੁਰਪੁਰਬ|गुरपुरब) /.test(qs)) && !(PAST.test(qs) && /\b\d{4}\b/.test(qs)) ? nextDay(question, guru, book, lang, tools) : null;
  if (day) return { answer: day, near: near(), words };
  // A fact of a Guru: the row's own words beside its name.
  if (row && guruPage) {
    const f = book.facts.get(str(row.id)), sfx = lang === 'en' ? '' : lang === 'pa' ? 'Pa' : 'Hi', fact = (k: string) => (f ? str(f[k + sfx]) || str(f[k]) : '');
    const asked = FACTS.filter(([k, re]) => re.test(qs) && !(k === 'died' && / (how|why|kiven|kaise|ਕਿਵੇਂ|ਕਿਉਂ|कैसे|क्यों) /.test(qs))).map(([k]) => k), years = str(row.years);
    const value = (k: Fact): string => (k === 'born' ? [tools.born(str(row.born), lang), tools.tr(lang, str(row.place))].filter(Boolean).join(', ') : k === 'died' ? fact('jotiJot') || (/\d{4}\s*$/.exec(years)?.[0] ?? '') : k === 'guruship' ? tools.tr(lang, str(row.gurgaddi)) : fact(k));
    // Only a question that is about that fact and nothing else: every other word of it is the Guru's name or the word for the fact.
    const lines = (asked.includes('father') && / (parents|ਮਾਤਾ ਪਿਤਾ|माता पिता) /.test(qs) ? ['father', 'mother'] as Fact[] : asked.slice(0, 1)).map((k) => [k, value(k)] as const).filter(([, v]) => v);
    if (lines.length && q.length <= 6) return { answer: { page: { ...guruPage, sources: f && lines[0][0] !== 'born' ? sourcesList(f.sources) : [] }, text: lines.map(([k, v]) => `${tools.tr(lang, LABEL[k])}: ${v}`).join('\n'), lang }, near: near(guruPage), words };
    const rest = q.filter((w) => !setOf(guruPage.head).set.has(w.w) && !ORDINALS.flat().flatMap(key).includes(w.w) && !['guru', 'patshah', 'patshahi'].includes(w.w));
    if (!rest.length || / (teach|teachings?|taught|ਸਿੱਖਿਆ|ਉਪਦੇਸ਼|शिक्षा|उपदेश) /.test(qs)) {
      const own = (k: string) => inThe(three(row, k), lang), teach = rest.length > 0;
      if (rest.length <= 1) return { answer: { page: guruPage, text: teach ? own('teachings') || own('essence') : [own('essence'), partFor(own('summary'), q, weight, true, guruPage.head)].filter(Boolean).join('\n\n'), lang }, near: near(guruPage), words };
    }
  }
  // The ten Gurus, named in order.
  if (!guru && book.gurus.length >= 10 && / (gurus?|ਗੁਰੂ|गुरु|गुरू|sahiban) /.test(qs) && q.every((w) => ['guru', 'gurus', 'ten', ...keysOf('order list all saare sab sahiban ਸਾਹਿਬਾਨ ਸਾਰੇ सभी सारे साहिबान many kul')].includes(w.w)) && / (how many|ten|10|names|list|all|kinne|kitne|das|dus|ਕਿੰਨੇ|ਦਸ|ਸਾਰੇ|कितने|दस|सभी) /.test(qs)) {
    const first = book.pages.find((p) => p.page.kind === 'guru')!.page;
    return { answer: { page: { ...first, id: 'gurus', title: { en: 'The ten Gurus', pa: tools.tr('pa', 'The ten Gurus'), hi: tools.tr('hi', 'The ten Gurus') }, href: { pathname: '/gurus' }, sources: [] }, text: book.gurus.slice(0, 10).map((g, i) => `${i + 1}. ${tools.tr(lang, str(g.name))}`).join('\n'), lang }, near: near(), words };
  }
  // Only words like "Sikh" and "religion": what Sikhi is.
  if (!q.length && /sikh|ਸਿੱਖ|सिख/i.test(question)) { const about = book.pages.find((p) => p.page.kind === 'about')?.page; if (about) return { answer: made(about, partFor(inThe(about.text, lang), q, weight, true, about.head)), near: [], words }; }
  const top = scored[0];
  // Enough of the question is on one page, and either the page is about it (its name) or one paragraph holds nearly all of it.
  if (top && q.length && top.cover >= ENOUGH && (top.name >= 0.5 || (top.cover >= 0.85 && q.length >= 2))) {
    const page = top.p.page, has = !!page.text[lang];
    return { answer: { page, text: partFor(inThe(page.text, lang), q, weight, ['question', 'about', 'term'].includes(page.kind) || top.name >= 0.99 && q.length <= top.p.own, page.head), lang: has ? lang : 'en' }, near: near(page), words };
  }
  return { answer: null, near: near(), words };
}

const TITLES: [RegExp, RegExp][] = [
  [/vaisakhi|baisakhi|ਵਿਸਾਖੀ|वैसाखी|बैसाखी/i, /^Vaisakhi/], [/hola|ਹੋਲਾ|होला/i, /^Hola/], [/maghi|ਮਾਘੀ|माघी/i, /^Maghi/], [/bandi chh?or|diwali|ਬੰਦੀ ਛੋੜ|ਦੀਵਾਲੀ|बंदी छोड़|दीवाली|दिवाली/i, /^Bandi/],
  [/sangrand|sankranti|ਸੰਗਰਾਂਦ|संग्रांद/i, /^Sangrand/], [/puranmashi|ਪੂਰਨਮਾਸ਼ੀ|पूर्णिमा|पूरनमाशी/i, /^Puranmashi/], [/masya|amavas|ਮੱਸਿਆ|अमावस्या/i, /^Masya/],
];
function nextDay(question: string, guru: number, book: Book, lang: Lang, tools: Tools): Found | null {
  const now = tools.now ?? new Date(), two = (n: number) => String(n).padStart(2, '0'), today = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
  const name = guru ? str(book.gurus.find((g) => str(g.id) === `g${guru}`)?.name) : '', title = TITLES.find(([re]) => re.test(question))?.[1];
  if (!name && !title) return null;
  const e = book.events.map((r) => ({ r, day: eventDay(str(r.date), now) })).filter((x) => x.day && x.day >= today && (name && !title ? new RegExp(`^(Prakash|Parkash).*${name.replace(/ Ji$/, '')}`).test(str(x.r.title)) : title!.test(str(x.r.title)))).sort((a, b) => a.day!.localeCompare(b.day!))[0];
  if (!e) return null;
  const own = str(e.r.title), sure = !(e.r.needsReview === true || e.r.checked === false || str(e.r.checked) === 'no' || str(e.r.review) === 'needs review');
  const page: Page = { id: `day:${str(e.r.id)}`, kind: 'day', title: { en: own, pa: str(e.r.gurmukhi) || tools.tr('pa', own), hi: tools.tr('hi', own) }, text: { en: own, pa: '', hi: '' }, head: [own], href: { pathname: '/calendar', params: { date: e.day! } }, sources: [], day: e.day! };
  return { page, text: tools.date(e.day!, lang) + (sure ? '' : `\n${tools.tr(lang, 'Date to be confirmed')}`), lang };
}

// ---------- a person who may be in danger ----------
// The app is not a doctor and gives no advice; it says where a person answers, now. (Number: India's Tele-MANAS.)
const DANGER = /suicid|kill (my ?self|me)|end my life|want to die|wanna die|don.?t want to live|self.?harm|hurt my ?self|khudkushi|khud ?kushi|aatm ?hatya|atam ?hatya|marna chahunda|marna chaunda|marna chahta|marna chahti|ਖ਼ੁਦਕੁਸ਼ੀ|ਖੁਦਕੁਸ਼ੀ|ਆਤਮ ?ਹੱਤਿਆ|ਮਰਨਾ ਚਾਹੁੰਦ|ਜੀਣਾ ਨਹੀਂ|ख़ुदकुशी|खुदकुशी|आत्म ?हत्या|मरना चाहत|जीना नहीं/i;
export const inDanger = (question: string) => DANGER.test(question);
