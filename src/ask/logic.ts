// Ask Sangat Saathi (feat_ask_ai, off by default): the pure pieces of app/ask.tsx. No imports, so
// `npm run test:ask-ai` runs them directly. The server (backend/ask.js) finds the sources and writes the answer;
// this file checks what comes back, splits the answer into text and tappable citations, and says which screen each
// source opens. Gurbani is always shown from `sources`, exactly as BaniDB gave it, never from the answer text.

export const MAX_QUESTION = 300;
export type Lang = 'en' | 'pa' | 'hi';
export const LANGS: Lang[] = ['en', 'pa', 'hi'];
export const isLang = (v: unknown): v is Lang => v === 'en' || v === 'pa' || v === 'hi';

const hasRange = (s: string, from: number, to: number) => { for (const ch of s) { const c = ch.codePointAt(0)!; if (c >= from && c <= to) return true; } return false; };
// The language of a question, from its letters (the same rule as the server): Gurmukhi, Devanagari, else English.
export function detectLanguage(q: string): Lang {
  if (hasRange(q, 0x0a00, 0x0a7f)) return 'pa';
  if (hasRange(q, 0x0900, 0x097f)) return 'hi';
  return 'en';
}

// What is wrong with a question before it is sent, or null.
export function questionError(q: string, t: Texts): string | null {
  if (!q.trim()) return t.empty;
  if (q.length > MAX_QUESTION) return t.tooLong;
  return null;
}

// ---------- what the server sends ----------
export type Kind = 'gurbani' | 'sakhi' | 'guru' | 'event' | 'vyakhya' | 'bani' | 'granth';
const KINDS: Kind[] = ['gurbani', 'sakhi', 'guru', 'event', 'vyakhya', 'bani', 'granth'];
export type Source = {
  n: number; kind: Kind; label: string; title: string; ref: string; id: string; cited: boolean;
  gurmukhi?: string; translit?: string; english?: string; punjabi?: string; hindi?: string; hindiTranslit?: string; source?: string; ang?: number | null; shabadId?: number | null;
  scope?: string; baniId?: string; angFrom?: string; angTo?: string; date?: string;
};
export type Answer = { answer: string; language: Lang; noSource: boolean; refused: boolean; note: string; sources: Source[] };

const s = (v: unknown, max = 2000): string => (typeof v === 'string' ? v.slice(0, max) : '');
const int = (v: unknown): number | null => (Number.isInteger(v) ? (v as number) : null);
// Keeps only what the screen uses, with the right types; a source of an unknown kind is dropped.
export function parseAnswer(j: unknown): Answer | null {
  const o = j && typeof j === 'object' ? (j as Record<string, unknown>) : null;
  if (!o || typeof o.answer !== 'string') return null;
  const sources = (Array.isArray(o.sources) ? o.sources : []).map((x: any): Source | null => {
    if (!x || !KINDS.includes(x.kind) || !Number.isInteger(x.n)) return null;
    return {
      n: x.n, kind: x.kind, label: s(x.label, 80), title: s(x.title, 200), ref: s(x.ref, 200), id: s(x.id, 40), cited: x.cited === true,
      gurmukhi: s(x.gurmukhi, 600) || undefined, translit: s(x.translit, 600) || undefined, english: s(x.english, 600) || undefined, punjabi: s(x.punjabi, 1500) || undefined, hindi: s(x.hindi, 1500) || undefined, hindiTranslit: s(x.hindiTranslit, 600) || undefined,
      source: s(x.source, 10) || undefined, ang: int(x.ang), shabadId: int(x.shabadId),
      scope: s(x.scope, 20) || undefined, baniId: s(x.baniId, 10) || undefined, angFrom: s(x.angFrom, 10) || undefined, angTo: s(x.angTo, 10) || undefined, date: s(x.date, 20) || undefined,
    };
  }).filter((x): x is Source => !!x);
  return { answer: s(o.answer, 2000), language: isLang(o.language) ? o.language : 'en', noSource: o.noSource === true, refused: o.refused === true, note: s(o.note, 400), sources };
}

