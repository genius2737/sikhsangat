// Punjabi and Sikh Professionals (feat_professionals): the words in Punjabi, English and Hindi, and the rules the form checks
// before it sends. The server checks everything again (backend/professionals.js). No Punjabi or Hindi line was read by a native
// reader yet: every one is a draft (docs/PROFESSIONALS.md).
export type Lang = 'en' | 'pa' | 'hi';
export type L3 = { en: string; pa: string; hi: string };
export type Profession = { id: string; en: string; pa: string; hi: string };
export type Person = { id: string; name: string; profession: string; city: string; experience: number; languages: string[]; phone?: string };
export type City = { name: string; count: number };

export const WORDS: Record<string, L3> = {
  title: { en: 'Punjabi and Sikh Professionals', pa: 'ਪੰਜਾਬੀ ਅਤੇ ਸਿੱਖ ਪੇਸ਼ੇਵਰ', hi: 'पंजाबी और सिख पेशेवर' },
  detail: { en: 'Advocates, doctors, accountants and more', pa: 'ਵਕੀਲ, ਡਾਕਟਰ, ਅਕਾਊਂਟੈਂਟ ਅਤੇ ਹੋਰ', hi: 'वकील, डॉक्टर, अकाउंटेंट और अन्य' },
  intro: { en: 'Find a Punjabi or Sikh professional by profession and city. Everyone listed has been looked at by us before showing, but we do not check their work or their papers. Please ask for their registration yourself.', pa: 'ਪੇਸ਼ੇ ਅਤੇ ਸ਼ਹਿਰ ਨਾਲ ਪੰਜਾਬੀ ਜਾਂ ਸਿੱਖ ਪੇਸ਼ੇਵਰ ਲੱਭੋ। ਦਿਖਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਹਰ ਨਾਂ ਸਾਡੇ ਵੱਲੋਂ ਵੇਖਿਆ ਜਾਂਦਾ ਹੈ, ਪਰ ਅਸੀਂ ਉਨ੍ਹਾਂ ਦੇ ਕੰਮ ਜਾਂ ਕਾਗਜ਼ਾਂ ਦੀ ਪੜਤਾਲ ਨਹੀਂ ਕਰਦੇ। ਕਿਰਪਾ ਕਰਕੇ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਆਪ ਪੁੱਛੋ।', hi: 'पेशे और शहर से पंजाबी या सिख पेशेवर खोजें। दिखाने से पहले हर नाम हम देखते हैं, पर उनके काम या कागज़ों की जाँच नहीं करते। कृपया रजिस्ट्रेशन खुद पूछें।' },
  search: { en: 'Search by name', pa: 'ਨਾਂ ਨਾਲ ਲੱਭੋ', hi: 'नाम से खोजें' },
  anyProfession: { en: 'All professions', pa: 'ਸਾਰੇ ਪੇਸ਼ੇ', hi: 'सभी पेशे' },
  anyCity: { en: 'All cities', pa: 'ਸਾਰੇ ਸ਼ਹਿਰ', hi: 'सभी शहर' },
  city: { en: 'City', pa: 'ਸ਼ਹਿਰ', hi: 'शहर' },
  profession: { en: 'Profession', pa: 'ਪੇਸ਼ਾ', hi: 'पेशा' },
  none: { en: 'Nobody is listed here yet.', pa: 'ਇੱਥੇ ਅਜੇ ਕੋਈ ਨਹੀਂ ਹੈ।', hi: 'यहाँ अभी कोई नहीं है।' },
  failed: { en: 'The list could not be read. Check the internet and try again.', pa: 'ਸੂਚੀ ਪੜ੍ਹੀ ਨਹੀਂ ਜਾ ਸਕੀ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'सूची पढ़ी नहीं जा सकी। इंटरनेट देखें और फिर कोशिश करें।' },
  retry: { en: 'Try again', pa: 'ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ', hi: 'फिर कोशिश करें' },
  years: { en: 'years of experience', pa: 'ਸਾਲ ਦਾ ਤਜਰਬਾ', hi: 'साल का अनुभव' },
  speaks: { en: 'Languages', pa: 'ਭਾਸ਼ਾਵਾਂ', hi: 'भाषाएँ' },
  copy: { en: 'Copy the number', pa: 'ਨੰਬਰ ਕਾਪੀ ਕਰੋ', hi: 'नंबर कॉपी करें' },
  copied: { en: 'Copied', pa: 'ਕਾਪੀ ਹੋ ਗਿਆ', hi: 'कॉपी हो गया' },
  showPhone: { en: 'Show phone', pa: 'ਫ਼ੋਨ ਵੇਖੋ', hi: 'फ़ोन देखें' },
  list: { en: 'List myself', pa: 'ਆਪਣਾ ਨਾਂ ਦਰਜ ਕਰੋ', hi: 'अपना नाम दर्ज करें' },
  registerTitle: { en: 'List myself', pa: 'ਆਪਣਾ ਨਾਂ ਦਰਜ ਕਰੋ', hi: 'अपना नाम दर्ज करें' },
  registerIntro: { en: 'Nothing is shown until we have looked at it. Your registration number is only for us to check and is never shown to anyone.', pa: 'ਸਾਡੇ ਵੇਖਣ ਤੋਂ ਪਹਿਲਾਂ ਕੁਝ ਵੀ ਨਹੀਂ ਦਿਖਾਇਆ ਜਾਂਦਾ। ਤੁਹਾਡਾ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰਬਰ ਸਿਰਫ਼ ਸਾਡੀ ਜਾਂਚ ਲਈ ਹੈ ਅਤੇ ਕਿਸੇ ਨੂੰ ਨਹੀਂ ਦਿਖਾਇਆ ਜਾਂਦਾ।', hi: 'हमारे देखने से पहले कुछ भी नहीं दिखाया जाता। आपका रजिस्ट्रेशन नंबर केवल हमारी जाँच के लिए है और किसी को नहीं दिखाया जाता।' },
  name: { en: 'Full name', pa: 'ਪੂਰਾ ਨਾਂ', hi: 'पूरा नाम' },
  experience: { en: 'Years of experience', pa: 'ਤਜਰਬੇ ਦੇ ਸਾਲ', hi: 'अनुभव के साल' },
  phone: { en: 'Phone number', pa: 'ਫ਼ੋਨ ਨੰਬਰ', hi: 'फ़ोन नंबर' },
  registration: { en: 'Registration number (bar council, medical council, ICAI and so on)', pa: 'ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰਬਰ (ਬਾਰ ਕੌਂਸਲ, ਮੈਡੀਕਲ ਕੌਂਸਲ, ICAI ਆਦਿ)', hi: 'रजिस्ट्रेशन नंबर (बार काउंसिल, मेडिकल काउंसिल, ICAI आदि)' },
  consent: { en: 'I agree that my name, profession, city, experience, languages and phone number can be seen by everyone who opens this list.', pa: 'ਮੈਂ ਮੰਨਦਾ/ਮੰਨਦੀ ਹਾਂ ਕਿ ਮੇਰਾ ਨਾਂ, ਪੇਸ਼ਾ, ਸ਼ਹਿਰ, ਤਜਰਬਾ, ਭਾਸ਼ਾਵਾਂ ਅਤੇ ਫ਼ੋਨ ਨੰਬਰ ਸਭ ਨੂੰ ਦਿਖਾਏ ਜਾਣ।', hi: 'मैं मानता/मानती हूँ कि मेरा नाम, पेशा, शहर, अनुभव, भाषाएँ और फ़ोन नंबर सबको दिखाए जाएँ।' },
  send: { en: 'Send', pa: 'ਭੇਜੋ', hi: 'भेजें' },
  sending: { en: 'Sending', pa: 'ਭੇਜ ਰਹੇ ਹਾਂ', hi: 'भेज रहे हैं' },
  thanks: { en: 'Thank you. Your details are with us and will be checked before anyone sees them.', pa: 'ਧੰਨਵਾਦ। ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਸਾਡੇ ਕੋਲ ਹੈ ਅਤੇ ਕਿਸੇ ਨੂੰ ਦਿਖਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਜਾਂਚੀ ਜਾਵੇਗੀ।', hi: 'धन्यवाद। आपकी जानकारी हमारे पास है और किसी को दिखाने से पहले जाँची जाएगी।' },
  sendFailed: { en: 'It could not be sent. Check the details and the internet, then try again.', pa: 'ਭੇਜੀ ਨਹੀਂ ਜਾ ਸਕੀ। ਜਾਣਕਾਰੀ ਅਤੇ ਇੰਟਰਨੈੱਟ ਵੇਖ ਕੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'भेजी नहीं जा सकी। जानकारी और इंटरनेट देखकर फिर कोशिश करें।' },
  needAll: { en: 'Please fill in every box and choose a profession and a language.', pa: 'ਕਿਰਪਾ ਕਰਕੇ ਹਰ ਖ਼ਾਨਾ ਭਰੋ ਅਤੇ ਪੇਸ਼ਾ ਤੇ ਭਾਸ਼ਾ ਚੁਣੋ।', hi: 'कृपया हर खाना भरें और पेशा तथा भाषा चुनें।' },
  off: { en: 'This section is not switched on yet.', pa: 'ਇਹ ਭਾਗ ਅਜੇ ਚਾਲੂ ਨਹੀਂ ਹੈ।', hi: 'यह भाग अभी चालू नहीं है।' },
  noServer: { en: 'This needs the internet.', pa: 'ਇਸ ਲਈ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ।', hi: 'इसके लिए इंटरनेट चाहिए।' },
};
export const LANGUAGES: Profession[] = [
  { id: 'pa', en: 'Punjabi', pa: 'ਪੰਜਾਬੀ', hi: 'पंजाबी' }, { id: 'en', en: 'English', pa: 'ਅੰਗਰੇਜ਼ੀ', hi: 'अंग्रेज़ी' },
  { id: 'hi', en: 'Hindi', pa: 'ਹਿੰਦੀ', hi: 'हिंदी' }, { id: 'ur', en: 'Urdu', pa: 'ਉਰਦੂ', hi: 'उर्दू' },
];
export const w = (k: keyof typeof WORDS | string, lang: Lang) => (WORDS[k] ? WORDS[k][lang] || WORDS[k].en : k);
export const nameIn = (x: L3, lang: Lang) => (lang === 'en' ? x.en : x[lang] || x.en);
export const listPath = (f: { profession?: string; city?: string; q?: string; offset?: number }) => {
  const p = new URLSearchParams();
  if (f.profession) p.set('profession', f.profession);
  if (f.city) p.set('city', f.city);
  if (f.q) p.set('q', f.q.trim().slice(0, 80));
  if (f.offset) p.set('offset', String(f.offset));
  const s = p.toString();
  return `/api/professionals/list${s ? '?' + s : ''}`;
};
export type Draft = { name: string; profession: string; city: string; experience: string; languages: string[]; phone: string; registration: string; consent: boolean };
export const emptyDraft = (): Draft => ({ name: '', profession: '', city: '', experience: '', languages: ['pa'], phone: '', registration: '', consent: false });
// The same rules as the server, so a mistake is told before sending. The server still checks.
export const draftProblem = (d: Draft): string => {
  if (d.name.trim().length < 2 || d.city.trim().length < 2 || !d.profession || !d.languages.length || d.registration.trim().length < 3) return 'needAll';
  const exp = Number(d.experience);
  if (d.experience.trim() === '' || !Number.isInteger(exp) || exp < 0 || exp > 70) return 'needAll';
  if (!/^\+?\d{7,15}$/.test(d.phone.replace(/[\s\-().]/g, ''))) return 'needAll';
  return d.consent ? '' : 'needAll';
};
export const payload = (d: Draft) => ({ ...d, name: d.name.trim(), city: d.city.trim(), registration: d.registration.trim(), experience: Number(d.experience) });
export const parseList = (j: any): { items: Person[]; total: number; cities: City[] } => ({
  items: Array.isArray(j?.items) ? j.items.filter((x: any) => x && typeof x.id === 'string' && typeof x.name === 'string').map((x: any) => ({ id: x.id, name: String(x.name), profession: String(x.profession), city: String(x.city), experience: Number(x.experience) || 0, languages: Array.isArray(x.languages) ? x.languages.map(String) : [] })) : [],
  total: Number(j?.total) || 0,
  cities: Array.isArray(j?.cities) ? j.cities.filter((c: any) => c && typeof c.name === 'string').map((c: any) => ({ name: String(c.name), count: Number(c.count) || 0 })) : [],
});
