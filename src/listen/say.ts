// Sentences of the listening screens that are made in code (a radio credit, a count, the feedback after singing), turned
// with the app's own ct(): the English is taken apart here and its fixed part is looked up. The Punjabi and Hindi lines
// themselves are in ./words.ts. Tested in Node (src/listen/words.test.mjs).
import { localDate } from '../chrome/dates.ts';

export type Tr = (en: string, values?: Record<string, string | number>) => string;
/** English as written, with {name} holes filled: the default for logic called without the app's ct(). */
export const sameTr: Tr = (en, values) => (values ? en.replace(/\{(\w+)\}/g, (m, k) => (k in values ? String(values[k]) : m)) : en);

// Radio rows are built in src/radio/logic.ts in English. These two read the fixed phrase at the end of a row's line
// ("Amritsar · Plays here", "Station. Plays here. 3 sound qualities") and leave a name or place that the word table does not have as it was.
export function trDetail(detail: string, tr: Tr): string {
  const i = detail.lastIndexOf(' · ');
  return i < 0 ? tr(detail) : `${tr(detail.slice(0, i))} · ${tr(detail.slice(i + 3))}`;
}
// The credit line of creditText() (src/radio/logic.ts): the fixed sentence, with the names it lists kept as they are.
export function trCredit(credit: string, tr: Tr): string {
  const whole = tr(credit); // the fixed SikhNet and Amritvela Trust sentence is written whole
  const m = /^Radio is provided by (.+)\. We are not affiliated with them\.$/.exec(credit);
  if (!m || whole !== credit) return whole;
  const parts = m[1].split(/, | and (?=[^,]*$)/).map((p) => tr(p));
  const list = parts.length > 1 ? tr('{a} and {b}', { a: parts.slice(0, -1).join(', '), b: parts[parts.length - 1] }) : parts[0];
  return tr('Radio is provided by {list}. We are not affiliated with them.', { list });
}
export function trSpoken(label: string, tr: Tr): string {
  return label.split('. ').map((p) => { const q = /^(\d+) sound qualities$/.exec(p); return q ? tr('{n} sound qualities', { n: q[1] }) : tr(p); }).join('. ');
}

// The credit line of creditLine() (src/officiallinks/logic.ts): the fixed sentence; the sites named in it stay as they are.
export function trLinks(line: string, tr: Tr): string {
  const m = /^Links to (.+)\. Each is shown inside the app, with credit\. We are not affiliated with them\.$/.exec(line);
  if (!m) return tr(line);
  // A comma inside one credit ("Sikh-History.com, linked from the SikhLive.com History menu") does not make it two sites.
  const said = tr(m[1]);
  if (said !== m[1]) return tr('Links to {list}. Each is shown inside the app, with credit. We are not affiliated with them.', { list: said });
  const parts = m[1].split(/, | and (?=[^,]*$)/);
  const list = parts.length > 1 ? tr('{a} and {b}', { a: parts.slice(0, -1).join(', '), b: parts[parts.length - 1] }) : parts[0];
  return tr('Links to {list}. Each is shown inside the app, with credit. We are not affiliated with them.', { list });
}
// "5 tracks" / "1 track" in the app language; the same words as plural() in src/library/logic.ts in English.
export const trCount = (tr: Tr, n: number, unit: 'track' | 'album' | 'artist') => tr(n === 1 ? `{n} ${unit}` : `{n} ${unit}s`, { n: n.toLocaleString() });

// The credit line under the karaoke lines (aidsCredit in src/library/kirtanText.ts, rowsCredit in rowsLogic.ts). The
// translators' names stay as they are.
export function trKaraokeCredit(tr: Tr, line: string): string {
  const rows = /^Text and meanings: BaniDB(?: \((.+)\))?$/.exec(line);
  if (rows) return rows[1] ? tr('Text and meanings: BaniDB ({keys})', { keys: rows[1] }) : tr('Text and meanings: BaniDB');
  const m = /^(Transliteration: BaniDB)?(?:\. )?(?:Meanings: (.+) \(via BaniDB\))?$/.exec(line);
  if (!m) return line;
  return [m[1] ? tr('Transliteration: BaniDB') : '', m[2] ? tr('Meanings: {names} (via BaniDB)', { names: m[2] }) : ''].filter(Boolean).join('. ');
}

