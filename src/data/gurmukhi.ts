// Gurmukhi letters (painti, the 35-letter order) and vowel signs.
// Names use simple English spelling. Three pairs would share one name (ਠ/ਥ, ਡ/ਦ, ਢ/ਧ), so the one said with the tongue
// curled back carries a dot under its letters (ḍaḍḍa / dadda), the same dot as in BASE_SOUND. `roman` has every mark.
// Example words are everyday Punjabi words picked for this app.

export type Example = { word: string; roman: string; meaning: string };
export type Letter = {
  glyph: string;
  name: string;
  roman: string;
  sound: string;
  examples: Example[];
  note?: string;
};
export type VowelSign = { sign: string; name: string; roman: string; sound: string; example: Example };

const ex = (word: string, roman: string, meaning: string): Example => ({ word, roman, meaning });

// The letters a beginner meets first: plain sounds English also has (no puff of air, falling tone or curled tongue).
export const EASY_LETTERS = ['ਸ', 'ਮ', 'ਕ', 'ਨ', 'ਲ', 'ਰ', 'ਬ', 'ਪ', 'ਗ', 'ਜ', 'ਹ'];
export const easyFirst = <T extends { glyph: string }>(list: T[]): T[] => {
  const rank = (l: T) => { const i = EASY_LETTERS.indexOf(l.glyph); return i < 0 ? EASY_LETTERS.length : i; };
  return [...list].sort((a, b) => rank(a) - rank(b)); // a stable sort: the rest keep the painti order
};

