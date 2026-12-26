// The name and line of the Professionals tile in More. Apart from the rest of the words (logic.ts), which load with the screens
// (docs/WEB-START.md): More is in the website's first script.
export type Lang = 'en' | 'pa' | 'hi';
export type L3 = { en: string; pa: string; hi: string };
export const NAME = {
  title: { en: 'Punjabi and Sikh Professionals', pa: 'ਪੰਜਾਬੀ ਅਤੇ ਸਿੱਖ ਪੇਸ਼ੇਵਰ', hi: 'पंजाबी और सिख पेशेवर' },
  detail: { en: 'Advocates, doctors, accountants and more', pa: 'ਵਕੀਲ, ਡਾਕਟਰ, ਅਕਾਊਂਟੈਂਟ ਅਤੇ ਹੋਰ', hi: 'वकील, डॉक्टर, अकाउंटेंट और अन्य' },
} satisfies Record<string, L3>;
