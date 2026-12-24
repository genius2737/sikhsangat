// The languages this browser is set to, first choice first (see phoneLang.ts).
export function phoneLanguages(): string[] {
  if (typeof navigator === 'undefined') return [];
  return [...(navigator.languages ?? []), navigator.language].filter((x) => typeof x === 'string' && x);
}