export const LETTERS: Letter[] = [
  // Row 1: vowel carriers, then s and h
  { glyph: 'ੳ', name: 'oorha', roman: 'ūṛā', sound: 'carries u / oo / o', note: 'Used only with the vowel signs aunkar, dulainkar and hora.',
    examples: [ex('ਉੱਪਰ', 'uppar', 'up, above'), ex('ਉੱਲੂ', 'ulloo', 'owl'), ex('ਓਹ', 'oh', 'that, he/she')] },
  { glyph: 'ਅ', name: 'airha', roman: 'aiṛā', sound: 'carries a / aa / ai / au', note: 'On its own it reads as a short "a".',
    examples: [ex('ਅੰਬ', 'amb', 'mango'), ex('ਅੱਗ', 'agg', 'fire'), ex('ਆਲੂ', 'aaloo', 'potato')] },
  { glyph: 'ੲ', name: 'eerhi', roman: 'īṛī', sound: 'carries i / ee / e', note: 'Used only with the vowel signs sihari, bihari and lavan.',
    examples: [ex('ਇੱਕ', 'ikk', 'one'), ex('ਇੱਟ', 'itt', 'brick'), ex('ਏਥੇ', 'ethe', 'here')] },
  { glyph: 'ਸ', name: 'sassa', roman: 'sassā', sound: 's as in "sun"',
    examples: [ex('ਸੇਬ', 'seb', 'apple'), ex('ਸੂਰਜ', 'sooraj', 'sun'), ex('ਸੰਗਤ', 'sangat', 'congregation')] },
  { glyph: 'ਹ', name: 'haha', roman: 'hāhā', sound: 'h as in "hat"',
    examples: [ex('ਹੱਥ', 'hatth', 'hand'), ex('ਹਵਾ', 'havaa', 'wind'), ex('ਹਾਥੀ', 'haathi', 'elephant')] },
  // Row 2: k group
  { glyph: 'ਕ', name: 'kakka', roman: 'kakkā', sound: 'k as in "skip"',
    examples: [ex('ਕੰਨ', 'kann', 'ear'), ex('ਕਿਤਾਬ', 'kitaab', 'book'), ex('ਕਮਰਾ', 'kamraa', 'room')] },
  { glyph: 'ਖ', name: 'khakha', roman: 'khakhkhā', sound: 'kh, a k with a puff of air',
    examples: [ex('ਖੇਤ', 'khet', 'field'), ex('ਖੰਡ', 'khand', 'sugar'), ex('ਖਿੜਕੀ', 'khirhki', 'window')] },
  { glyph: 'ਗ', name: 'gagga', roman: 'gaggā', sound: 'g as in "go"',
    examples: [ex('ਗਾਂ', 'gaan', 'cow'), ex('ਗੀਤ', 'geet', 'song'), ex('ਗੱਡੀ', 'gaddi', 'car, cart')] },
  { glyph: 'ਘ', name: 'ghagga', roman: 'ghaggā', sound: 'g with a falling tone (tonal)',
    examples: [ex('ਘਰ', 'ghar', 'home'), ex('ਘੜੀ', 'gharhi', 'clock, watch'), ex('ਘਾਹ', 'ghaah', 'grass')] },
  { glyph: 'ਙ', name: 'nganga', roman: 'ṅaṅṅā', sound: 'ng as in "sing"', note: 'Rare in modern words; the sound is usually written with tippi or bindi instead.',
    examples: [] },
  // Row 3: ch group
  { glyph: 'ਚ', name: 'chachcha', roman: 'chachchā', sound: 'ch as in "chair"',
    examples: [ex('ਚਾਹ', 'chaah', 'tea'), ex('ਚੰਨ', 'chann', 'moon'), ex('ਚਿੜੀ', 'chirhi', 'sparrow')] },
  { glyph: 'ਛ', name: 'chhachha', roman: 'chhachhchhā', sound: 'chh, a ch with a puff of air',
    examples: [ex('ਛੱਤ', 'chhatt', 'roof'), ex('ਛਤਰੀ', 'chhatri', 'umbrella'), ex('ਛੇ', 'chhe', 'six')] },
  { glyph: 'ਜ', name: 'jajja', roman: 'jajjā', sound: 'j as in "jam"',
    examples: [ex('ਜਲ', 'jal', 'water'), ex('ਜੁੱਤੀ', 'jutti', 'shoe'), ex('ਜੰਗਲ', 'jangal', 'forest')] },
  { glyph: 'ਝ', name: 'jhajja', roman: 'jhajjā', sound: 'j with a falling tone (tonal)',
    examples: [ex('ਝੰਡਾ', 'jhandaa', 'flag'), ex('ਝੀਲ', 'jheel', 'lake'), ex('ਝੂਲਾ', 'jhoolaa', 'swing')] },
  { glyph: 'ਞ', name: 'njanja', roman: 'ñaññā', sound: 'ny, a nasal n made near the palate', note: 'Rare in modern words; found mostly in older texts.',
    examples: [] },
  // Row 4: tongue curled back (retroflex)
  { glyph: 'ਟ', name: 'tainka', roman: 'ṭaiṅkā', sound: 't with the tongue curled back',
    examples: [ex('ਟੋਪੀ', 'topi', 'cap'), ex('ਟਮਾਟਰ', 'tamaatar', 'tomato'), ex('ਟਾਹਣੀ', 'taahni', 'branch')] },
  { glyph: 'ਠ', name: 'ṭhaṭṭha', roman: 'ṭhaṭhṭhā', sound: 'curled-back t with a puff of air', note: 'The dots in the name mean the tongue is curled back. The letter with the same name and no dots is said with the tongue on the teeth.',
    examples: [ex('ਠੰਢ', 'thandh', 'cold weather'), ex('ਠੀਕ', 'theek', 'fine, right'), ex('ਠੋਡੀ', 'thodi', 'chin')] },
  { glyph: 'ਡ', name: 'ḍaḍḍa', roman: 'ḍaḍḍā', sound: 'd with the tongue curled back', note: 'The dots in the name mean the tongue is curled back. The letter with the same name and no dots is said with the tongue on the teeth.',
    examples: [ex('ਡੱਬਾ', 'dabbaa', 'box'), ex('ਡੰਡਾ', 'dandaa', 'stick'), ex('ਡਾਕ', 'daak', 'post, mail')] },
  { glyph: 'ਢ', name: 'ḍhaḍḍa', roman: 'ḍhaḍḍā', sound: 'curled-back d with a falling tone (tonal)', note: 'The dots in the name mean the tongue is curled back. The letter with the same name and no dots is said with the tongue on the teeth.',
    examples: [ex('ਢੋਲ', 'dhol', 'drum'), ex('ਢਿੱਡ', 'dhidd', 'belly'), ex('ਢੱਕਣ', 'dhakkan', 'lid')] },
  { glyph: 'ਣ', name: 'naana', roman: 'ṇāṇā', sound: 'n with the tongue curled back', note: 'Never starts a word, so the examples have it in the middle.',
    examples: [ex('ਪਾਣੀ', 'paani', 'water'), ex('ਖਾਣਾ', 'khaanaa', 'food'), ex('ਰਾਣੀ', 'raani', 'queen')] },
  // Row 5: tongue on the teeth (dental)
  { glyph: 'ਤ', name: 'tatta', roman: 'tattā', sound: 't with the tongue on the teeth',
    examples: [ex('ਤਾਰਾ', 'taaraa', 'star'), ex('ਤੋਤਾ', 'totaa', 'parrot'), ex('ਤਿੱਤਲੀ', 'tittli', 'butterfly')] },
  { glyph: 'ਥ', name: 'thattha', roman: 'thaththā', sound: 'tooth t with a puff of air',
    examples: [ex('ਥਾਲੀ', 'thaali', 'plate'), ex('ਥੈਲਾ', 'thailaa', 'bag'), ex('ਥੱਲੇ', 'thalle', 'below')] },
  { glyph: 'ਦ', name: 'dadda', roman: 'daddā', sound: 'd with the tongue on the teeth',
    examples: [ex('ਦੁੱਧ', 'duddh', 'milk'), ex('ਦਿਨ', 'din', 'day'), ex('ਦੰਦ', 'dand', 'tooth')] },
  { glyph: 'ਧ', name: 'dhadda', roman: 'dhaddā', sound: 'tooth d with a falling tone (tonal)',
    examples: [ex('ਧੁੱਪ', 'dhupp', 'sunshine'), ex('ਧਰਤੀ', 'dharti', 'earth'), ex('ਧਾਗਾ', 'dhaagaa', 'thread')] },
  { glyph: 'ਨ', name: 'nanna', roman: 'nannā', sound: 'n as in "net"',
    examples: [ex('ਨੱਕ', 'nakk', 'nose'), ex('ਨਦੀ', 'nadi', 'river'), ex('ਨਾਮ', 'naam', 'name')] },
  // Row 6: lips
  { glyph: 'ਪ', name: 'pappa', roman: 'pappā', sound: 'p as in "spin"',
    examples: [ex('ਪੱਤਾ', 'pattaa', 'leaf'), ex('ਪਿੰਡ', 'pind', 'village'), ex('ਪੰਛੀ', 'panchhi', 'bird')] },
  { glyph: 'ਫ', name: 'phappha', roman: 'phapphā', sound: 'ph, a p with a puff of air',
    examples: [ex('ਫੁੱਲ', 'phull', 'flower'), ex('ਫਲ', 'phal', 'fruit'), ex('ਫਿਰ', 'phir', 'again, then')] },
  { glyph: 'ਬ', name: 'babba', roman: 'babbā', sound: 'b as in "bat"',
    examples: [ex('ਬਿੱਲੀ', 'billi', 'cat'), ex('ਬੱਦਲ', 'baddal', 'cloud'), ex('ਬੱਕਰੀ', 'bakkri', 'goat')] },
  { glyph: 'ਭ', name: 'bhabba', roman: 'bhabbā', sound: 'b with a falling tone (tonal)',
    examples: [ex('ਭਰਾ', 'bharaa', 'brother'), ex('ਭੈਣ', 'bhain', 'sister'), ex('ਭਾਂਡਾ', 'bhaandaa', 'pot, dish')] },
  { glyph: 'ਮ', name: 'mamma', roman: 'mammā', sound: 'm as in "moon"',
    examples: [ex('ਮਾਂ', 'maan', 'mother'), ex('ਮੱਖੀ', 'makkhi', 'fly'), ex('ਮੀਂਹ', 'meenh', 'rain')] },
  // Row 7
  { glyph: 'ਯ', name: 'yayya', roman: 'yayyā', sound: 'y as in "yes"',
    examples: [ex('ਯਾਰ', 'yaar', 'friend'), ex('ਯਾਦ', 'yaad', 'memory'), ex('ਯਤਨ', 'yatan', 'effort')] },
  { glyph: 'ਰ', name: 'rara', roman: 'rārā', sound: 'r, a light tapped r',
    examples: [ex('ਰੋਟੀ', 'roti', 'flatbread'), ex('ਰਾਤ', 'raat', 'night'), ex('ਰੁੱਖ', 'rukkh', 'tree')] },
  { glyph: 'ਲ', name: 'lalla', roman: 'lallā', sound: 'l as in "lamp"',
    examples: [ex('ਲਾਲ', 'laal', 'red'), ex('ਲੂਣ', 'loon', 'salt'), ex('ਲੱਤ', 'latt', 'leg')] },
  { glyph: 'ਵ', name: 'vava', roman: 'vāvā', sound: 'v, softly between v and w',
    examples: [ex('ਵਾਲ', 'vaal', 'hair'), ex('ਵੱਡਾ', 'vaddaa', 'big'), ex('ਵੇਲਾ', 'velaa', 'time, moment')] },
  { glyph: 'ੜ', name: 'rarha', roman: 'ṛāṛā', sound: 'rh, a flapped r with the tongue curled back', note: 'Never starts a word, so the examples have it in the middle or end.',
    examples: [ex('ਘੋੜਾ', 'ghorhaa', 'horse'), ex('ਪਹਾੜ', 'pahaarh', 'mountain'), ex('ਕੱਪੜਾ', 'kapprhaa', 'cloth')] },
];

