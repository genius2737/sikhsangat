// Shabads in Learn Harmonium (feat_harmonium_shabads): the lessons the server works out from Library recordings
// (backend/shabadnotes.js), cleaned here, and each line as a piece the play screen can teach.
// Pure functions only (no React, no fetch), so src/harmonium/shabads.test.mjs can run them in Node.
// The notes were worked out by the computer from a ragi's singing. Until a teacher marks a lesson checked in the
// dashboard, every screen that shows it says so.
import { clampBpm, clampShift, parseSargam, type Piece } from './logic.ts';
import { RAGAS } from '../kirtanlibrary/logic.ts';

// ang: the Ang of Sri Guru Granth Sahib Ji the line is on (from BaniDB through the server), null when not known.
export type ShabadLine = { lineId: number; gur: string; ang: number | null; rahao: boolean; notation: string; start: number | null; end: number | null; sure: boolean };
export type ShabadLesson = {
  id: string; shabad: number; track: string; title: string; ragi: string; raag: { en: string; pa: string } | null;
  audioUrl: string; credit: string; sa: { pc: number; name: string; shift: number }; bpm: number; sungBy: number;
  lines: ShabadLine[]; checked: boolean; checkedBy: string; checkedOn: string; edited: boolean;
};

// "Raag Sorath", in the names the Kirtan library has: its Punjabi and Hindi names hold the word raag already.
export function raagName(raag: { en: string; pa: string }, lang: 'en' | 'pa' | 'hi'): string {
  const own = lang === 'pa' ? raag.pa : lang === 'hi' ? RAGAS.find((r) => r.en === raag.en)?.hi : '';
  return own || (/\braag\b/i.test(raag.en) ? raag.en : `Raag ${raag.en}`);
}

