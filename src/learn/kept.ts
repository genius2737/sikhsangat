// The app asks the server for its lists again every five minutes (and once more a moment after it is opened), and gets new copies
// of the same words. A round is made from them, so a new copy with the same words must not make the round anew: the question
// on screen changed in the middle of being answered. The same lists give back the same object.
export function keepSame<T>(make: (...lists: any[]) => T) {
  let last: { key: string; made: T } | null = null;
  return (...lists: unknown[]): T => {
    const key = JSON.stringify(lists);
    if (last?.key !== key) last = { key, made: make(...lists) };
    return last.made;
  };
}
