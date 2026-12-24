// A calendar date in the page's language. The names of the days and months are written here because a browser or phone
// without Punjabi or Hindi date data answers in English, so a Punjabi page showed "Thursday, 24 December 2026".
// The months are the ones the Seva page already shows (src/points/strings.ts). Pure: tested in Node.
const NAMES = {
  pa: {
    days: ['ਐਤਵਾਰ', 'ਸੋਮਵਾਰ', 'ਮੰਗਲਵਾਰ', 'ਬੁੱਧਵਾਰ', 'ਵੀਰਵਾਰ', 'ਸ਼ੁੱਕਰਵਾਰ', 'ਸ਼ਨਿੱਚਰਵਾਰ'],
    months: ['ਜਨਵਰੀ', 'ਫ਼ਰਵਰੀ', 'ਮਾਰਚ', 'ਅਪ੍ਰੈਲ', 'ਮਈ', 'ਜੂਨ', 'ਜੁਲਾਈ', 'ਅਗਸਤ', 'ਸਤੰਬਰ', 'ਅਕਤੂਬਰ', 'ਨਵੰਬਰ', 'ਦਸੰਬਰ'],
  },
  hi: {
    days: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
    months: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्तूबर', 'नवंबर', 'दिसंबर'],
  },
} as const;

export type Parts = { weekday?: boolean; year?: boolean };
// y, m (1 to 12) and d are read as a calendar date, never shifted by the phone's time zone. `locale`: "pa-IN", "hi-IN",
// another locale, or undefined for the phone's own (src/chrome/useChrome.ts dateLocale).
export function dateIn(d: { y: number; m: number; d: number }, locale: string | undefined, parts: Parts = {}): string {
  const at = new Date(Date.UTC(d.y, d.m - 1, d.d, 12));
  const names = NAMES[(locale ?? '').slice(0, 2) as 'pa' | 'hi'];
  if (names) return `${parts.weekday ? names.days[at.getUTCDay()] + ', ' : ''}${d.d} ${names.months[d.m - 1]}${parts.year ? ' ' + d.y : ''}`;
  return at.toLocaleDateString(locale, { ...(parts.weekday ? { weekday: 'long' } : {}), day: 'numeric', month: 'long', ...(parts.year ? { year: 'numeric' } : {}), timeZone: 'UTC' });
}

// The locale for a page whose own language chips say `lang`. English is the phone's own way of writing it (24 December or
// December 24) when the phone is in English, and plain English when it is not.
export function pageLocale(lang: string, own = Intl.DateTimeFormat().resolvedOptions().locale): string | undefined {
  return lang === 'en' ? (/^en\b/i.test(own) ? undefined : 'en-IN') : `${lang}-IN`;
}