const str = (v: unknown, n = 500) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const WESTERN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// Anything that does not fit is dropped, never thrown: a broken answer shows fewer shabads, not a broken screen.
export function toShabads(raw: unknown): ShabadLesson[] {
  const list = raw && typeof raw === 'object' && Array.isArray((raw as { lessons?: unknown }).lessons) ? (raw as { lessons: unknown[] }).lessons : [];
  const seen = new Set<string>();
  const out: ShabadLesson[] = [];
  for (const r of list) {
    if (!r || typeof r !== 'object') continue;
    const o = r as Record<string, any>;
    const id = str(o.id, 40), audioUrl = str(o.audioUrl, 1000);
    if (!/^sh-\d+$/.test(id) || seen.has(id) || !/^https:\/\//.test(audioUrl) || !/^[0-9a-f]{12}$/.test(str(o.track, 20))) continue;
    const lines: ShabadLine[] = (Array.isArray(o.lines) ? o.lines : []).map((l: any): ShabadLine | null => {
      if (!l || typeof l !== 'object' || !Number.isInteger(l.line_id) || !str(l.gur, 1000)) return null;
      const notation = str(l.notation, 8000);
      const start = num(l.start), end = num(l.end);
      const timed = start != null && end != null && start >= 0 && end > start;
      const ok = !!notation && parseSargam(notation).errors.length === 0;
      const ang = Number.isInteger(l.ang) && l.ang >= 1 && l.ang <= 1430 ? l.ang : null;
      return { lineId: l.line_id, gur: str(l.gur, 1000), ang, rahao: l.rahao === true, notation: ok ? notation : '', start: timed ? start : null, end: timed ? end : null, sure: ok && l.sure === true };
    }).filter((l: ShabadLine | null): l is ShabadLine => !!l);
    if (!lines.some((l) => l.notation)) continue;
    const shift = clampShift(o.sa && o.sa.shift);
    const pc = ((shift % 12) + 12) % 12;
    seen.add(id);
    out.push({
      id, shabad: Number.isInteger(o.shabad) ? o.shabad : 0, track: str(o.track, 20), title: str(o.title, 300) || lines[0].gur, ragi: str(o.ragi, 120),
      raag: o.raag && typeof o.raag === 'object' && str(o.raag.en, 60) ? { en: str(o.raag.en, 60), pa: str(o.raag.pa, 60) } : null,
      audioUrl, credit: str(o.credit, 300), sa: { pc, name: WESTERN[pc], shift }, bpm: clampBpm(o.bpm), sungBy: Number.isInteger(o.sungBy) && o.sungBy > 0 ? o.sungBy : 1,
      lines, checked: o.checked === true, checkedBy: o.checked === true ? str(o.checkedBy, 80) : '', checkedOn: o.checked === true && /^\d{4}-\d{2}-\d{2}$/.test(str(o.checkedOn, 10)) ? str(o.checkedOn, 10) : '', edited: o.edited === true,
    });
  }
  return out;
}

// Piece ids: shabad:<lesson>:<line number from 1> for one line, shabad:<lesson>:all for the whole shabad.
export const linePieceId = (lessonId: string, n: number) => `shabad:${lessonId}:${n}`;
export const wholePieceId = (lessonId: string) => `shabad:${lessonId}:all`;
export function shabadPiece(lessons: ShabadLesson[], id: string): (Piece & { lesson: ''; shabadId: string; gur: string[]; ang: { lo: number; hi: number } | null }) | null {
  const m = /^shabad:(sh-\d+):(all|\d+)$/.exec(id);
  if (!m) return null;
  const l = lessons.find((x) => x.id === m[1]);
  if (!l) return null;
  const lines = m[2] === 'all' ? l.lines.filter((x) => x.notation) : [l.lines[Number(m[2]) - 1]].filter((x) => x && x.notation);
  if (!lines.length) return null;
  const notation = lines.map((x) => x.notation).join(' | ');
  const parsed = parseSargam(notation);
  if (parsed.errors.length) return null;
  const n = m[2] === 'all' ? 0 : Number(m[2]);
  return {
    id, kind: 'melody', type: 'shabad', title: m[2] === 'all' ? 'The whole shabad' : `Line ${n}${lines[0].rahao ? ' (rahao)' : ''}`,
    about: checkNote(l), lesson: '', required: false, notation, parsed, bpm: l.bpm, taal: null, licence: l.credit, shabadId: l.id, gur: lines.map((x) => x.gur), ang: angRange(lines),
  };
}

// What the learner is told about where the notes come from.
export function checkNote(l: ShabadLesson): string {
  if (l.checked) return `Checked by ${l.checkedBy || 'a teacher'}${l.checkedOn ? ` on ${l.checkedOn}` : ''}.`;
  return l.edited
    ? 'Worked out from a recording by the app and corrected in the dashboard. To be checked by a teacher.'
    : 'Worked out from a recording by the app, to be checked by a teacher. The notes follow how this ragi sings it; a teacher may change some.';
}
// The Ang (page of Sri Guru Granth Sahib Ji) the lines are on, from BaniDB through the kirtan files: "Ang 600", or "Angs 600 to 601", or "" if unknown.
export function angRange(lines: { ang: number | null }[]): { lo: number; hi: number } | null {
  const a = lines.map((x) => x.ang).filter((x): x is number => x != null);
  return a.length ? { lo: Math.min(...a), hi: Math.max(...a) } : null;
}
export function angText(lines: { ang: number | null }[]): string {
  const r = angRange(lines);
  return !r ? '' : r.lo === r.hi ? `Ang ${r.lo}` : `Angs ${r.lo} to ${r.hi}`;
}
export const lineCount = (l: ShabadLesson) => l.lines.filter((x) => x.notation).length;

// Watching the clock while the ragi's line should be sounding (M60). A phone or a browser can say "playing" with no
// sound at all (a dead link, a refused start), so only a clock that moves forward inside the line counts as heard.
// `failed`: it never moved, or stopped moving, for CLIP_WAIT_MS. `over`: the line has been sung to its end.
export const CLIP_WAIT_MS = 15_000;
export type ClipWatch = { t: number; movedAt: number; heard: boolean };
export const watchClip = (now: number): ClipWatch => ({ t: -1, movedAt: now, heard: false });
export function clipTick(w: ClipWatch, clock: number, line: { start: number; end: number }, now: number): { watch: ClipWatch; act: 'wait' | 'heard' | 'over' | 'failed' } {
  const step = clock - w.t;
  const forward = w.t >= line.start - 0.5 && step > 0.02 && step < 2; // a jump is a seek, not singing
  const heard = w.heard || forward;
  const inLine = clock >= line.start - 0.5 && clock < line.end + 2; // running somewhere else in the recording is not this line
  const moved = inLine && Math.abs(step) > 0.02;
  const watch = { t: clock, movedAt: moved ? now : w.movedAt, heard };
  if (heard && clock >= line.end) return { watch, act: 'over' };
  if (now - watch.movedAt >= CLIP_WAIT_MS) return { watch, act: 'failed' };
  return { watch, act: heard ? 'heard' : 'wait' };
}
