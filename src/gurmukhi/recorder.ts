// Record the letters (feat_gurmukhi_record): the list a recorder works through, cleaned, and what comes next.
// Pure functions only, tested by src/gurmukhi/recorder.test.mjs.

export type RecordKind = 'letter' | 'vowel' | 'cell' | 'word' | 'gurbani';
export type RecordStatus = 'none' | 'pending' | 'approved';
export type RecordItem = { key: string; kind: RecordKind; text: string; name: string; roman: string; english: string; status: RecordStatus; mine: boolean; speaker: string };
export type RecorderInfo = { name: string; canPublish: boolean; items: RecordItem[] };
export const KINDS: { id: RecordKind; label: string }[] = [
  { id: 'letter', label: 'Letters' }, { id: 'vowel', label: 'Vowel signs' }, { id: 'cell', label: 'Painti Akhri (with vowel signs)' }, { id: 'word', label: 'Words' }, { id: 'gurbani', label: 'Gurbani' },
];

// How long one take may run. A letter or a word is over in a moment; the whole Mool Mantar needs longer. Thirteen seconds
// is the longest that stays under the server's size limit from a browser (WAV, 22,050 Hz; backend/gurmukhisound.js MAX_AUDIO).
export const takeMs = (i: Pick<RecordItem, 'kind' | 'text'>): number => (i.kind === 'gurbani' && /\s/.test(i.text.trim()) ? 13000 : 5000);

// A code as typed: any case, with or without dashes or spaces. Twelve of the letters and digits a code uses.
export function cleanCode(v: string): string | null {
  const raw = String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!/^[A-HJ-NP-Z2-9]{12}$/.test(raw)) return null;
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

const str = (v: unknown, n = 200) => (typeof v === 'string' ? v.slice(0, n) : '');
export function toRecorder(raw: unknown): RecorderInfo | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.name !== 'string' || !Array.isArray(o.items)) return null;
  const items: RecordItem[] = [];
  const seen = new Set<string>();
  for (const it of o.items) {
    if (!it || typeof it !== 'object') continue;
    const x = it as Record<string, unknown>;
    const key = str(x.key, 20), kind = x.kind as RecordKind;
    if (!/^[a-z0-9_-]+$/.test(key) || seen.has(key) || !KINDS.some((k) => k.id === kind) || !str(x.text)) continue;
    seen.add(key);
    const status: RecordStatus = x.status === 'approved' || x.status === 'pending' ? x.status : 'none';
    items.push({ key, kind, text: str(x.text), name: str(x.name), roman: str(x.roman), english: str(x.english), status, mine: x.mine === true, speaker: str(x.speaker, 80) });
  }
  return { name: o.name.slice(0, 80), canPublish: o.canPublish === true, items };
}

export const ofKind = (items: RecordItem[], kind: RecordKind) => items.filter((i) => i.kind === kind);
export function counts(items: RecordItem[]) {
  return { total: items.length, approved: items.filter((i) => i.status === 'approved').length, pending: items.filter((i) => i.status === 'pending').length, none: items.filter((i) => i.status === 'none').length };
}
// The next item of the same kind with no recording yet, after this one (wrapping round), or null when all have one.
export function nextToRecord(items: RecordItem[], key: string): RecordItem | null {
  const cur = items.find((i) => i.key === key);
  const list = cur ? ofKind(items, cur.kind) : items;
  const at = list.findIndex((i) => i.key === key);
  for (let k = 1; k <= list.length; k++) {
    const i = list[(at + k) % list.length];
    if (i && i.status === 'none' && i.key !== key) return i;
  }
  return null;
}
export function statusLabel(i: RecordItem): string {
  if (i.status === 'approved') return i.mine ? 'In the course: your recording' : `In the course: ${i.speaker || 'recorded'}`;
  if (i.status === 'pending') return i.mine ? 'Sent: waiting for the owner\'s Approve' : `Waiting for Approve: ${i.speaker || 'recorded'}`;
  return 'Not recorded yet';
}
// After a send, the item as the server now has it.
export const afterSend = (items: RecordItem[], key: string, status: RecordStatus, name: string): RecordItem[] =>
  items.map((i) => (i.key === key ? { ...i, status, mine: true, speaker: name } : i));
export const afterRemove = (items: RecordItem[], key: string): RecordItem[] =>
  items.map((i) => (i.key === key ? { ...i, status: 'none', mine: false, speaker: '' } : i));
