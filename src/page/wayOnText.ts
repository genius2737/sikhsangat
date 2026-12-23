// Words of the way on from a screen that has nothing else to offer (a switched-off screen, a link to something that is
// not there): src/page/WayOn.tsx. Pure, no imports, so src/page/wayOn.test.mjs runs it in Node.
// The Punjabi and Hindi below are NEW and have NOT been read by a native speaker: docs/NATIVE-READER-LIST.md.
export type WayLang = 'en' | 'pa' | 'hi';

export const WAY_TEXT = {
  home: { en: 'Go to Home', pa: 'ਮੁੱਖ ਪੰਨੇ ਤੇ ਜਾਓ', hi: 'होम पेज पर जाएँ' },
  off: { en: 'This part of the app is not switched on.', pa: 'ਐਪ ਦਾ ਇਹ ਹਿੱਸਾ ਚਾਲੂ ਨਹੀਂ ਹੈ।', hi: 'ऐप का यह हिस्सा चालू नहीं है।' },
} as const;

export type WayKey = keyof typeof WAY_TEXT;

/** The words in `lang`; English when the language is not one of the three. */
export function wayText(key: WayKey, lang: string): string {
  const row = WAY_TEXT[key];
  return (row as Record<string, string>)[lang] ?? row.en;
}
