// Hide developer notes (feat_hide_dev_notes, off by default; the owner turns it on for release). See docs/DEV-NOTES.md
// for every note it covers and where. No imports, so the test (src/devnotes/logic.test.mjs) runs it with plain node.
//
// Two kinds of note:
// 1. Notes already behind ?debug=1 (src/debug.ts): waiting for review, timing or highlighting not verified, native
//    speaker checks, "permission reported by the app owner", the Sehaj Paath source folder, BaniDB source letters,
//    "Not yet checked by a granthi", the build line. With the switch on they stay hidden even with ?debug=1.
// 2. Notes everyone saw until now: one-letter source chips in Search, "BaniDB source D", "grade A", file names ending
//    .mp3, harmonium chapter codes such as H11. With the switch on they become plain words, or go.
// The gating itself is not touched: a section waiting for review stays hidden from the public whatever this says.

export const HIDE_FLAG = 'feat_hide_dev_notes';

// The switch is on only when the settings say exactly 'on'. A missing value is off (not the app's usual "on").
export const hideDevNotes = (config: Record<string, string> | null | undefined): boolean => !!config && config[HIDE_FLAG] === 'on';

// A note of kind 1: shown with ?debug=1 while the switch is off, never once it is on.
export const devNoteShown = (debug: boolean, hide: boolean): boolean => debug && !hide;

// A search chip: the source's name, never its bare BaniDB letter, once the switch is on.
export const sourceChipLabel = (code: string, name: string, hide: boolean): string => (hide && name ? name : code);

// The line under a source's title: "BaniDB source D · Dasam Bani" until now; the name alone once the switch is on.
export const sourceLine = (code: string, name: string, hide: boolean): string => (hide ? name : `BaniDB source ${code} · ${name}`);

// The Granths tiles say "BaniDB source D: pages 1 to 1428" (and the same in Punjabi and Hindi). Once the switch is on the
// bare code letter goes: "BaniDB source: pages 1 to 1428". Only the Latin letter is taken out; no word is written or changed.
const SOURCE_CODE = /(BaniDB (?:source|ਸਰੋਤ|स्रोत)) [A-Z](?=[:,])/g;
export const dropSourceCode = (text: string, hide: boolean): string => (hide ? text.replace(SOURCE_CODE, '$1') : text);
// The same for every plain string in a strings table (functions and nested tables are kept as they are).
export function dropSourceCodes<T extends object>(table: T, hide: boolean): T {
  if (!hide) return table;
  const out: Record<string, unknown> = { ...(table as Record<string, unknown>) };
  for (const k of Object.keys(out)) if (typeof out[k] === 'string') out[k] = dropSourceCode(out[k] as string, true);
  return out as T;
}

// A source badge with no known source: '?' until now; nothing once the switch is on.
export const unknownSource = (hide: boolean): string => (hide ? '' : '?');

// A karaoke recording's timing grade (A, B, C from the automatic check): no bare letter once the switch is on.
export const karaokeGrade = (grade: string, hide: boolean): string => (hide || !grade ? '' : `Line timing, grade ${grade}`);

// Learn Harmonium chapter codes: H11 reads "Chapter 11" once the switch is on. Any other code is kept as it is.
export const chapterName = (code: string, hide: boolean): string => {
  const m = /^H(\d{1,2})$/.exec(code);
  return hide && m ? `Chapter ${Number(m[1])}` : code;
};

// A title that is only a file name ("Japji_Sahib-01.mp3") reads as words ("Japji Sahib 01") once the switch is on.
// A title that is not a file name is kept exactly as it is.
const AUDIO_FILE = /\.(mp3|m4a|ogg|wav|aac)$/i;
export const plainFileTitle = (title: string, hide: boolean): string => {
  if (!hide || !AUDIO_FILE.test(title)) return title;
  const base = title.split(/[\\/]/).pop()!.replace(AUDIO_FILE, '');
  const words = base.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  return words || 'Recording';
};
