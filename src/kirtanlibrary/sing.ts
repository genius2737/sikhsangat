// Sing Kirtan (More > Sing Kirtan, app/kirtan-karaoke.tsx): the words of the section that brings the kirtan karaoke and
// its sing-along tools together, in the three app languages. Pure, so it runs under plain Node tests
// (src/kirtanlibrary/sing.test.mjs). The Punjabi and Hindi words are not yet read by a native speaker.
import type { Lang } from './logic';

export const SING_TITLE = 'Sing Kirtan';

type Words = {
  title: string; tile: string; pick: string; what: string; lines: string; turns: string; slow: string; record: string;
  tune: string; log: string; all: string; tuneOnly: string; tuneBadge: string; tunePending: string; noTune: string;
};

export const SING: Record<Lang, Words> = {
  en: {
    title: SING_TITLE, tile: 'Sing along with the ragi, karaoke style',
    pick: 'Pick a recording below to sing along. The lines light up as they are sung.',
    what: 'What you can do',
    lines: 'Follow the lit line as the ragi sings it.',
    turns: 'Sing after the ragi: each line pauses for you to sing it back.',
    slow: 'Slow it down to 75% or 90% to learn the tune; the pitch stays the same.',
    record: 'Record yourself over the kirtan and hear it back.',
    tune: 'Tune guide: see the ragi\'s notes and your own note as you sing.',
    log: 'Your practice is kept on this phone.',
    all: 'All', tuneOnly: 'With tune guide', tuneBadge: 'Tune guide',
    tunePending: 'The tune guide shows on recordings marked Tune guide; more are added as their tunes are measured.',
    noTune: 'The tune guide is still being prepared for these recordings. Everything else here works now.',
  },
  pa: {
    title: 'ਕੀਰਤਨ ਗਾਓ', tile: 'ਰਾਗੀ ਸਿੰਘਾਂ ਨਾਲ ਗਾਓ, ਕਰਾਓਕੇ ਵਾਂਗ',
    pick: 'ਨਾਲ ਗਾਉਣ ਲਈ ਹੇਠਾਂ ਕੋਈ ਰਿਕਾਰਡਿੰਗ ਚੁਣੋ। ਗਾਈ ਜਾ ਰਹੀ ਪੰਗਤੀ ਨਾਲ-ਨਾਲ ਚਮਕਦੀ ਹੈ।',
    what: 'ਤੁਸੀਂ ਕੀ ਕਰ ਸਕਦੇ ਹੋ',
    lines: 'ਰਾਗੀ ਜੋ ਪੰਗਤੀ ਗਾ ਰਹੇ ਹਨ, ਉਹ ਚਮਕਦੀ ਹੈ।',
    turns: 'ਰਾਗੀ ਤੋਂ ਬਾਅਦ ਗਾਓ: ਹਰ ਪੰਗਤੀ ਤੋਂ ਬਾਅਦ ਤੁਹਾਡੀ ਵਾਰੀ ਲਈ ਰੁਕਦਾ ਹੈ।',
    slow: 'ਧੁਨ ਸਿੱਖਣ ਲਈ 75% ਜਾਂ 90% ਹੌਲੀ ਕਰੋ; ਸੁਰ ਉਹੀ ਰਹਿੰਦੀ ਹੈ।',
    record: 'ਕੀਰਤਨ ਨਾਲ ਆਪਣੀ ਆਵਾਜ਼ ਰਿਕਾਰਡ ਕਰੋ ਅਤੇ ਸੁਣੋ।',
    tune: 'ਧੁਨ ਗਾਈਡ: ਗਾਉਂਦੇ ਸਮੇਂ ਰਾਗੀ ਦੇ ਸੁਰ ਅਤੇ ਆਪਣਾ ਸੁਰ ਵੇਖੋ।',
    log: 'ਤੁਹਾਡਾ ਅਭਿਆਸ ਇਸ ਫ਼ੋਨ ਤੇ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ।',
    all: 'ਸਾਰੀਆਂ', tuneOnly: 'ਧੁਨ ਗਾਈਡ ਵਾਲੀਆਂ', tuneBadge: 'ਧੁਨ ਗਾਈਡ',
    tunePending: 'ਧੁਨ ਗਾਈਡ "ਧੁਨ ਗਾਈਡ" ਵਾਲੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਤੇ ਦਿਸਦੀ ਹੈ; ਧੁਨ ਮਾਪੀ ਜਾਣ ਤੇ ਹੋਰ ਜੁੜਦੀਆਂ ਹਨ।',
    noTune: 'ਇਹਨਾਂ ਰਿਕਾਰਡਿੰਗਾਂ ਲਈ ਧੁਨ ਗਾਈਡ ਅਜੇ ਤਿਆਰ ਹੋ ਰਹੀ ਹੈ। ਬਾਕੀ ਸਭ ਕੁਝ ਹੁਣੇ ਕੰਮ ਕਰਦਾ ਹੈ।',
  },
  hi: {
    title: 'कीर्तन गाएँ', tile: 'रागी जी के साथ गाएँ, कराओके की तरह',
    pick: 'साथ गाने के लिए नीचे कोई रिकॉर्डिंग चुनें। गाई जा रही पंक्ति साथ-साथ चमकती है।',
    what: 'आप क्या कर सकते हैं',
    lines: 'रागी जो पंक्ति गा रहे हैं, वह चमकती है।',
    turns: 'रागी के बाद गाएँ: हर पंक्ति के बाद आपकी बारी के लिए रुकता है।',
    slow: 'धुन सीखने के लिए 75% या 90% धीमा करें; सुर वही रहता है।',
    record: 'कीर्तन के साथ अपनी आवाज़ रिकॉर्ड करें और सुनें।',
    tune: 'धुन गाइड: गाते समय रागी के सुर और अपना सुर देखें।',
    log: 'आपका अभ्यास इस फ़ोन पर रखा जाता है।',
    all: 'सभी', tuneOnly: 'धुन गाइड वाली', tuneBadge: 'धुन गाइड',
    tunePending: 'धुन गाइड "धुन गाइड" वाली रिकॉर्डिंग पर दिखती है; धुन मापी जाने पर और जुड़ती हैं।',
    noTune: 'इन रिकॉर्डिंग के लिए धुन गाइड अभी तैयार हो रही है। बाकी सब अभी काम करता है।',
  },
};
export const sing = (lang: Lang): Words => SING[lang] ?? SING.en;

// The lines of "What you can do", only for the tools that are switched on (a tool that is off is never promised).
export function whatYouCanDo(w: Words, on: (flag: string) => boolean): string[] {
  return [w.lines, on('sing_turns') ? w.turns : '', on('sing_slow') ? w.slow : '', w.record, on('sing_guide') ? w.tune : '', on('sing_log') ? w.log : ''].filter(Boolean);
}