// The reasons and messages of the Next / Previous ragi buttons (src/listen/ragi.ts, useRagi.ts). `word` is the English word
// (ragi, reader or artist); the name of a person in a message stays as it is.
export function trRagiLine(tr: Tr, line: string): string {
  const W = (w: string) => tr(w.toLowerCase());
  let m = /^Only one (\w+) in this collection, so there is no other to move to\.$/.exec(line);
  if (m) return tr('Only one {word} in this collection, so there is no other to move to.', { word: W(m[1]) });
  m = /^No (\w+) list for this recording\.$/.exec(line);
  if (m) return tr('No {word} list for this recording.', { word: W(m[1]) });
  m = /^The (\w+) list could not be loaded\.$/.exec(line);
  if (m) return tr('The {word} list could not be loaded.', { word: W(m[1]) });
  m = /^This recording has no known (\w+), so Next (\w+) is not offered\.$/.exec(line);
  if (m) return tr('This recording has no known {word}, so Next {cap} is not offered.', { word: W(m[1]), cap: W(m[2]) });
  m = /^Previous (\w+): no earlier (\w+) heard yet\.$/.exec(line);
  if (m) return tr('Previous {cap}: no earlier {word} heard yet.', { cap: W(m[1]), word: W(m[2]) });
  m = /^No earlier (\w+) heard yet\.$/.exec(line);
  if (m) return tr('No earlier {word} heard yet.', { word: W(m[1]) });
  m = /^No recordings of (.+) can be played right now\.$/.exec(line);
  if (m) return tr('No recordings of {name} can be played right now.', { name: m[1] });
  m = /^The recordings of (.+) could not be loaded\. Check the connection and try again\.$/.exec(line);
  if (m) return tr('The recordings of {name} could not be loaded. Check the connection and try again.', { name: m[1] });
  return tr(line);
}

// The lines of feedbackOf() and Overall.why (src/library/singing.ts), in the app language.
export function trTakeFeedback(tr: Tr, line: string): string {
  let m = /^You sang along with all (\d+) lines\.$/.exec(line);
  if (m) return tr('You sang along with all {n} lines.', { n: m[1] });
  m = /^You sang along with (\d+) of (\d+) lines\.$/.exec(line);
  if (m) return tr('You sang along with {a} of {b} lines.', { a: m[1], b: m[2] });
  m = /^Practise again from (\S+): your voice was not heard there\.$/.exec(line);
  if (m) return tr('Practise again from {time}: your voice was not heard there.', { time: m[1] });
  return tr(line);
}

// The result lines of tuneFeedback() (src/library/singGuide.ts), in the app language.
export function trTuneFeedback(tr: Tr, line: string): string {
  let m = /^On the tune: (\d+)% of the time your voice was heard\.$/.exec(line);
  if (m) return tr('On the tune: {n}% of the time your voice was heard.', { n: m[1] });
  m = /^Practise the line at (\S+) again: (\d+)% on the tune\.$/.exec(line);
  if (m) return tr('Practise the line at {time} again: {n}% on the tune.', { time: m[1], n: m[2] });
  return tr(line);
}

// The practice log (src/library/practiceLog.ts): the same sentences as weekSummary() and entryText(), in the app language.
const trN = (tr: Tr, n: number, one: string, many: string) => tr(n === 1 ? one : many, { n });
export const trWeek = (tr: Tr, w: { sessions: number; days: number }) =>
  tr('Last 7 days, all recordings: {sessions} on {days}.', { sessions: trN(tr, w.sessions, '{n} session', '{n} sessions'), days: trN(tr, w.days, '{n} day', '{n} days') });
export function trEntry(tr: Tr, e: { at: number; kind: 'tune' | 'turns'; lines: number; score: number | null }, locale?: string): string {
  const when = localDate(new Date(e.at), locale, { day: 'numeric', month: 'short' });
  const lines = trN(tr, e.lines, '{n} line', '{n} lines');
  if (e.kind === 'turns') return tr('{when}, sang after the ragi: {lines}', { when, lines });
  return e.score == null ? tr('{when}, tune guide: too little heard to say over {lines}', { when, lines })
    : tr('{when}, tune guide: {score}% on the tune over {lines}', { when, score: e.score, lines });
}

// What the player says after it moved on by itself (skipNote, END_OF_LIST and STOP_AFTER_SKIPS in ./queue.ts).
export function trNote(tr: Tr, note: string): string {
  const m = /^Skipped (a track|(\d+) tracks) that would not play\.( .+)?$/.exec(note);
  if (m) return [m[2] ? tr('Skipped {n} tracks that would not play.', { n: m[2] }) : tr('Skipped a track that would not play.'), m[3] ? tr(m[3].trim()) : ''].filter(Boolean).join(' ');
  return tr(note);
}
