// Does a typed line read like Gurbani, in Gurmukhi, Devanagari or English letters? Used by looksLikeGurbani (./logic.ts), so
// that a line of Gurbani is not looped as an affirmation or read by a computer voice. Pure: no React, no phone modules.
//
// How: Gurbani is written in its own way, and that shows in any script.
//   - In Gurmukhi and Devanagari many words end in a short ਿ or ੁ (ਹਰਿ, ਨਾਮੁ), in ਹਿ or ਹੁ (ਜਾਹਿ, ਕਰਹੁ) or in ੈ (ਹੋਵੈ).
//     Today's Punjabi does not write these endings, and today's Hindi only on words that are listed below.
//   - Some words are Gurbani's own (ਨਾਨਕ, ਸਤਿਗੁਰ, ਗੁਰਮੁਖਿ, ਪ੍ਰਭ) or stand mostly in it (ਕਿਰਪਾ, ਸਰਣਿ). They are listed once, in
//     English letters, and words typed in any of the three scripts are brought to the same plain spelling to compare.
// Each sign has a weight, and a line needs 2. It is a guard and not a judge: a short line of everyday words may pass it, and
// it never changes or shows any text. Tested with the Gurbani lines saved in this project and with the app's own Punjabi,
// Hindi and English words (./gurbani.test.mjs).

// Words Gurbani and its headings use and everyday speech does not (2 each).
const OWN = `nanak nanku satigur satgur gurmukh manmukh prabh parabrahm parmesar paramesur gobind govind gopal murar niranjan
  bhavjal bhavajal saranagat sarnagat simrau simrat dhiaiai dhiaae dhiavai dhiai japiai tisai kisai
  hovai hovee hovai jaanai janai paavai pavai karai aavai javai bhaavai milai utarai basai vasai rahai kahai deh lehi
  mahala mahalaa salok shalok pauri rahau raharas astpadi asatpadi chhant ashtpadi bairagi antarjami
  hukmai hukami rajai sahas siaanpa kudrat kamavai kamaiai gaviai suniai maniai sachiar
  anhad anahad panch dukhbhanjan bohith bhagvant kilbikh sagal agam agochar`.split(/\s+/).filter(Boolean);
// Words found in both (1 each).
const SHARED = `har naam nam sach sache sachai sabad shabad sabd hukam kirpa charan saran saadh sadh bhagat bhagti jap japu
  japo japai jan jeeo jio jia tis tisu jis jin mohi tohi mo tu tudh tujh hau re re bin binu kar kari kou kachhu koi sabh gur guru amrit sukh dukh
  man manu tan dhan jal jam kaal kal maya maia moh haumai lobh krodh birha prasad parsad gun gavai gaavai
  daas das rain bhau bhae anand karam dharam gian mukat mukti darsan sohila avar siu kiu jit soi hoi sabhe sabhi jehaa tehaa kant preetam preet janam vijog bijog rog sog bhog ras rang nit raam bisar visar vin kirat sohai
  agai saadhoo sadhu narak salaah nirmal suhaavee suhaavaa suhavi ratan charnee charni piaar piaaraa sansaar saagar dehee bhram baahar bikhiaa jaai laagaa lagai doojai prem thakur
  bhana bhane sarbat jot saroop`.split(/\s+/).filter(Boolean);
// Words that show it is somebody's own sentence, in English or in today's Punjabi or Hindi in English letters. Then more is needed.
const EVERYDAY = `the i my me am is are was be been a an and or of to in on for with from you your we our us it this that will can have has not all
  today day life love calm god guru's do let every gurmukhi guru
  main mein hoon hun haan han hain nahi nahin raha rahi rahe hu nu da di aur ke liye aaj ajj roz mujhe mainu menu apne apna apni sakda sakdi sakta sakti karda kardi karta karti gya gaya hunda hundi`.split(/\s+/).filter(Boolean);

// One plain spelling for the many ways a word is typed: no h after a consonant, no a, long and short vowels alike.
export function plain(word: string): string {
  return word.toLowerCase().replace(/[^a-z]/g, '')
    .replace(/chh/g, 'c').replace(/([bcdgjkt])h/g, '$1').replace(/ph/g, 'f').replace(/sh/g, 's').replace(/w/g, 'v').replace(/z/g, 'j').replace(/q/g, 'k').replace(/([^aeiou])\1+/g, '$1')
    .replace(/ee|ii|y$/g, 'I').replace(/oo|uu/g, 'U').replace(/ai|ay|ae/g, 'E').replace(/au|ou|ao/g, 'O')
    .replace(/a/g, '').replace(/([a-z])[iu]$/, '$1').replace(/I/g, 'i').replace(/U/g, 'u');
}
const setOf = (l: string[]) => new Set(l.map(plain).filter((w) => w.length > 1));
const OWN_SET = setOf(OWN);
const SHARED_SET = setOf(SHARED.filter((w) => w.length > 2));
const EVERYDAY_SET = new Set(EVERYDAY);

