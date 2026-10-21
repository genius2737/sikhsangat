// Gurmukhi letters (painti, the 35-letter order) and vowel signs.
// Names use simple English spelling; `roman` adds diacritics so letters that
// share a plain name (e.g. ਡ / ਦ "dadda") can still be told apart.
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
export type VowelSign = { sign: string; name: string; sound: string; example: Example };

const ex = (word: string, roman: string, meaning: string): Example => ({ word, roman, meaning });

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
    examples: [ex('ਘਰ', 'ghar', 'home'), ex('ਘੜੀ', 'ghaṛi', 'clock, watch'), ex('ਘਾਹ', 'ghaah', 'grass')] },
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
  { glyph: 'ਠ', name: 'thattha', roman: 'ṭhaṭhṭhā', sound: 'curled-back t with a puff of air',
    examples: [ex('ਠੰਢ', 'thandh', 'cold weather'), ex('ਠੀਕ', 'theek', 'fine, right'), ex('ਠੋਡੀ', 'thodi', 'chin')] },
  { glyph: 'ਡ', name: 'dadda', roman: 'ḍaḍḍā', sound: 'd with the tongue curled back',
    examples: [ex('ਡੱਬਾ', 'dabbaa', 'box'), ex('ਡੰਡਾ', 'dandaa', 'stick'), ex('ਡਾਕ', 'daak', 'post, mail')] },
  { glyph: 'ਢ', name: 'dhadda', roman: 'ḍhaḍḍā', sound: 'curled-back d with a falling tone (tonal)',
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

// Vowel signs (laga matra), shown on ਕ. Mukta (no sign) gives the short "a" in ਕ = "ka".
export const VOWELS: VowelSign[] = [
  { sign: 'ਾ', name: 'kanna', sound: 'aa as in "father"', example: ex('ਕਾਰ', 'kaar', 'car') },
  { sign: 'ਿ', name: 'sihari', sound: 'i as in "sit"', example: ex('ਦਿਲ', 'dil', 'heart') },
  { sign: 'ੀ', name: 'bihari', sound: 'ee as in "see"', example: ex('ਤੀਰ', 'teer', 'arrow') },
  { sign: 'ੁ', name: 'aunkar', sound: 'u as in "put"', example: ex('ਗੁੜ', 'gurh', 'jaggery') },
  { sign: 'ੂ', name: 'dulainkar', sound: 'oo as in "moon"', example: ex('ਸੂਈ', 'sooi', 'needle') },
  { sign: 'ੇ', name: 'lavan', sound: 'e as in "they"', example: ex('ਮੇਜ਼', 'mez', 'table') },
  { sign: 'ੈ', name: 'dulavan', sound: 'ai as in "hair"', example: ex('ਪੈਰ', 'pair', 'foot') },
  { sign: 'ੋ', name: 'hora', sound: 'o as in "go"', example: ex('ਮੋਰ', 'mor', 'peacock') },
  { sign: 'ੌ', name: 'kanaura', sound: 'au as in "saw"', example: ex('ਕੌਣ', 'kaun', 'who') },
];