// The name with its dots taken off: ḍaḍḍa and dadda are one to the ear of a beginner, so no question ever offers both.
export const plainName = (name: string) => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Vowel signs (laga matra), shown on ਕ. Mukta (no sign) gives the short "a" in ਕ = "ka".
export const VOWELS: VowelSign[] = [
  { sign: 'ਾ', name: 'kanna', roman: 'aa', sound: 'aa as in "father"', example: ex('ਕਾਰ', 'kaar', 'car') },
  { sign: 'ਿ', name: 'sihari', roman: 'i', sound: 'i as in "sit"', example: ex('ਦਿਲ', 'dil', 'heart') },
  { sign: 'ੀ', name: 'bihari', roman: 'ee', sound: 'ee as in "see"', example: ex('ਤੀਰ', 'teer', 'arrow') },
  { sign: 'ੁ', name: 'aunkar', roman: 'u', sound: 'u as in "put"', example: ex('ਗੁੜ', 'gurh', 'jaggery') },
  { sign: 'ੂ', name: 'dulainkar', roman: 'oo', sound: 'oo as in "moon"', example: ex('ਸੂਈ', 'sooi', 'needle') },
  { sign: 'ੇ', name: 'lavan', roman: 'e', sound: 'e as in "they"', example: ex('ਮੇਜ਼', 'mez', 'table') },
  { sign: 'ੈ', name: 'dulavan', roman: 'ai', sound: 'ai as in "hair"', example: ex('ਪੈਰ', 'pair', 'foot') },
  { sign: 'ੋ', name: 'hora', roman: 'o', sound: 'o as in "go"', example: ex('ਮੋਰ', 'mor', 'peacock') },
  { sign: 'ੌ', name: 'kanaura', roman: 'au', sound: 'au as in "saw"', example: ex('ਕੌਣ', 'kaun', 'who') },
];