// The answer as pieces: plain text, and [n] citations that point at a source the server sent. A number with no
// source stays out.
export type Piece = { text: string } | { n: number };
export function splitAnswer(answer: string, sources: Source[]): Piece[] {
  const valid = new Set(sources.map((x) => x.n));
  const out: Piece[] = [];
  let at = 0;
  for (const m of answer.matchAll(/\[(\d{1,2})\]/g)) {
    const n = Number(m[1]);
    const before = answer.slice(at, m.index);
    if (before) out.push({ text: before });
    if (valid.has(n)) out.push({ n });
    at = (m.index ?? 0) + m[0].length;
  }
  if (at < answer.length) out.push({ text: answer.slice(at) });
  // Neighbouring text pieces (where a bad number was dropped) are joined.
  return out.reduce<Piece[]>((a, p) => {
    const last = a[a.length - 1];
    if (last && 'text' in last && 'text' in p) { a[a.length - 1] = { text: last.text + p.text }; return a; }
    a.push(p); return a;
  }, []);
}

// ---------- where a citation opens ----------
export type Target = { pathname: string; params?: Record<string, string> };
// The screen a source opens, or null when that screen is off in this app. on(feature) is the app's switch check.
export function citationTarget(x: Source, on: (feature: string) => boolean): Target | null {
  switch (x.kind) {
    case 'gurbani':
      if (x.source === 'G' && x.ang && on('sggs')) return { pathname: '/sggs', params: { ang: String(x.ang) } };
      if (x.shabadId && on('pothi')) return { pathname: '/pothi/shabad', params: { id: String(x.shabadId) } };
      return null;
    case 'sakhi': return x.id && on('sakhis') ? { pathname: '/sakhi/[id]', params: { id: x.id } } : null;
    case 'guru': return x.id && on('gurus') ? { pathname: '/guru/[id]', params: { id: x.id } } : null;
    case 'event': return on('calendar') ? { pathname: '/calendar' } : null;
    case 'vyakhya': {
      if (!on('vyakhya')) return null;
      if (x.scope === 'bani' && /^\d{1,4}$/.test(x.baniId || '')) return { pathname: '/vyakhya/topic', params: { key: `bani:${x.baniId}` } };
      if (/^\d{1,4}$/.test(x.angFrom || '')) return { pathname: '/vyakhya/topic', params: { key: `ang:${x.angFrom}-${/^\d{1,4}$/.test(x.angTo || '') ? x.angTo : x.angFrom}` } };
      return { pathname: '/vyakhya' };
    }
    case 'bani': return /^\d{1,4}$/.test(x.id) && on('nitnem') ? { pathname: '/bani/[id]', params: { id: x.id, title: x.title } } : null;
    case 'granth': return /^[A-Z]$/.test(x.id) && on('sources') ? { pathname: '/granths/source', params: { src: x.id } } : null;
  }
  return null;
}

// The thumbs-down body for POST /api/ask/feedback: the question, the answer and the sources' names. Nothing else.
export function thumbsDownBody(question: string, a: Answer) {
  return { question: question.slice(0, MAX_QUESTION), answer: a.answer.slice(0, 1500), sources: a.sources.map((x) => [x.label, x.title || x.gurmukhi || '', x.ref].filter(Boolean).join(' · ').slice(0, 80)) };
}