// Devanagari and Gurmukhi letters stand in the same order in Unicode, so one is the other moved by a fixed step.
const isGurmukhi = (c: number) => c >= 0x0a00 && c <= 0x0a7f;
const isDevanagari = (c: number) => c >= 0x0900 && c <= 0x097f;
const NUKTA = /[\u0A3C\u093C\u200B-\u200D\u2060\uFEFF]/g;
const toGurmukhi = (s: string) => Array.from(s, (ch) => { const c = ch.charCodeAt(0); return isDevanagari(c) ? String.fromCharCode(c + 0x100) : ch; }).join('');

const LETTERS: Record<string, string> = {
  ਅ: 'a', ਆ: 'aa', ਇ: 'i', ਈ: 'ee', ਉ: 'u', ਊ: 'oo', ਏ: 'e', ਐ: 'ai', ਓ: 'o', ਔ: 'au', ਕ: 'k', ਖ: 'kh', ਗ: 'g', ਘ: 'gh', ਙ: 'n', ਚ: 'ch', ਛ: 'chh', ਜ: 'j', ਝ: 'jh', ਞ: 'n',
  ਟ: 't', ਠ: 'th', ਡ: 'd', ਢ: 'dh', ਣ: 'n', ਤ: 't', ਥ: 'th', ਦ: 'd', ਧ: 'dh', ਨ: 'n', ਪ: 'p', ਫ: 'ph', ਬ: 'b', ਭ: 'bh', ਮ: 'm', ਯ: 'y', ਰ: 'r', ਲ: 'l', ਵ: 'v', ੜ: 'r', ਸ: 's', ਹ: 'h',
  'ਾ': 'aa', 'ਿ': 'i', 'ੀ': 'ee', 'ੁ': 'u', 'ੂ': 'oo', 'ੇ': 'e', 'ੈ': 'ai', 'ੋ': 'o', 'ੌ': 'au', 'ੰ': 'n', 'ਂ': 'n',
};
const roman = (gurmukhi: string) => Array.from(gurmukhi, (ch) => LETTERS[ch] ?? (ch === '\u0A36' ? 's' : ch === '\u0A37' ? 's' : '')).join('');

// Everyday words that end in ai when typed in English letters.
const NOUN_AI = setOf('bhai chai khai jai achhai achai sachai safai padhai parhai ladai larai kamai badhai vadhai bhalai gehrai mehngai unchai mumbai dubai thai bonsai samurai rai'.split(' '));
// A shared word counts once however often it is said.
const count = (words: string[], own: (w: string) => boolean, shared: (w: string) => boolean) =>
  words.filter(own).length * 2 + new Set(words.filter((w) => !own(w) && shared(w)).map(plain)).size;

// Words of today's Hindi that end in a short i or u (the last two letters are enough for most), and of today's Punjabi and
// Hindi that end in ai. In Gurmukhi letters, because Devanagari is moved there first.
const HINDI_I = /(ਤਿ|ਧਿ|ਦਿ|ਨਿ|ਟਿ|ਣਿ|ਠਿ|ਕਿ|ਮਿ|ਵਿ|ਲਿ|ਭਿ|ਪਿ|ਸ਼ਿ|\u0A37ਿ|\u0A36ਿ)$/;
const HINDI_U = /(ਸ੍ਤੁ|ਨ੍ਤੁ|ੰਤੁ|ਂਤੁ|ਤ੍ਰੁ|ਤ੍ਯੁ|ਲੁ|ਸੁ|ਸ਼ੁ|\u0A36ੁ|\u0A37ੁ|ਯੁ|ਸ਼੍ਰੁ|\u0A36੍ਰੁ|ਕ੍\u0A37ੁ|ਣੁ|\u0A37੍ਣੁ)$|^(ਸਾਧੁ|ਗੁਰੁ|ਪ੍ਰਭੁ|ਬਿੰਦੁ|ਬਿਨ੍ਦੁ|ਸਿੰਧੁ|ਬੰਧੁ|ਮਧੁ|\u0A0Bਤੁ|ਹੇਤੁ|ਸੇਤੁ|ਧਾਤੁ|ਰਾਹੁ|ਬਾਹੁ|ਭਾਨੁ|ਲਘੁ|ਰਘੁ|ਮਨੁ|ਤੁ|ਕੇਤੁ|ਜਾਦੁ|ਤੰਤੁ|ਅਨੁ|ਬਹੁ)$/;
const PLAIN_AI = /(ਭੈ|ਜੈ|ਹੈ|ਮੈ|ਸ਼ੈ|ਪੈ|ਲੈ|ਰੁਪੈ|ਪਰਲੈ|ਉਦੈ|ਤੈ|ਕੈ|ਨੈ|\u0A36ੈ|\u0A37ੈ)$/;

