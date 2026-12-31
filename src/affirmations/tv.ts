// Send to TV: uploads a COPY of one of the person's lists, as plain text, under the 6-character code the TV app shows
// (backend/tvsync.js). Only the list name and its lines are sent: no ids, recordings, settings or anything else, and
// no account. The copy is not linked to the phone list, so editing one never changes the other. Sending the same list
// again replaces the TV's copy with the same name. The server keeps a copy 30 days after its last change.
import { looksLikeGurbani, shownLines, type Affirmation, type ListLang, type MyList } from './logic.ts';

export const TV_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
// What a person types: spaces and dashes are ignored and small letters are fine. Codes never use O, 0, I or 1.
export function cleanTvCode(v: unknown): string {
  const s = typeof v === 'string' ? v.toUpperCase().replace(/[\s-]/g, '') : '';
  return /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/.test(s) ? s : '';
}
// A line that reads like Gurbani is not looped, so it is not sent. The person is told how many were left out.
// `words` and `lang`: a ready list goes as the page shows it, in the language of the page.
export const tvPayload = (list: MyList, words: Affirmation[] = [], lang: ListLang = 'en') => ({ name: list.name, lines: shownLines(list, words, lang).map((i) => i.text).filter((x) => !looksLikeGurbani(x)) });

export type TvSendResult = { ok: true; replaced: boolean; dropped: number } | { ok: false; why: 'code' | 'offline' | 'server'; message?: string };

export async function sendToTv(apiUrl: string, code: string, list: MyList, fetcher: typeof fetch = fetch, words: Affirmation[] = [], lang: ListLang = 'en'): Promise<TvSendResult> {
  const c = cleanTvCode(code);
  if (!c) return { ok: false, why: 'code' };
  if (!apiUrl) return { ok: false, why: 'offline' };
  try {
    const r = await fetcher(`${apiUrl}/api/tv/${c}/lists`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(tvPayload(list, words, lang)) });
    const j: any = await r.json().catch(() => ({}));
    if (!r.ok) return { ok: false, why: 'server', message: typeof j?.error === 'string' ? j.error.slice(0, 200) : undefined };
    return { ok: true, replaced: j?.replaced === true, dropped: (Number(j?.dropped) || 0) + list.items.length - tvPayload(list, words, lang).lines.length };
  } catch {
    return { ok: false, why: 'offline' };
  }
}