// ---------- labels (Punjabi and Hindi need a native speaker's review) ----------
export type Texts = {
  title: string; intro: string; placeholder: string; ask: string; asking: string; answer: string; sources: string; opens: string; notLinked: string;
  wrong: string; thumbsDown: string; thanks: string; again: string; empty: string; tooLong: string; failed: string; limited: string; off: string; noServer: string; language: string;
  cited: string; alsoFound: string; privacy: string;
};
export const TEXT: Record<Lang, Texts> = {
  en: {
    title: 'Ask Sangat Saathi', intro: 'Ask a question about Sikhi. The answer is written only from Gurbani and this app\'s own sources, and each one is named.',
    placeholder: 'e.g. What does Gurbani say about seva?', ask: 'Ask', asking: 'Finding sources…', answer: 'Answer', sources: 'Sources', opens: 'Opens', notLinked: 'Not linked in this app',
    wrong: 'This answer is written by a computer from the sources below. It can be wrong and it is not an authority. Read the sources, and ask a granthi when it matters.',
    thumbsDown: 'This answer is wrong', thanks: 'Thank you. A person will check this answer.', again: 'Ask another question',
    empty: 'Write a question first.', tooLong: `At most ${MAX_QUESTION} characters, please.`, failed: 'The answer could not be fetched. Check the internet and try again.',
    limited: 'Please try again later.', off: 'Ask Sangat Saathi is not available yet.', noServer: 'Ask Sangat Saathi needs the app to be connected to its server, which this build is not.',
    language: 'Labels', cited: 'Cited', alsoFound: 'Also found',
    privacy: 'Your question is sent to our server and, with the sources found, to an AI service to write the answer. Nothing about you is sent or kept.',
  },
  pa: {
    title: 'ਸੰਗਤ ਸਾਥੀ ਨੂੰ ਪੁੱਛੋ', intro: 'ਸਿੱਖੀ ਬਾਰੇ ਸਵਾਲ ਪੁੱਛੋ। ਜਵਾਬ ਸਿਰਫ਼ ਗੁਰਬਾਣੀ ਅਤੇ ਇਸ ਐਪ ਦੇ ਆਪਣੇ ਸਰੋਤਾਂ ਤੋਂ ਲਿਖਿਆ ਜਾਂਦਾ ਹੈ, ਅਤੇ ਹਰ ਸਰੋਤ ਦਾ ਨਾਮ ਦਿੱਤਾ ਜਾਂਦਾ ਹੈ।',
    placeholder: 'ਜਿਵੇਂ: ਗੁਰਬਾਣੀ ਸੇਵਾ ਬਾਰੇ ਕੀ ਕਹਿੰਦੀ ਹੈ?', ask: 'ਪੁੱਛੋ', asking: 'ਸਰੋਤ ਲੱਭੇ ਜਾ ਰਹੇ ਹਨ…', answer: 'ਜਵਾਬ', sources: 'ਸਰੋਤ', opens: 'ਖੋਲ੍ਹੋ', notLinked: 'ਇਸ ਐਪ ਵਿੱਚ ਲਿੰਕ ਨਹੀਂ',
    wrong: 'ਇਹ ਜਵਾਬ ਕੰਪਿਊਟਰ ਨੇ ਹੇਠਲੇ ਸਰੋਤਾਂ ਤੋਂ ਲਿਖਿਆ ਹੈ। ਇਹ ਗਲਤ ਹੋ ਸਕਦਾ ਹੈ ਅਤੇ ਇਹ ਕੋਈ ਪ੍ਰਮਾਣ ਨਹੀਂ ਹੈ। ਸਰੋਤ ਪੜ੍ਹੋ, ਅਤੇ ਜ਼ਰੂਰੀ ਗੱਲ ਹੋਵੇ ਤਾਂ ਗ੍ਰੰਥੀ ਸਿੰਘ ਤੋਂ ਪੁੱਛੋ।',
    thumbsDown: 'ਇਹ ਜਵਾਬ ਗਲਤ ਹੈ', thanks: 'ਧੰਨਵਾਦ। ਕੋਈ ਵਿਅਕਤੀ ਇਸ ਜਵਾਬ ਦੀ ਜਾਂਚ ਕਰੇਗਾ।', again: 'ਹੋਰ ਸਵਾਲ ਪੁੱਛੋ',
    empty: 'ਪਹਿਲਾਂ ਸਵਾਲ ਲਿਖੋ।', tooLong: `ਵੱਧ ਤੋਂ ਵੱਧ ${MAX_QUESTION} ਅੱਖਰ।`, failed: 'ਜਵਾਬ ਨਹੀਂ ਮਿਲ ਸਕਿਆ। ਇੰਟਰਨੈੱਟ ਦੇਖ ਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    limited: 'ਕਿਰਪਾ ਕਰਕੇ ਬਾਅਦ ਵਿੱਚ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', off: 'ਸੰਗਤ ਸਾਥੀ ਨੂੰ ਪੁੱਛੋ ਅਜੇ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।', noServer: 'ਇਸ ਲਈ ਐਪ ਦਾ ਸਰਵਰ ਨਾਲ ਜੁੜਿਆ ਹੋਣਾ ਜ਼ਰੂਰੀ ਹੈ।',
    language: 'ਭਾਸ਼ਾ', cited: 'ਹਵਾਲਾ ਦਿੱਤਾ', alsoFound: 'ਹੋਰ ਮਿਲੇ',
    privacy: 'ਤੁਹਾਡਾ ਸਵਾਲ ਸਾਡੇ ਸਰਵਰ ਨੂੰ, ਅਤੇ ਮਿਲੇ ਸਰੋਤਾਂ ਨਾਲ ਜਵਾਬ ਲਿਖਣ ਲਈ ਇੱਕ AI ਸੇਵਾ ਨੂੰ ਭੇਜਿਆ ਜਾਂਦਾ ਹੈ। ਤੁਹਾਡੇ ਬਾਰੇ ਕੁਝ ਨਹੀਂ ਭੇਜਿਆ ਜਾਂ ਰੱਖਿਆ ਜਾਂਦਾ।',
  },
  hi: {
    title: 'संगत साथी से पूछें', intro: 'सिखी के बारे में प्रश्न पूछें। उत्तर केवल गुरबाणी और इस ऐप के अपने स्रोतों से लिखा जाता है, और हर स्रोत का नाम दिया जाता है।',
    placeholder: 'जैसे: गुरबाणी सेवा के बारे में क्या कहती है?', ask: 'पूछें', asking: 'स्रोत खोजे जा रहे हैं…', answer: 'उत्तर', sources: 'स्रोत', opens: 'खोलें', notLinked: 'इस ऐप में लिंक नहीं',
    wrong: 'यह उत्तर कंप्यूटर ने नीचे दिए स्रोतों से लिखा है। यह गलत हो सकता है और यह कोई प्रमाण नहीं है। स्रोत पढ़ें, और ज़रूरी बात हो तो ग्रंथी सिंह से पूछें।',
    thumbsDown: 'यह उत्तर गलत है', thanks: 'धन्यवाद। कोई व्यक्ति इस उत्तर की जाँच करेगा।', again: 'दूसरा प्रश्न पूछें',
    empty: 'पहले प्रश्न लिखें।', tooLong: `अधिक से अधिक ${MAX_QUESTION} अक्षर।`, failed: 'उत्तर नहीं मिल सका। इंटरनेट देखकर फिर से कोशिश करें।',
    limited: 'कृपया बाद में कोशिश करें।', off: 'संगत साथी से पूछें अभी उपलब्ध नहीं है।', noServer: 'इसके लिए ऐप का सर्वर से जुड़ा होना ज़रूरी है।',
    language: 'भाषा', cited: 'उद्धृत', alsoFound: 'और मिले',
    privacy: 'आपका प्रश्न हमारे सर्वर को, और मिले स्रोतों के साथ उत्तर लिखने के लिए एक AI सेवा को भेजा जाता है। आपके बारे में कुछ नहीं भेजा या रखा जाता।',
  },
};
export const LANG_LABEL: Record<Lang, string> = { en: 'English', pa: 'ਪੰਜਾਬੀ', hi: 'हिंदी' };
