// Sing Kirtan (More > Sing Kirtan, app/kirtan-karaoke.tsx): the words of the section that brings the kirtan karaoke and
// its sing-along tools together, in the three app languages. Pure, so it runs under plain Node tests
// (src/kirtanlibrary/sing.test.mjs). The Punjabi and Hindi words are not yet read by a native speaker.
// Owner, 20 Dec 2026: start with a sample of 2 or 3 kirtans made fully ready (tune guide included), then the rest. So
// while the tune guide is on, Sing Kirtan lists only the recordings whose tune is ready: the sample, until more are made.
import type { Lang } from './logic';
import { SING_TITLE } from './singTitle.ts';

export { SING_TITLE };

type Words = {
  title: string; pick: string; what: string; lines: string; score: string; turns: string; slow: string; record: string;
  tune: string; music: string; log: string; ready: string; samplePending: string; openLibrary: string;
};

export const SING: Record<Lang, Words> = {
  en: {
    title: SING_TITLE,
    pick: 'Pick a recording below to sing it: the music plays, and the words fill in time as you sing.',
    what: 'What you can do',
    lines: 'Each word goes bold the moment the ragi sings it, line by line, repeats and all.',
    score: 'Get a rating for every line and a score and grade for the whole kirtan.',
    turns: 'Sing after the ragi: each line pauses for you to sing it back.',
    slow: 'Slow it down to 75% or 90% to learn the tune; the pitch stays the same.',
    record: 'Record yourself over the kirtan and hear it back.',
    tune: 'Tune guide: see the ragi\'s notes and your own note as you sing.',
    music: 'Music only: sing over the harmonium and tabla without the ragi\'s voice.',
    log: 'Your practice is kept on this phone.',
    ready: 'Ready to sing',
    samplePending: 'The first recordings are being prepared with their tune guide, a few at a time. Until then, every recording with lit lines is in the Kirtan library under Karaoke only.',
    openLibrary: 'Open the Kirtan library',
  },
  pa: {
    title: 'ਕੀਰਤਨ ਗਾਓ',
    pick: 'ਗਾਉਣ ਲਈ ਹੇਠਾਂ ਕੋਈ ਰਿਕਾਰਡਿੰਗ ਚੁਣੋ: ਸੰਗੀਤ ਵੱਜਦਾ ਹੈ, ਅਤੇ ਤੁਹਾਡੇ ਗਾਉਂਦਿਆਂ ਸ਼ਬਦ ਸਮੇਂ ਨਾਲ ਭਰਦੇ ਜਾਂਦੇ ਹਨ।',
    what: 'ਤੁਸੀਂ ਕੀ ਕਰ ਸਕਦੇ ਹੋ',
    lines: 'ਰਾਗੀ ਜਿਸ ਪਲ ਸ਼ਬਦ ਗਾਉਂਦੇ ਹਨ, ਉਹ ਸ਼ਬਦ ਉਸੇ ਪਲ ਗੂੜ੍ਹਾ ਹੋ ਜਾਂਦਾ ਹੈ, ਪੰਗਤੀ-ਦਰ-ਪੰਗਤੀ, ਦੁਹਰਾਓ ਸਮੇਤ।',
    score: 'ਹਰ ਪੰਗਤੀ ਦੀ ਰੇਟਿੰਗ, ਅਤੇ ਪੂਰੇ ਕੀਰਤਨ ਦਾ ਸਕੋਰ ਅਤੇ ਗ੍ਰੇਡ ਪਾਓ।',
    turns: 'ਰਾਗੀ ਤੋਂ ਬਾਅਦ ਗਾਓ: ਹਰ ਪੰਗਤੀ ਤੋਂ ਬਾਅਦ ਤੁਹਾਡੀ ਵਾਰੀ ਲਈ ਰੁਕਦਾ ਹੈ।',
    slow: 'ਧੁਨ ਸਿੱਖਣ ਲਈ 75% ਜਾਂ 90% ਹੌਲੀ ਕਰੋ; ਸੁਰ ਉਹੀ ਰਹਿੰਦੀ ਹੈ।',
    record: 'ਕੀਰਤਨ ਨਾਲ ਆਪਣੀ ਆਵਾਜ਼ ਰਿਕਾਰਡ ਕਰੋ ਅਤੇ ਸੁਣੋ।',
    tune: 'ਧੁਨ ਗਾਈਡ: ਗਾਉਂਦੇ ਸਮੇਂ ਰਾਗੀ ਦੇ ਸੁਰ ਅਤੇ ਆਪਣਾ ਸੁਰ ਵੇਖੋ।',
    music: 'ਸਿਰਫ਼ ਸੰਗੀਤ: ਰਾਗੀ ਦੀ ਆਵਾਜ਼ ਤੋਂ ਬਿਨਾਂ ਹਾਰਮੋਨੀਅਮ ਅਤੇ ਤਬਲੇ ਨਾਲ ਗਾਓ।',
    log: 'ਤੁਹਾਡਾ ਅਭਿਆਸ ਇਸ ਫ਼ੋਨ ਤੇ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ।',
    ready: 'ਗਾਉਣ ਲਈ ਤਿਆਰ',
    samplePending: 'ਪਹਿਲੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਧੁਨ ਗਾਈਡ ਨਾਲ ਤਿਆਰ ਕੀਤੀਆਂ ਜਾ ਰਹੀਆਂ ਹਨ, ਥੋੜ੍ਹੀਆਂ-ਥੋੜ੍ਹੀਆਂ। ਤਦ ਤੱਕ, ਚਮਕਦੀਆਂ ਪੰਗਤੀਆਂ ਵਾਲੀ ਹਰ ਰਿਕਾਰਡਿੰਗ ਕੀਰਤਨ ਲਾਇਬ੍ਰੇਰੀ ਵਿੱਚ "ਸਿਰਫ਼ ਕਰਾਓਕੇ" ਹੇਠ ਹੈ।',
    openLibrary: 'ਕੀਰਤਨ ਲਾਇਬ੍ਰੇਰੀ ਖੋਲ੍ਹੋ',
  },
  hi: {
    title: 'कीर्तन गाएँ',
    pick: 'गाने के लिए नीचे कोई रिकॉर्डिंग चुनें: संगीत बजता है, और आपके गाते हुए शब्द समय के साथ भरते जाते हैं।',
    what: 'आप क्या कर सकते हैं',
    lines: 'रागी जिस पल शब्द गाते हैं, वह शब्द उसी पल गहरा हो जाता है, पंक्ति-दर-पंक्ति, दोहराव समेत।',
    score: 'हर पंक्ति की रेटिंग, और पूरे कीर्तन का स्कोर और ग्रेड पाएँ।',
    turns: 'रागी के बाद गाएँ: हर पंक्ति के बाद आपकी बारी के लिए रुकता है।',
    slow: 'धुन सीखने के लिए 75% या 90% धीमा करें; सुर वही रहता है।',
    record: 'कीर्तन के साथ अपनी आवाज़ रिकॉर्ड करें और सुनें।',
    tune: 'धुन गाइड: गाते समय रागी के सुर और अपना सुर देखें।',
    music: 'सिर्फ़ संगीत: रागी की आवाज़ के बिना हारमोनियम और तबले के साथ गाएँ।',
    log: 'आपका अभ्यास इस फ़ोन पर रखा जाता है।',
    ready: 'गाने के लिए तैयार',
    samplePending: 'पहली रिकॉर्डिंग धुन गाइड के साथ तैयार की जा रही हैं, थोड़ी-थोड़ी। तब तक, चमकती पंक्तियों वाली हर रिकॉर्डिंग कीर्तन लाइब्रेरी में "सिर्फ़ कराओके" के नीचे है।',
    openLibrary: 'कीर्तन लाइब्रेरी खोलें',
  },
};
export const sing = (lang: Lang): Words => SING[lang] ?? SING.en;

// The lines of "What you can do", only for the tools that are switched on and usable now: the tune guide only once at
// least one recording has its tune measured (tunes), Music only once one has its music-only track (backings), so
// nothing is promised that no recording can do yet.
export function whatYouCanDo(w: Words, on: (flag: string) => boolean, tunes = 0, backings = 0): string[] {
  return [w.lines, w.score, on('sing_turns') ? w.turns : '', on('sing_slow') ? w.slow : '', w.record, on('sing_guide') && tunes > 0 ? w.tune : '',
    on('sing_backing') && backings > 0 ? w.music : '', on('sing_log') ? w.log : ''].filter(Boolean);
}
