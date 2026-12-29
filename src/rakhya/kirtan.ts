// The kirtan of a shabad (owner, 29 Dec 2026: Paath and Kirtan both, wherever a good kirtan of the same shabad is known, and
// only of the well-loved ragis). src/data/sankat_kirtan.json: shabad, 'own' (the owner's own file, on our server) or 'sik'
// (SikhNet Play's stream), its number there, title, ragi, seconds; the first of a shabad is the one the repeat plays. How they were
// matched: docs/RAKHYA.md. A row the owner adds himself in the dashboard list comes after them; the starter rows of that list do not.
import type { LinkRow } from '../officiallinks/logic';

export type Kirtan = [number, 'own' | 'sik', string, string, string, number];
const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
export const STARTER = 'rakhya-';
// The kirtan of exactly one line (k in sankat_mochan.json), as a recording of the page's list. Bhai Gurpreet Singh Ji (Rinku Veerji).
export const lineRow = (id: string, line: string, sec: number, stream: string) => ({
  id: `line-${id}`, title: line, group: 'Bhai Gurpreet Singh (Amritvela Trust)', section: 'One shabad', duration: clock(sec), url: '', credit: 'Amritvela Trust', site: '', stream,
}) as unknown as LinkRow;

export function kirtanOf(all: readonly Kirtan[], shabad: number, server: string, rows: readonly LinkRow[]): LinkRow[] {
  const ours = all.filter((k) => k[0] === shabad && (k[1] === 'sik' || server)).map(([s, kind, id, title, group, sec]) => ({
    id: `kirtan-${s}-${id}`, title, group, section: 'One shabad', shabad: String(s), duration: clock(sec), url: '',
    credit: kind === 'sik' ? 'SikhNet Play (play.sikhnet.com)' : '', site: '',
    stream: kind === 'sik' ? `https://www.sikhnet.com/gurbani/audio/play/${id}` : `${server}/api/kirtan-local/${id}`,
  }) as unknown as LinkRow);
  const had = new Set(ours.map((x) => x.stream));
  return [...ours, ...rows.filter((x) => x.stream && Number(x.shabad) === shabad && !String(x.id).startsWith(STARTER) && !had.has(x.stream))];
}
