// The calm view's word test for the server, so an alert never brings a headline that the person's own News list leaves out
// (backend/alerts.js). A copy of the same part of src/news/logic.ts: this server runs on Node versions that cannot read
// TypeScript. Change it there and copy it here; src/news/logic.test.mjs fails while the two differ.
'use strict';
const alt = (words) => words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
const PARTY_EN = /\b(elections?|polls?|by-?polls?|bypolls?|voters?|votes?|voting|manifesto|candidates?|political|politics|bjp|congress|akali dal|shiromani akali|lok sabha|rajya sabha|vidhan sabha|slams?|hits out|lashes out|attacks? (the )?(govt|government|centre))\b/i;
const PARTY_CAPS = /\b(SAD|AAP|INC|NDA)\b/; // capitals only: "sad news" is not the party
const PARTY_IN = new RegExp(alt([
  'ਚੋਣ', 'ਵੋਟ', 'ਪਾਰਟੀ', 'ਭਾਜਪਾ', 'ਕਾਂਗਰਸ', 'ਆਮ ਆਦਮੀ ਪਾਰਟੀ', 'ਅਕਾਲੀ ਦਲ', 'ਵਿਧਾਨ ਸਭਾ', 'ਲੋਕ ਸਭਾ', 'ਰਾਜ ਸਭਾ', 'ਵਿਰੋਧੀ ਧਿਰ', 'ਸਿਆਸ',
  'चुनाव', 'वोट', 'पार्टी', 'भाजपा', 'कांग्रेस', 'आम आदमी पार्टी', 'अकाली दल', 'विधानसभा', 'लोकसभा', 'राज्यसभा', 'विपक्ष', 'सियास', 'राजनीति',
]));
const OFFICE_EN = /\b(ministers?|chief minister|mlas?|parliament|parliamentary|cabinet)\b/i;
const OFFICE_CAPS = /\b(CM|MPs?)\b/;
const OFFICE_IN = new RegExp(alt(['ਮੰਤਰੀ', 'ਵਿਧਾਇਕ', 'ਸੰਸਦ', 'मंत्री', 'विधायक', 'सांसद', 'संसद']));
const COMMUNITY_EN = /\b(gurdwaras?|gurudwaras?|gurpurab|gurpurb|prakash purab|nagar kirtan|kirtan|langar|seva|sewa|sevadars?|sewadars?|ardas|samagam|vaisakhi|baisakhi|bandi chhor|hola mohalla|anand karaj|gatka|dastar|turbans?|sangat|gurbani|akhand path|sehaj path|amrit sanchar|gurmat|heritage|history|shaheedi|sakhi|volunteers?|charity|relief|blood donation|scholarships?|youth camp|culture|cultural|festival)\b/i;
const COMMUNITY_IN = new RegExp(alt([
  'ਗੁਰਦੁਆਰ', 'ਗੁਰਪੁਰਬ', 'ਪ੍ਰਕਾਸ਼ ਪੁਰਬ', 'ਨਗਰ ਕੀਰਤਨ', 'ਕੀਰਤਨ', 'ਲੰਗਰ', 'ਸੇਵਾ', 'ਅਰਦਾਸ', 'ਸਮਾਗਮ', 'ਵਿਸਾਖੀ', 'ਬੰਦੀ ਛੋੜ', 'ਹੋਲਾ ਮਹੱਲਾ', 'ਆਨੰਦ ਕਾਰਜ', 'ਅਨੰਦ ਕਾਰਜ',
  'ਗੱਤਕਾ', 'ਦਸਤਾਰ', 'ਸੰਗਤ', 'ਗੁਰਬਾਣੀ', 'ਅਖੰਡ ਪਾਠ', 'ਸਹਿਜ ਪਾਠ', 'ਅੰਮ੍ਰਿਤ ਸੰਚਾਰ', 'ਗੁਰਮਤਿ', 'ਸ਼ਹੀਦੀ', 'ਵਿਰਾਸਤ', 'ਇਤਿਹਾਸ',
  'गुरुद्वारा', 'गुरद्वारा', 'गुरपर्व', 'प्रकाश पर्व', 'नगर कीर्तन', 'कीर्तन', 'लंगर', 'सेवा', 'अरदास', 'समागम', 'बैसाखी', 'बंदी छोड़', 'होला मोहल्ला', 'आनंद कारज',
  'गतका', 'दस्तार', 'संगत', 'गुरबाणी', 'अखंड पाठ', 'सहज पाठ', 'शहीदी', 'विरासत', 'इतिहास',
]));
// The Takhts and their Jathedars: their statements and edicts are Sikh community news, whoever they name.
const TAKHT_EN = /\b(akal takht|takhts?|jathedars?|panj pyar[ea]s?|tankhai?yas?|tankhah|hukamnamas? (issued|from)|edict)\b/i;
const TAKHT_IN = new RegExp(alt([
  'ਅਕਾਲ ਤਖ਼ਤ', 'ਅਕਾਲ ਤਖਤ', 'ਤਖ਼ਤ ਸ੍ਰੀ', 'ਤਖਤ ਸ੍ਰੀ', 'ਤਖ਼ਤ ਸਾਹਿਬ', 'ਤਖਤ ਸਾਹਿਬ', 'ਜਥੇਦਾਰ', 'ਪੰਜ ਪਿਆਰੇ', 'ਤਨਖਾਹੀਆ', 'ਤਨਖ਼ਾਹੀਆ',
  'अकाल तख्त', 'अकाल तख़्त', 'तख्त श्री', 'तख़्त श्री', 'तख्त साहिब', 'तख़्त साहिब', 'जत्थेदार', 'पंज प्यारे', 'तनखैया', 'तनखाहिया',
]));
// The bodies that run the Gurdwaras, and their own elections: the SGPC, the DSGMC and HSGMC, a Gurdwara committee.
const BODY_EN = /\b(sgpc|dsgmc|hsgmc|shiromani (gurdwara parbandhak )?committee|gurdwara (committees?|bod(y|ies)|commission|elections?|polls?|act|management)|sikh gurdwaras? (act|commission|elections?))\b/i;
const BODY_IN = new RegExp(alt([
  'ਸ਼੍ਰੋਮਣੀ ਕਮੇਟੀ', 'ਸ਼੍ਰੋਮਣੀ ਗੁਰਦੁਆਰਾ ਪ੍ਰਬੰਧਕ ਕਮੇਟੀ', 'ਐਸਜੀਪੀਸੀ', 'ਗੁਰਦੁਆਰਾ ਕਮੇਟੀ', 'ਗੁਰਦੁਆਰਾ ਚੋਣ',
  'शिरोमणि कमेटी', 'शिरोमणि गुरुद्वारा प्रबंधक कमेटी', 'एसजीपीसी', 'गुरुद्वारा कमेटी', 'गुरुद्वारा चुनाव',
]));
// State and national elections: party politics even beside a Sikh institution.
const STATE_POLL_EN = /\b(lok sabha|rajya sabha|vidhan sabha|assembly (polls?|elections?|seats?|bypolls?)|by-?polls?|seat[- ]sharing|manifesto)\b/i;
const STATE_POLL_IN = new RegExp(alt(['ਵਿਧਾਨ ਸਭਾ', 'ਲੋਕ ਸਭਾ', 'ਰਾਜ ਸਭਾ', 'ਜ਼ਿਮਨੀ ਚੋਣ', 'ਚੋਣ ਮਨੋਰਥ', 'विधानसभा', 'लोकसभा', 'राज्यसभा', 'उपचुनाव', 'घोषणापत्र']));
// A party named, and a party fighting: "Akali Dal slams AAP government over SGPC polls".
const PARTY_NAME_EN = /\b(bjp|congress|akali dal|shiromani akali|aam aadmi|party|parties)\b/i;
const PARTY_NAME_CAPS = /\b(SAD|AAP|INC|NDA)\b/;
const PARTY_NAME_IN = new RegExp(alt(['ਪਾਰਟੀ', 'ਭਾਜਪਾ', 'ਕਾਂਗਰਸ', 'ਅਕਾਲੀ ਦਲ', 'पार्टी', 'भाजपा', 'कांग्रेस', 'अकाली दल']));
const FIGHT_EN = /\b(slams?|hits? out|lash(es)? out|attacks? (the )?(govt|government|centre|party|opposition|rivals?)|trade charges|war of words|spar|alliance|candidates?)\b/i;
const FIGHT_IN = new RegExp(alt(['ਨਿਸ਼ਾਨਾ', 'ਘੇਰਿਆ', 'ਗੱਠਜੋੜ', 'ਉਮੀਦਵਾਰ', 'ਦੂਸ਼ਣਬਾਜ਼ੀ', 'निशाना', 'घेरा', 'गठबंधन', 'उम्मीदवार', 'आरोप-प्रत्यारोप']));
// Violence, crime and separatism (M36, 24 December 2026: "Khalistan Link" and "Punjab Under Siege" stood in the calm
// view). 'harsh' headlines are left out of the calm view as party politics is; the paper itself is not judged.
//   SEPARATISM  left out always, also beside a Sikh institution
//   CRIME       left out, except a Sikh institution's own word on it ("Akal Takht condemns attacks on Sikhs abroad") and a
//               remembrance ("Samagam remembers those killed in 1984")
//   TROUBLE     softer words (police, drugs, protest): left out only when the headline is not about community life
// NATIVE CHECK NEEDED for the Punjabi and Hindi words, as above.
const SEPARATISM_EN = /\b(khalistan\w*|separatis\w*|secession\w*|sikhs for justice|pannu?n|referendum|insurgen\w*)\b/i;
const SEPARATISM_CAPS = /\bSFJ\b/;
const SEPARATISM_IN = new RegExp(alt(['ਖ਼ਾਲਿਸਤਾਨ', 'ਖਾਲਿਸਤਾਨ', 'ਵੱਖਵਾਦ', 'ਰੈਫਰੈਂਡਮ', 'ਰੈਫਰੰਡਮ', 'खालिस्तान', 'ख़ालिस्तान', 'अलगाववाद', 'जनमत संग्रह', 'रेफरेंडम']));
const CRIME_EN = /\b(kill(s|ed|er|ers|ing|ings)?|murder\w*|shot dead|shoot(s|ing|ings|out)?|gun(men|man|fire|shots?|s)|opens? fire|gang(s|ster|sters|war)?|terror\w*|militan(t|ts|cy)|extremis[mt]s?|bomb(s|ed|ing|ings)?|blasts?|grenades?|explosi(on|ons|ve|ves)|stabb(ed|ing)|assault(s|ed)?|attack(s|ed|er|ers)?|riots?|violen(t|ce)|assassinat\w*|encounter|kidnap\w*|abduct\w*|extortion|rap(e|ed|ist)|lynch\w*|under siege|siege|death threats?|hate crimes?|beheaded|dead body|suicide)\b/i;
const CRIME_IN = new RegExp(alt([
  'ਕਤਲ', 'ਗੋਲੀ', 'ਗੋਲੀਆਂ', 'ਗੈਂਗਸਟਰ', 'ਅੱਤਵਾਦ', 'ਅਤਿਵਾਦ', 'ਖਾੜਕੂ', 'ਬੰਬ', 'ਧਮਾਕਾ', 'ਗ੍ਰਨੇਡ', 'ਹਮਲਾ', 'ਹਿੰਸਾ', 'ਦੰਗੇ', 'ਅਗਵਾ', 'ਫਿਰੌਤੀ', 'ਬਲਾਤਕਾਰ', 'ਐਨਕਾਊਂਟਰ', 'ਖ਼ੁਦਕੁਸ਼ੀ', 'ਖੁਦਕੁਸ਼ੀ',
  'हत्या', 'गोली', 'गोलीबारी', 'गैंगस्टर', 'आतंक', 'उग्रवाद', 'चरमपंथ', 'बम', 'धमाका', 'विस्फोट', 'ग्रेनेड', 'हमला', 'हिंसा', 'दंगा', 'दंगे', 'अपहरण', 'फिरौती', 'बलात्कार', 'दुष्कर्म', 'एनकाउंटर', 'आत्महत्या',
]).split('|').map((w) => `(?:^|[^\\p{L}\\p{M}])${w}`).join('|'), 'u'); // the start of a word: ਬੰਬ, not a part of a longer one
const TROUBLE_EN = /\b(police|arrest(s|ed)?|custody|jail(s|ed)?|prison(er|ers)?|accused|raid(s|ed)?|smuggl\w*|heroin|drugs?|weapons?|pistols?|protest(s|ers)?|clash(es|ed)?|threat(s|ens|ened)?|radical(s|ised|ized)?|conspiracy|probe|crime|criminals?|court|chargesheet)\b/i;
const TROUBLE_CAPS = /\b(FIR|NIA|ISI|UAPA|NSA|CBI)\b/;
const TROUBLE_IN = new RegExp(alt(['ਪੁਲਿਸ', 'ਪੁਲੀਸ', 'ਗ੍ਰਿਫ਼ਤਾਰ', 'ਗ੍ਰਿਫਤਾਰ', 'ਜੇਲ੍ਹ', 'ਹੈਰੋਇਨ', 'ਨਸ਼ਾ ਤਸਕਰ', 'ਤਸਕਰ', 'ਹਥਿਆਰ', 'ਧਮਕੀ', 'ਮੁਕੱਦਮਾ', 'पुलिस', 'गिरफ्तार', 'गिरफ़्तार', 'जेल', 'हेरोइन', 'तस्कर', 'हथियार', 'धमकी', 'मुकदमा']));
const REMEMBER_EN = /\b(remember\w*|remembrance|commemorat\w*|tributes?|memorials?|anniversary|martyr\w*|shaheed\w*|1984|condemn\w*|appeals?|urges?|helpline|relief)\b/i;
const REMEMBER_IN = new RegExp(alt(['ਸ਼ਰਧਾਂਜਲੀ', 'ਬਰਸੀ', 'ਯਾਦ', 'ਸ਼ਹੀਦ', 'ਨਿੰਦਾ', 'ਨਿਖੇਧੀ', 'ਅਪੀਲ', 'श्रद्धांजलि', 'बरसी', 'याद', 'शहीद', 'निंदा', 'अपील']));
const any = (t, ...rs) => rs.some((r) => r.test(t));
// Whether a headline is about violence, crime or separatism (see the words above).
function isHarsh(title) {
  const t = String(title || '').normalize('NFC');
  if (any(t, SEPARATISM_EN, SEPARATISM_CAPS, SEPARATISM_IN)) return true;
  const sikhBody = any(t, TAKHT_EN, TAKHT_IN, BODY_EN, BODY_IN), community = any(t, COMMUNITY_EN, COMMUNITY_IN);
  if (any(t, CRIME_EN, CRIME_IN)) return !((sikhBody || community) && any(t, REMEMBER_EN, REMEMBER_IN));
  return any(t, TROUBLE_EN, TROUBLE_CAPS, TROUBLE_IN) && !sikhBody && !community;
}
function calmKind(title) {
  const t = String(title || '').normalize('NFC');
  if (isHarsh(t)) return 'harsh';
  // A Sikh institution: community news unless the headline is about state politics or a party fighting.
  const takht = any(t, TAKHT_EN, TAKHT_IN), body = any(t, BODY_EN, BODY_IN);
  if (takht || body) {
    if (any(t, STATE_POLL_EN, STATE_POLL_IN)) return 'political';
    if (body && !takht && any(t, PARTY_NAME_EN, PARTY_NAME_CAPS, PARTY_NAME_IN) && any(t, FIGHT_EN, FIGHT_IN)) return 'political';
    return 'community';
  }
  if (PARTY_EN.test(t) || PARTY_CAPS.test(t) || PARTY_IN.test(t)) return 'political';
  if (COMMUNITY_EN.test(t) || COMMUNITY_IN.test(t)) return 'community';
  if (OFFICE_EN.test(t) || OFFICE_CAPS.test(t) || OFFICE_IN.test(t)) return 'political';
  return 'general';
}
const leftOut = (k) => k === 'political' || k === 'harsh';
// By source as well (M36): a paper most of whose headlines just now are politics or crime. Its other headlines are often
// the same stories in words the lists miss, so the calm view keeps only its community news. Worked out from the headlines
// themselves each time, so no paper is marked for good; the owner's own items never count.
const HEAVY_MIN = 4;
function heavySources(items) {
  const by = new Map();
  for (const i of items) {
    if (i.own) continue;
    const c = by.get(i.source) ?? { all: 0, out: 0 };
    c.all++; if (leftOut(calmKind(i.title))) c.out++;
    by.set(i.source, c);
  }
  return new Set([...by].filter(([, c]) => c.all >= HEAVY_MIN && c.out * 2 >= c.all).map(([id]) => id));
}
// The calm view of a list: headlines about party politics, crime, violence and separatism left out (the owner's own items
// always stay), and how many. `all`: the whole list the sources are judged by, when `items` is one topic of it.
function calmList(items, calm, all = items) {
  if (!calm) return { items, hidden: 0 };
  const heavy = heavySources(all);
  const kept = items.filter((i) => { if (i.own) return true; const k = calmKind(i.title); return !leftOut(k) && !(k === 'general' && heavy.has(i.source)); });
  return { items: kept, hidden: items.length - kept.length };
}

module.exports = { calmKind, isHarsh, heavySources, calmList };
