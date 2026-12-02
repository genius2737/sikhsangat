// The harmonium keys played along during a take (C-5): the karaoke card's harmonium writes each key here while a take
// is recording, so the export can mix the singer's own harmonium in cleanly (from the app's own sounds), without the
// microphone. Times are in ms from the moment the recorder started.
export type AlongEvent = { t: number; midi: number; d: 0 | 1; level: number };

let rec: { t0: number; ev: AlongEvent[] } | null = null;
const MAX = 20000;

export function startAlong(t0 = Date.now()) { rec = { t0, ev: [] }; }
export function logAlong(midi: number, d: 0 | 1, level: number) {
  if (!rec || rec.ev.length >= MAX) return;
  rec.ev.push({ t: Date.now() - rec.t0, midi, d, level });
}
export function stopAlong(): AlongEvent[] {
  const ev = rec ? rec.ev : [];
  rec = null;
  return ev;
}

// Notes from key events: each down paired with its next up (or the end of the take). Pure; tested.
export type Note = { midi: number; start: number; end: number; level: number };
export function notesOf(ev: AlongEvent[], endMs: number): Note[] {
  const open = new Map<number, AlongEvent>();
  const out: Note[] = [];
  for (const e of [...ev].sort((a, b) => a.t - b.t)) {
    if (e.d === 1) { if (!open.has(e.midi)) open.set(e.midi, e); }
    else { const s = open.get(e.midi); if (s) { out.push({ midi: e.midi, start: s.t, end: Math.max(s.t + 30, e.t), level: s.level }); open.delete(e.midi); } }
  }
  for (const s of open.values()) out.push({ midi: s.midi, start: s.t, end: Math.max(s.t + 30, endMs), level: s.level });
  return out.sort((a, b) => a.start - b.start);
}
