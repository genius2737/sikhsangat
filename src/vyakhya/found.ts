// Katha recordings for the Katha page's own search box (critique M54): its rows are orators and collections, so words
// such as "nanak" met none of the recordings themselves. A listed vyakhya recording is searched by its title, its
// speaker, its source, the bani or raag it explains, and the folder names its source keeps it in (Gurmat Veechar names
// whose Bani a folder explains). Nothing is guessed: every word comes from the row or from its address.
// Plain TypeScript with no React Native imports, so `npm run test:vyakhya` can load it in Node.
import { playsInApp, sectionOf, type VyakhyaItem } from './logic.ts';

const folders = (url: string) => {
  const path = url.replace(/^https:\/\/[^/]+/i, '').replace(/[?#].*$/, '').replace(/\.\w{2,4}$/, '');
  let s = path;
  try { s = decodeURIComponent(path); } catch { /* an address with a stray % stays as it is */ }
  return s.replace(/[/._()-]+/g, ' ').replace(/\s+/g, ' ').trim();
};
export function kathaText(it: VyakhyaItem, baniName: (id: number) => string = () => ''): string {
  const about = it.baniId != null ? baniName(it.baniId) : it.angFrom != null && it.angTo != null && it.angTo - it.angFrom < 100 ? sectionOf(it.angFrom)?.title ?? '' : '';
  return [it.title, it.speaker, it.source, about, folders(it.url)].filter(Boolean).join(' ');
}
// The recordings that play in the app, one row each (a recording listed for two banis is one recording).
export function kathaRecordings(items: VyakhyaItem[]): VyakhyaItem[] {
  const seen = new Set<string>();
  return items.filter((i) => playsInApp(i) && !seen.has(i.url) && !!seen.add(i.url));
}
