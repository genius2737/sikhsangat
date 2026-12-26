// The places, people and years of our own history pages, a line at a time, in the app language. The words themselves are in
// src/chrome/ownPageNames.ts, which only a Punjabi or Hindi reader loads (src/words/words.ts), so nothing here imports it.
// Pure, so Node can test it (src/review/names.test.mjs).
type Tr = (en: string, values?: Record<string, string | number>) => string;
/** "Amritsar, Punjab": the whole line where it has one, else each part; a part with no line stays as it is typed. */
export function placeIn(ct: Tr, place: string): string {
  const whole = ct(place);
  return whole !== place ? whole : place.split(', ').map((p) => ct(p)).join(', ');
}
/** "Guru Ram Das Ji and Guru Arjan Dev Ji", each by its own line. */
export function peopleIn(ct: Tr, who: string): string {
  const whole = ct(who), two = who.split(' and ');
  return whole !== who || two.length !== 2 ? whole : ct('{a} and {b}', { a: ct(two[0]), b: ct(two[1]) });
}
/** "died 1704 or 1705 (sources differ)", "1506 to 1631": the years kept, the words around them in the app language. */
export function yearsIn(ct: Tr, years: string): string {
  const whole = ct(years);
  if (whole !== years) return whole;
  const n: string[] = [];
  const line = years.replace(/\b\d{4}\b/g, (y) => { n.push(y); return n.length === 1 ? '{n}' : '{m}'; });
  return n.length > 2 ? years : ct(line, { n: n[0] ?? '', m: n[1] ?? '' });
}
