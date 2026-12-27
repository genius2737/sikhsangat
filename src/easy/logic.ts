// Easy mode: a short Home for first-time and elder users. Each person's own choice (C1, 24 Dec 2026: Settings, Text size and
// appearance, and the welcome tour; `easyMode` in src/settings.ts), off until they pick it. The server's switch
// feat_easy_mode no longer changes anybody's Home: on, it replaced everyone's, with no way back. Pure logic, no React, so it can
// be tested on its own. Every row opens a screen that already exists; nothing here is new content.
import type { Lang } from '../onboarding/logic';

export type EasyId = 'hukamnama' | 'continue' | 'nitnem' | 'kirtan' | 'saved' | 'gurdwaras' | 'search' | 'settings' | 'more';
export type EasyItem = { id: EasyId; icon: string; href: string };

// The greeting at the top, in English: EasyHome passes it through ct() (src/chrome/strings.ts has Punjabi and Hindi),
// the same words Home uses.
export const greetingFor = (hour: number) => (hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');

// At most this many rows (the 8 shortcuts and Everything else), so the page never becomes a second menu.
export const EASY_MAX = 9;

type Input = {
  on: (flag: string) => boolean; // the feature switches (useContent().on)
  hasApi: boolean; // the server address is set (kirtan library needs it)
  lastBaniId?: number | null; // the bani read most recently, if any
};

// Plain order of an ordinary day: today's message, the morning bani, kirtan, then what is kept, then finding things.
// A row whose feature is switched off is left out, never greyed.
export function easyItems({ on, hasApi, lastBaniId }: Input): EasyItem[] {
  const out: EasyItem[] = [];
  if (on('hukamnama')) out.push({ id: 'hukamnama', icon: 'sunny', href: '/hukamnama' });
  if (on('nitnem')) {
    // One tap back to the bani being read; the list of all banis is the next row.
    if (lastBaniId != null) out.push({ id: 'continue', icon: 'bookmark', href: `/bani/${lastBaniId}` });
    out.push({ id: 'nitnem', icon: 'book', href: '/nitnem' });
  }
  if (on('listen')) out.push({ id: 'kirtan', icon: 'musical-notes', href: '/listen' });
  else if (on('kirtan_library') && hasApi) out.push({ id: 'kirtan', icon: 'musical-notes', href: '/kirtan-library' });
  out.push({ id: 'saved', icon: 'heart', href: '/favorites' });
  if (on('gurdwaras')) out.push({ id: 'gurdwaras', icon: 'location', href: '/gurdwaras' });
  if (on('search')) out.push({ id: 'search', icon: 'search', href: '/search' });
  out.push({ id: 'settings', icon: 'settings', href: '/settings' });
  out.push({ id: 'more', icon: 'grid', href: '/more' });
  return out.slice(0, EASY_MAX);
}

// The words. Punjabi and Hindi: NOT yet checked by a native reader (flagged in notes\107-user-friendly-pass.md).
type Words = { title: string; detail: string };
export const EASY_TEXT: Record<EasyId | 'hello', Record<Lang, Words>> = {
  hello: {
    en: { title: 'What would you like to do?', detail: 'Tap one big button.' },
    pa: { title: 'ਤੁਸੀਂ ਕੀ ਕਰਨਾ ਚਾਹੋਗੇ?', detail: 'ਇੱਕ ਵੱਡੇ ਬਟਨ ਨੂੰ ਦਬਾਓ।' },
    hi: { title: 'आप क्या करना चाहेंगे?', detail: 'एक बड़े बटन को दबाएँ।' },
  },
  hukamnama: {
    en: { title: "Today's Hukamnama", detail: 'Read the message of the day' },
    pa: { title: 'ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ', detail: 'ਅੱਜ ਦਾ ਸੁਨੇਹਾ ਪੜ੍ਹੋ' },
    hi: { title: 'आज का हुकमनामा', detail: 'आज का संदेश पढ़ें' },
  },
  continue: {
    en: { title: 'Continue reading', detail: '' },
    pa: { title: 'ਪੜ੍ਹਨਾ ਜਾਰੀ ਰੱਖੋ', detail: '' },
    hi: { title: 'पढ़ना जारी रखें', detail: '' },
  },
  nitnem: {
    en: { title: 'Nitnem', detail: 'Japji Sahib, Rehras, Sohila and more' },
    pa: { title: 'ਨਿਤਨੇਮ', detail: 'ਜਪੁਜੀ ਸਾਹਿਬ, ਰਹਰਾਸ, ਸੋਹਿਲਾ ਅਤੇ ਹੋਰ' },
    hi: { title: 'नितनेम', detail: 'जपुजी साहिब, रहरास, सोहिला और अन्य' },
  },
  kirtan: {
    en: { title: 'Listen to kirtan', detail: 'Press play on a recording' },
    pa: { title: 'ਕੀਰਤਨ ਸੁਣੋ', detail: 'ਰਿਕਾਰਡਿੰਗ ਚਲਾਓ' },
    hi: { title: 'कीर्तन सुनें', detail: 'रिकॉर्डिंग चलाएँ' },
  },
  saved: {
    en: { title: 'Saved', detail: 'Everything you saved' },
    pa: { title: 'ਸੰਭਾਲੇ ਹੋਏ', detail: 'ਤੁਹਾਡਾ ਸੰਭਾਲਿਆ ਸਭ ਕੁਝ' },
    hi: { title: 'सहेजे गए', detail: 'आपका सहेजा हुआ सब कुछ' },
  },
  gurdwaras: {
    en: { title: 'Find a Gurdwara', detail: 'Gurdwaras near you' },
    pa: { title: 'ਗੁਰਦੁਆਰਾ ਲੱਭੋ', detail: 'ਤੁਹਾਡੇ ਨੇੜੇ ਦੇ ਗੁਰਦੁਆਰੇ' },
    hi: { title: 'गुरुद्वारा खोजें', detail: 'आपके पास के गुरुद्वारे' },
  },
  search: {
    en: { title: 'Search', detail: 'Find a bani, shabad or kirtan' },
    pa: { title: 'ਖੋਜ', detail: 'ਬਾਣੀ, ਸ਼ਬਦ ਜਾਂ ਕੀਰਤਨ ਲੱਭੋ' },
    hi: { title: 'खोज', detail: 'बाणी, शबद या कीर्तन खोजें' },
  },
  settings: {
    en: { title: 'Text size and language', detail: 'Make the words bigger, change language' },
    pa: { title: 'ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ ਅਤੇ ਭਾਸ਼ਾ', detail: 'ਅੱਖਰ ਵੱਡੇ ਕਰੋ, ਭਾਸ਼ਾ ਬਦਲੋ' },
    hi: { title: 'अक्षरों का आकार और भाषा', detail: 'अक्षर बड़े करें, भाषा बदलें' },
  },
  more: {
    en: { title: 'Everything else', detail: 'All sections of the app' },
    pa: { title: 'ਹੋਰ ਸਭ ਕੁਝ', detail: 'ਐਪ ਦੇ ਸਾਰੇ ਭਾਗ' },
    hi: { title: 'बाकी सब कुछ', detail: 'ऐप के सभी भाग' },
  },
};

// The choice itself: the switch in Settings and in the tour, and the way back at the foot of Easy Home. DRAFTS too.
export const EASY_CHOICE: Record<Lang, Words & { full: string; now: string; back: string }> = {
  en: { title: 'Easy mode', detail: 'A short Home with a few big buttons. You can change it any time in Settings.', full: 'Show the full Home', now: 'This is the full Home', back: 'To bring the big buttons back: Settings, Text size and appearance, Easy mode.' },
  pa: { title: 'ਸੌਖਾ ਮੋਡ', detail: 'ਕੁਝ ਵੱਡੇ ਬਟਨਾਂ ਵਾਲਾ ਛੋਟਾ ਮੁੱਖ ਪੰਨਾ। ਇਸਨੂੰ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਕਦੇ ਵੀ ਬਦਲ ਸਕਦੇ ਹੋ।', full: 'ਪੂਰਾ ਮੁੱਖ ਪੰਨਾ ਵਿਖਾਓ', now: 'ਇਹ ਪੂਰਾ ਮੁੱਖ ਪੰਨਾ ਹੈ', back: 'ਵੱਡੇ ਬਟਨ ਵਾਪਸ ਲਿਆਉਣ ਲਈ: ਸੈਟਿੰਗਾਂ, ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ ਅਤੇ ਦਿੱਖ, ਸੌਖਾ ਮੋਡ।' },
  hi: { title: 'आसान मोड', detail: 'कुछ बड़े बटनों वाला छोटा होम पेज। इसे सेटिंग्स में कभी भी बदल सकते हैं।', full: 'पूरा होम पेज दिखाएँ', now: 'यह पूरा होम पेज है', back: 'बड़े बटन वापस लाने के लिए: सेटिंग्स, अक्षरों का आकार और रूप-रंग, आसान मोड।' },
};

export const easyText = (id: EasyId | 'hello', lang: Lang): Words => EASY_TEXT[id][lang] ?? EASY_TEXT[id].en;
