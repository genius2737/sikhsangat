// Gutkas and Pothi Sahib (feat_gutkas_pothi): pure rules for the one home that gathers every bani BaniDB lists, Amrit
// Keertan and the other Pothis. No Gurbani is written here: names come from BaniDB (/banis, /amritkeertan) and the
// placement of a bani in a section follows src/sources/logic.ts (buildFolders), which is the single source of folders.
import { NITNEM_IDS, readerKey, type BaniEntry, type Folder } from '../sources/logic.ts';
import { ARDAS } from '../data/nitnem.ts';
import { ownBaniNames } from '../words/own.ts';
import { BANI_NAMES } from '../paath/logic.ts';

export type Lang = 'en' | 'pa' | 'hi';

// Banis BaniDB lists as prayers of the Nitnem Gutka that are not one of the seven daily banis: Aaratee (22), Aradhaas (24)
// and Laavaan (11). Checked against GET /v2/banis on 2026-12-13. BaniDB gives no "Rakhiyake Shabad" bani or heading.
export const PRAYER_IDS = [22, 24, 11];

export type SectionId = 'nitnem' | 'prayers' | 'sukhmani' | 'more';
export type Section = { id: SectionId; banis: BaniEntry[] };

// Sections of the home, each bani once, in BaniDB's own order inside a section (never re-sorted).
// nitnem: the daily banis; prayers: Aarti, Ardas, Laavan; sukhmani: the Sukhmani Sahib folder; more: the other folders
// are reached from "More banis" so the home stays short.
export function buildSections(folders: Folder[]): Section[] {
  const all = new Map<number, BaniEntry>();
  for (const f of folders) for (const b of f.banis) if (!all.has(b.id)) all.set(b.id, b);
  const pick = (ids: number[]) => ids.map((id) => all.get(id)).filter((b): b is BaniEntry => !!b);
  const out: Section[] = [
    { id: 'nitnem', banis: pick(NITNEM_IDS) },
    { id: 'prayers', banis: pick(PRAYER_IDS) },
    { id: 'sukhmani', banis: folders.find((f) => f.id === 'sukhmani')?.banis ?? [] },
  ];
  return out.filter((s) => s.banis.length);
}

// The folders left for "More banis", the ones the home does not list itself.
export const MORE_FOLDERS = (folders: Folder[]) => folders.filter((f) => f.id !== 'nitnem' && f.id !== 'sukhmani');

// ---------- search ----------
const fold = (s: string) => String(s || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
export const MIN_SEARCH = 1;
export type Row = { kind: 'bani'; id: number; gurmukhi: string; translit: string; hindi: string } | { kind: 'keertan'; id: number; gurmukhi: string; translit: string; hindi: string };

export function rowsOf(banis: BaniEntry[], headings: { id: number; gurmukhi: string; translit: string }[]): Row[] {
  const seen = new Set<number>();
  const rows: Row[] = [];
  for (const b of banis) if (!seen.has(b.id)) { seen.add(b.id); rows.push({ kind: 'bani', id: b.id, gurmukhi: b.gurmukhi, translit: b.translit, hindi: b.hindiTranslit }); }
  for (const h of headings) rows.push({ kind: 'keertan', id: h.id, gurmukhi: h.gurmukhi, translit: h.translit, hindi: '' });
  return rows;
}
// Every word typed must appear in the Gurmukhi name, the usual English name ("Asa di Vaar", which BaniDB spells otherwise), the English letters or the Hindi letters (words in any order).
export function searchRows(rows: Row[], query: string, limit = 60): Row[] {
  const words = fold(query).split(' ').filter(Boolean);
  if (words.length < MIN_SEARCH) return [];
  const hay = (r: Row) => fold(`${r.gurmukhi} ${r.translit} ${r.hindi}${r.kind === 'bani' ? ` ${ownBaniNames(r.id).join(' ')} ${BANI_NAMES[r.id] ?? ''}` : ''}`);
  return rows.filter((r) => { const h = hay(r); return words.every((w) => h.includes(w)); }).slice(0, limit);
}

// ---------- open and keep ----------
// A Nitnem bani opens in its own reader (key bani:<id>); every other bani in the Granths and Banis reader.
export const isNitnem = (id: number) => NITNEM_IDS.includes(id);
export const baniKey = (id: number) => (isNitnem(id) ? `bani:${id}` : readerKey({ kind: 'bani', n: id, len: 's' }));
// In the Nitnem tab's own list: the seven daily banis, and Ardas while feat_nitnem_ardas is on. Such a bani has no
// "Add to Nitnem" plus, and is not listed again under "Added by you".
export const inDailyNitnem = (id: number, ardasOn: boolean) => isNitnem(id) || (ardasOn && id === ARDAS.id);

// ---------- "Add to Nitnem": the person's own extra banis, kept on this phone ----------
export const MAX_EXTRA = 40;
// Only real, new ids; the seven daily banis are already in Nitnem; at most MAX_EXTRA, in the order they were added.
export function cleanExtra(raw: unknown): number[] {
  let list: unknown = raw;
  if (typeof raw === 'string') { try { list = JSON.parse(raw); } catch { list = []; } }
  const out: number[] = [];
  for (const v of Array.isArray(list) ? list : []) {
    if (Number.isInteger(v) && v > 0 && v < 1000 && !isNitnem(v) && !out.includes(v) && out.length < MAX_EXTRA) out.push(v);
  }
  return out;
}
export const inExtra = (list: number[], id: number) => list.includes(id);
export const toggleExtra = (list: number[], id: number): number[] => (inExtra(list, id) ? list.filter((x) => x !== id) : cleanExtra([...list, id]));