// The plain sound of each letter with the short "a" left off, for sound and syllable games (ਕ + ਾ = "kaa").
// Dots mark the tongue-curled-back letters, so ਟ "ṭ" and ਤ "t" stay apart; games never offer two letters
// whose sounds match once the dots are removed.
export const BASE_SOUND: Record<string, string> = {
  'ੳ': 'u', 'ਅ': 'a', 'ੲ': 'i', 'ਸ': 's', 'ਹ': 'h',
  'ਕ': 'k', 'ਖ': 'kh', 'ਗ': 'g', 'ਘ': 'gh', 'ਙ': 'ng',
  'ਚ': 'ch', 'ਛ': 'chh', 'ਜ': 'j', 'ਝ': 'jh', 'ਞ': 'ny',
  'ਟ': 'ṭ', 'ਠ': 'ṭh', 'ਡ': 'ḍ', 'ਢ': 'ḍh', 'ਣ': 'ṇ',
  'ਤ': 't', 'ਥ': 'th', 'ਦ': 'd', 'ਧ': 'dh', 'ਨ': 'n',
  'ਪ': 'p', 'ਫ': 'ph', 'ਬ': 'b', 'ਭ': 'bh', 'ਮ': 'm',
  'ਯ': 'y', 'ਰ': 'r', 'ਲ': 'l', 'ਵ': 'v', 'ੜ': 'ṛ',
};

