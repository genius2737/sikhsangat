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

// The short names, for a small label ("Thu, 24 December") and for one letter under a bar.
const SHORT = {
  pa: { short: ['ਐਤ', 'ਸੋਮ', 'ਮੰਗਲ', 'ਬੁੱਧ', 'ਵੀਰ', 'ਸ਼ੁੱਕਰ', 'ਸ਼ਨਿੱਚਰ'], narrow: ['ਐ', 'ਸੋ', 'ਮੰ', 'ਬੁੱ', 'ਵੀ', 'ਸ਼ੁੱ', 'ਸ਼'] },
  hi: { short: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'], narrow: ['र', 'सो', 'मं', 'बु', 'गु', 'शु', 'श'] },
} as const;

export type Parts = { weekday?: boolean; year?: boolean };
// y, m (1 to 12) and d are read as a calendar date, never shifted by the phone's time zone. `locale`: "pa-IN", "hi-IN",
// another locale, or undefined for English (pageLocale below; src/chrome/useChrome.ts dateLocale).
export function dateIn(d: { y: number; m: number; d: number }, locale: string | undefined, parts: Parts = {}): string {
  const at = new Date(Date.UTC(d.y, d.m - 1, d.d, 12));
  const names = NAMES[(locale ?? '').slice(0, 2) as 'pa' | 'hi'];
  if (names) return `${parts.weekday ? names.days[at.getUTCDay()] + ', ' : ''}${d.d} ${names.months[d.m - 1]}${parts.year ? ' ' + d.y : ''}`;
  return at.toLocaleDateString(locale ?? pageLocale('en'), { ...(parts.weekday ? { weekday: 'long' } : {}), day: 'numeric', month: 'long', ...(parts.year ? { year: 'numeric' } : {}), timeZone: 'UTC' });
}

// The same for a Date read in the phone's own time zone, with the options of toLocaleDateString: in Punjabi and Hindi always
// the day before the month ("26 ਦਸੰਬਰ", as on the Seva page), never "ਦਸੰਬਰ 26" or English where the phone has no such dates.
export function localDate(d: Date, locale: string | undefined, o: { weekday?: 'long' | 'short' | 'narrow'; day?: 'numeric'; month?: 'long' | 'short'; year?: 'numeric' } = { day: 'numeric', month: 'long' }): string {
  const lang = (locale ?? '').slice(0, 2) as 'pa' | 'hi', names = NAMES[lang];
  if (!names) return d.toLocaleDateString(locale ?? pageLocale('en'), o);
  const day = o.weekday === 'long' ? names.days[d.getDay()] : o.weekday ? SHORT[lang][o.weekday][d.getDay()] : '';
  return [day, [o.day && d.getDate(), o.month && names.months[d.getMonth()], o.year && d.getFullYear()].filter(Boolean).join(' ')].filter(Boolean).join(', ');
}

// "16 Dec 2026" or "Oct 2020" (a day or month written in one of our lists) in the page's language; any other text is left as it is.
const EN_MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
export function writtenDate(text: string, lang: string): string {
  const m = /^(?:(\d{1,2}) )?([A-Z][a-z]{2,8}) (\d{4})$/.exec(text), i = m ? EN_MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) : -1;
  return m && i >= 0 && (lang === 'pa' || lang === 'hi') ? `${m[1] ? m[1] + ' ' : ''}${NAMES[lang].months[i]} ${m[3]}` : text;
}

// The locale for a page whose own language chips say `lang`. English is the phone's own way of writing it (24 December or
// December 24) when the phone is in English, and plain English when it is not.
export function pageLocale(lang: string, own = Intl.DateTimeFormat().resolvedOptions().locale): string | undefined {
  return lang === 'en' ? (/^en\b/i.test(own) ? undefined : 'en-IN') : `${lang}-IN`;
}