// Signs of today's Punjabi and Hindi: the addak, the dotted letters of Persian words, the chandrabindu, and everyday words.
const TODAY = /[\u0A71\u0901]|[\u0A38\u0A16\u0A17\u0A1C\u0A2B\u0A32]\u0A3C|[\u0915-\u0917\u091C\u092B]\u093C/;
const TODAY_WORDS = new Set('ਹਾਂ ਨੂੰ ਵਿਚ ਅਤੇ ਤੇ ਨਹੀਂ ਮੈਂ ਤੁਸੀਂ ਅਸੀਂ ਹਨ ਸੀ ਦਾ ਦੀ ਦੇ ਲਈ ਕਰੋ ਹੋਇਆ हूं में और नहीं मैं हम आप हैं यह लिए करें रहा रही'.split(' '));

// Everyday words that the rules above would count: every, chapter, collection.
const NOT_THESE = new Set('ਹਰ ਅਧਿਆਇ ਸੰਗ੍ਰਹਿ'.split(' '));

function nativeScore(raw: string[], hindi: boolean, today: boolean): number {
  let n = 0;
  const said = new Set<string>();
  for (const typed of raw) {
    const w = typed.replace(NUKTA, '');
    if (NOT_THESE.has(w)) continue;
    const letters = Array.from(w).filter((ch) => /[ਅ-ਹੜ]/.test(ch)).length;
    if (/(ਹਿ|ਹੁ)$/.test(w) && letters > 1 && !HINDI_U.test(w)) n += 2;
    else if (/ਿ$/.test(w) && w !== 'ਕਿ') n += hindi ? (HINDI_I.test(w) ? 0 : letters > 1 ? 1.5 : 0) : letters > 1 ? 2 : 0;
    else if (/ੁ$/.test(w)) n += letters > 1 && !(hindi && HINDI_U.test(w)) ? (hindi ? 1.5 : 2) : 0;
    else if (/ੈ$/.test(w) && letters > 1 && !PLAIN_AI.test(w)) n += 2;
    const p = plain(roman(w));
    if (OWN_SET.has(p)) n += 2; else if (!today && SHARED_SET.has(p) && !said.has(p)) { said.add(p); n += 0.75; }
  }
  return n;
}

export function readsLikeGurbani(text: string): boolean {
  const s = String(text ?? '').normalize('NFC');
  // Gurmukhi and Devanagari words.
  const native = s.replace(NUKTA, '').split(/[^\u0900-\u0963\u0A00-\u0A7F]+/).filter(Boolean);
  if (native.length) {
    const hindi = native.some((w) => isDevanagari(w.charCodeAt(0))) && !native.some((w) => isGurmukhi(w.charCodeAt(0)));
    const today = TODAY.test(s.normalize('NFD')) || native.some((w) => TODAY_WORDS.has(w));
    if (nativeScore(native.map(toGurmukhi), hindi, today) >= (today ? 4 : 2)) return true;
  }
  // English letters. "saibha(n)" is one word.
  const words = s.toLowerCase().replace(/\(([a-z])\)/g, '$1').split(/[^a-z']+/).filter(Boolean);
  if (words.length < 2) return false;
  const own = words.filter((w) => EVERYDAY_SET.has(w)).length;
  // Verbs as Gurbani has them, in English letters: mileeai, japiai (2 each), hovai, sakai (1 each).
  const verbs = words.reduce((k, w) => k + (/(ee|i|e)ai$/.test(w) ? 2 : /[^aeiou]ai$/.test(w) && w.length > 3 && !NOUN_AI.has(plain(w)) ? 1 : 0), 0);
  const score = verbs + count(words, (w) => OWN_SET.has(plain(w)), (w) => w.length > 2 && !EVERYDAY_SET.has(w) && !/[^aeiou]ai$/.test(w) && SHARED_SET.has(plain(w)));
  const need = own ? 3 + own : Math.max(2, Math.ceil(words.length / 5));
  return score >= need;
}
