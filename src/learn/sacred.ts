// The one place that says what is Gurbani or a sacred name in Learn, and what may not be done with it.
// Two rules (owner, December 2026):
//   1. Gurbani is never a puzzle: no bubbles, no shuffled order, no matching, tracing, "right" or "not quite", no game.
//      Every builder of questions passes its work through notGurbani() below.
//   2. Gurbani is never given to a computer voice, in any script. Everything spoken goes through src/learn/say.ts,
//      which asks mayVoice() below. Only a recording by a person may be heard for it.
// It is read along instead (see isReadAlong in ./logic.ts). Pure, tested by src/learn/sacred.test.mjs.
import { GURBANI_WORDS, MOOL_MANTAR } from '../data/course.ts';

const key = (s: string) => String(s ?? '').normalize('NFC').replace(/[\u200B-\u200D\u2060\uFEFF]/g, '').trim();
// Words with the marks around them taken off. Gurmukhi letters and signs are one block, so the rest is a space.
const wordsOf = (s: string) => key(s).split(/[^\u0A00-\u0A7F]+/).filter(Boolean);

// Sacred wherever they stand, also inside a sentence: the words of the Mool Mantar as written there, and the names of
// the Guru and of Waheguru. ਗੁਰਦੁਆਰਾ, ਨਾਮ (a name), ਸੇਵਾ and the like are everyday Punjabi and are not here.
const NAMES = ['ਵਾਹਿਗੁਰੂ', 'ਵਾਹਗੁਰੂ', 'ਵਾਹੇਗੁਰੂ', 'ਸਤਿਗੁਰੂ', 'ਸਤਿਗੁਰ', 'ਸਤਿਗੁਰੁ', 'ਗੁਰੂ', 'ਗੁਰੁ', 'ਗੁਰਬਾਣੀ', 'ਬਾਣੀ', 'ਸਤਿਨਾਮੁ', 'ਸਤਿਨਾਮ', 'ਓਅੰਕਾਰ', 'ਓਅੰਕਾਰੁ'];
const ALWAYS = new Set([...NAMES, ...MOOL_MANTAR.map((m) => m.gurmukhi)].map(key));
// The words the course teaches as "Gurbani words". One of these on its own is taught there, read along, and so is not
// asked or voiced anywhere else; in an everyday sentence (ਬੱਚੇ ਸੇਵਾ ਕਰਦੇ ਹਨ) it is an ordinary word.
const TAUGHT = new Set(GURBANI_WORDS.map((g) => key(g.gurmukhi)));

// The word lists are asked about again for every question, so answers are kept (a few hundred words; emptied if it ever grows).
const asked = new Map<string, boolean>();
export function isGurbani(text: string | null | undefined): boolean {
  if (!text) return false;
  const kept = asked.get(text);
  if (kept !== undefined) return kept;
  if (asked.size > 5000) asked.clear();
  const answer = look(text);
  asked.set(text, answer);
  return answer;
}
function look(text: string): boolean {
  const t = key(text);
  if (/\u0A74|\u0965/.test(t)) return true; // ੴ or the ॥ that ends a line of Gurbani
  const ws = wordsOf(t);
  if (ws.some((w) => ALWAYS.has(w))) return true;
  // The same words cut into pieces: ਵਾ ਹਿ ਗੁ ਰੂ, ਸ + ਤਿ.
  const joined = ws.join('');
  return TAUGHT.has(joined) || (ws.length > 1 && ALWAYS.has(joined));
}

// The names above written in English or Hindi letters, for the Voice Tutor's own sentences.
const NAMES_ELSEWHERE = [
  /wah?[ei]\s*-?guru|vahiguru/i, /वाह[ेि]\s*गुरु|वाहिगुरू|वाहेगुरू/,
  /\bik\s*oa?n+kaa?r/i, /इक\s*ओं?अं?कार|ओंकार/,
  /\bsat\s*-?naa?m/i, /सति?\s*नाम/,
  /guru\s+granth/i, /ग्रंथ\s*साहिब/,
  /mool\s+mantar/i, /मूल\s*मंत्र|मूल\s*मंतर/,
  /\bsatguru/i, /सति?गुरु|सति?गुरू/,
];
// The guard in the speech path: false for anything a computer voice must never say.
export const mayVoice = (text: string | null | undefined): boolean => !isGurbani(text) && !NAMES_ELSEWHERE.some((r) => r.test(String(text ?? '')));

// ---------- the guard in the puzzle builders ----------
// Only the parts of a question that are used here, so ./coach.ts and ./logic.ts can both pass theirs.
type Asked = {
  kind: string; prompt: { text: string; gurmukhi?: string; say?: string };
  options?: { text: string }[]; tiles?: { text: string }[]; answer?: string | string[]; joiner?: string;
  pairs?: { left: string; right: string }[]; text?: string;
};
export function asksGurbani(q: Asked): boolean {
  const built = Array.isArray(q.answer) ? [q.answer.join(q.joiner ?? ''), ...q.answer] : [];
  const seen = [q.prompt.text, q.prompt.gurmukhi, q.prompt.say, q.text, ...(q.options ?? []).map((o) => o.text), ...(q.tiles ?? []).map((t) => t.text), ...built, ...(q.pairs ?? []).flatMap((p) => [p.left, p.right])];
  return seen.some((s) => isGurbani(s));
}
// Every list of questions leaves its builder through here. A question that holds Gurbani is left out, never changed.
export const notGurbani = <Q extends Asked>(qs: Q[]): Q[] => qs.filter((q) => !asksGurbani(q));
export const orNull = <Q extends Asked>(q: Q | null): Q | null => (q && !asksGurbani(q) ? q : null);
