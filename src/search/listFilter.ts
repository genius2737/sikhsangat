// Search inside one long list (feat_list_search, off by default): Sehaj Paath, Amrit Keertan and News. Every typed word
// must be somewhere in the row's own words; Gurbani text is only read, never changed. Run: npm run test:list-search
export const LIST_SEARCH_FLAG = 'list_search';

export function listMatches(query: string, ...fields: (string | undefined)[]): boolean {
  const hay = fields.filter(Boolean).join(' ').toLocaleLowerCase();
  return query.trim().toLocaleLowerCase().split(/\s+/).every((word) => hay.includes(word));
}

// Sehaj Paath: a number is an Ang (the recording that reads it), in English or Gurmukhi digits; words match the name.
export function angTrackMatches(query: string, track: { original_name: string; angFrom: number; angTo: number }): boolean {
  const digits = query.trim().replace(/[੦-੯]/g, (d) => String(d.charCodeAt(0) - 0x0a66));
  if (!/^\d{1,4}$/.test(digits)) return listMatches(query, track.original_name);
  const ang = Number(digits);
  return ang >= track.angFrom && ang <= track.angTo;
}
