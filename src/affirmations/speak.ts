// Which of the phone's voices reads a line. A line is read in its own language, by the letters it is written in: Gurmukhi by a
// Punjabi voice, Devanagari by a Hindi one. An English voice makes nonsense of them, so with no such voice the line is shown and
// not read, and the page says so (./VoiceNote.tsx). Pure: no React and no phone modules, so plain Node tests run it.
export type PhoneVoice = { identifier: string; name: string; language: string; quality?: string };
export type SpeakLang = 'en' | 'pa' | 'hi';

export const langOf = (text: string): SpeakLang => (/[\u0A05-\u0A74]/.test(text) ? 'pa' : /[\u0904-\u0939\u0958-\u0961]/.test(text) ? 'hi' : 'en');

const tag = (v: { language: string }) => String(v.language || '').replace(/_/g, '-').toLowerCase();
// pa-IN, pa_IN, pa, pan-IND; not the Punjabi of Pakistan, which is written in other letters.
const SPOKEN: Record<SpeakLang, RegExp> = { en: /^(en|eng)(-|$)/, pa: /^(pa|pan)(-|$)/, hi: /^(hi|hin)(-|$)/ };
export const speaks = (v: { language: string }, lang: SpeakLang) => SPOKEN[lang].test(tag(v)) && !(lang === 'pa' && /-(pk|pak|arab)\b/.test(tag(v)));

// The best voice of a language: one that needs no internet, then the better quality.
export function bestVoice(voices: readonly PhoneVoice[], lang: SpeakLang): PhoneVoice | null {
  const worth = (v: PhoneVoice) => (/network/i.test(v.identifier) ? 2 : 0) + (v.quality === 'Enhanced' ? 0 : 1);
  return voices.filter((v) => speaks(v, lang)).sort((a, b) => worth(a) - worth(b))[0] ?? null;
}

// voice: the phone's name for it ('' = the phone's own choice, English only); language: what to ask the phone for.
export type How = { voice: string; language?: string };
// `voices` null: not known yet. `chosen`: the voice the person picked, used for the lines it can read. null: do not speak.
export function voiceForText(text: string, voices: readonly PhoneVoice[] | null, chosen = ''): How | null {
  const lang = langOf(text), mine = chosen ? voices?.find((v) => v.identifier === chosen) : undefined;
  if (lang === 'en') {
    // As before: the phone's own choice, unless the person picked an English voice (or the phone has no English one at all).
    if (chosen && (!mine || speaks(mine, 'en') || !voices!.some((v) => speaks(v, 'en')))) return { voice: chosen };
    return { voice: '' };
  }
  const v = mine && speaks(mine, lang) ? mine : bestVoice(voices ?? [], lang);
  return v ? { voice: v.identifier, language: v.language } : null;
}
// The languages of these lines the phone cannot read. Nothing is said before its voices are known.
export const unspoken = (texts: readonly string[], voices: readonly PhoneVoice[] | null): ('pa' | 'hi')[] =>
  !voices ? [] : (['pa', 'hi'] as const).filter((l) => !bestVoice(voices, l) && texts.some((x) => langOf(x) === l));

// One voice for a whole list, for the phone's own helper that goes on after the app is closed (it is told one voice only). A
// Punjabi or Hindi voice also reads English. null: some line would be misread, so the helper only shows the words.
export function voiceForAll(texts: readonly string[], voices: readonly PhoneVoice[] | null, chosen = ''): string | null {
  const langs = new Set(texts.map(langOf));
  if (langs.has('pa') && langs.has('hi')) return null;
  const native = texts.find((x) => langOf(x) !== 'en');
  return voiceForText(native ?? '', voices, chosen)?.voice ?? null;
}
