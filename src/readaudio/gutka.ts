// Playing on inside a gutka: the list of banis a bani was opened from, kept in its address.
// The banis of a list as they stand in it, from the address (?gutka=2,4,6), each once; fewer than two is no gutka.
export function gutkaIds(raw: unknown): number[] {
  const s = Array.isArray(raw) ? raw[0] : raw;
  const ids = typeof s === 'string' ? [...new Set(s.split(',').map(Number).filter((n) => Number.isInteger(n) && n > 0 && n < 1000))].slice(0, 120) : [];
  return ids.length > 1 ? ids : [];
}
export const gutkaParam = (ids: readonly number[] | null | undefined) => (ids && ids.length > 1 ? { gutka: ids.join(',') } : {});