// Signs beyond the vowel signs: nasal marks, the doubling mark, joined (subscript) letters and the dot at the foot.
// `shown` puts the sign on a letter so it can be seen; `mark` is the sign itself for checking words.
export type Sign = { id: string; name: string; mark: string; shown: string; what: string; examples: Example[] };
export const SIGNS: Sign[] = [
  { id: 'bindi', name: 'bindi', mark: 'ਂ', shown: 'ਕਾਂ', what: 'A dot at the top right that makes the vowel nasal (through the nose).',
    examples: [ex('ਮਾਂ', 'maan', 'mother'), ex('ਗਾਂ', 'gaan', 'cow'), ex('ਮੀਂਹ', 'meenh', 'rain')] },
  { id: 'tippi', name: 'tippi', mark: 'ੰ', shown: 'ਕੰ', what: 'A small curve on top that adds an n or m sound.',
    examples: [ex('ਅੰਬ', 'amb', 'mango'), ex('ਚੰਨ', 'chann', 'moon'), ex('ਪੰਜ', 'panj', 'five')] },
  { id: 'adhak', name: 'adhak', mark: 'ੱ', shown: 'ਕੱ', what: 'A small mark on top that doubles the next letter: say it twice as firmly.',
    examples: [ex('ਬਿੱਲੀ', 'billi', 'cat'), ex('ਹੱਥ', 'hatth', 'hand'), ex('ਦੁੱਧ', 'duddh', 'milk')] },
  { id: 'pairin-rara', name: 'pairin rara', mark: '੍ਰ', shown: 'ਪ੍ਰ', what: 'A small r joined under a letter, so the two sounds run together, as in "pr".',
    examples: [ex('ਪ੍ਰੀਤ', 'preet', 'love, affection'), ex('ਪ੍ਰਸ਼ਾਦ', 'parshaad', 'blessed food'), ex('ਸ੍ਰੀ', 'sri', 'a title of respect')] },
  { id: 'pairin-haha', name: 'pairin haha', mark: '੍ਹ', shown: 'ੜ੍ਹ', what: 'A small h joined under a letter. It gives the word a tone rather than a clear h sound.',
    examples: [ex('ਪੜ੍ਹਨਾ', 'parhhnaa', 'to read'), ex('ਕੱਲ੍ਹ', 'kallh', 'yesterday, tomorrow'), ex('ਖੋਲ੍ਹੋ', 'kholhho', 'open (please)')] },
  { id: 'pairin-vava', name: 'pairin vava', mark: '੍ਵ', shown: 'ਸ੍ਵ', what: 'A small v joined under a letter. Rare today; found mostly in older and formal words.',
    examples: [ex('ਸ੍ਵਰ', 'svar', 'vowel, musical note')] },
  { id: 'nukta', name: 'pair bindi', mark: '਼', shown: 'ਸ਼', what: 'A dot at the foot of a letter changes its sound: ਸ s becomes ਸ਼ sh, ਜ j becomes ਜ਼ z, ਫ ph becomes ਫ਼ f.',
    examples: [ex('ਸ਼ੇਰ', 'sher', 'lion'), ex('ਜ਼ਮੀਨ', 'zameen', 'land'), ex('ਕਾਗ਼ਜ਼', 'kaagaz', 'paper')] },
];

// Letters with the dot at the foot (pair bindi), used in borrowed words. Shown with the signs, not in the 35-letter grid.
export const NUKTA_LETTERS: Letter[] = [
  { glyph: 'ਸ਼', name: 'sassa pair bindi', roman: 'shashshā', sound: 'sh as in "shoe"', examples: [ex('ਸ਼ੇਰ', 'sher', 'lion'), ex('ਸ਼ਹਿਰ', 'shehar', 'city')] },
  { glyph: 'ਖ਼', name: 'khakha pair bindi', roman: 'k͟hak͟hk͟hā', sound: 'kh from the back of the throat', examples: [ex('ਖ਼ੁਸ਼', 'khush', 'happy'), ex('ਖ਼ਬਰ', 'khabar', 'news')] },
  { glyph: 'ਗ਼', name: 'gagga pair bindi', roman: 'ġaġġā', sound: 'a soft g from the back of the throat', examples: [ex('ਬਾਗ਼', 'baag', 'garden'), ex('ਕਾਗ਼ਜ਼', 'kaagaz', 'paper')] },
  { glyph: 'ਜ਼', name: 'jajja pair bindi', roman: 'zazzā', sound: 'z as in "zoo"', examples: [ex('ਜ਼ਮੀਨ', 'zameen', 'land'), ex('ਮੇਜ਼', 'mez', 'table')] },
  { glyph: 'ਫ਼', name: 'phappha pair bindi', roman: 'faffā', sound: 'f as in "fan"', examples: [ex('ਬਰਫ਼', 'baraf', 'snow, ice'), ex('ਹਫ਼ਤਾ', 'haftaa', 'week')] },
  { glyph: 'ਲ਼', name: 'lalla pair bindi', roman: 'ḷaḷḷā', sound: 'l with the tongue curled back', note: 'Not used by every writer; many write ਲ instead.', examples: [] },
];
