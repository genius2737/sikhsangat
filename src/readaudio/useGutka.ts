// A bani opened from a list of banis (a gutka, a folder, a part of the day in Nitnem) knows the ones beside it, by ?gutka= in
// its address. Its recordings then play on from one bani to the next (src/readaudio/logic.ts gutkaQueue), and the page goes
// along: when the player moves from this bani's recording to another bani's of the same gutka, that bani opens in its place.
// Someone who opened another page meanwhile is left where they are.
import { useEffect, useMemo, useRef } from 'react';
import { router, useIsFocused, useLocalSearchParams, type Href } from 'expo-router';
import { useAppLang } from '@/onboarding/store';
import { useListen } from '@/listen/PlayerProvider';
import { useLibraryRecordings } from '@/paath/components';
import type { LibraryTrack } from '@/library/logic';
import { baniIn } from '@/nitnem/baniIn';
import { baniTitle } from '@/paath/logic';
import { isNitnem } from '@/gutkas/logic';
import { targetParams } from '@/sources/logic';
import banis from '@/search/banis.json';
import { baniOfTrack, gutkaIds, gutkaParam, nextWithAudio } from './logic';

const EN = new Map((banis.banis as { id: number; en: string }[]).map((b) => [b.id, b.en]));
export const baniLabel = (lang: string, id: number) => baniIn(lang, id, baniTitle(id, EN.get(id) ?? ''));

// Where a bani opens: the seven of Nitnem in their own reader, the others in the Granths and Banis one.
export const baniHref = (id: number, gutka?: readonly number[]) =>
  (isNitnem(id) ? { pathname: '/bani/[id]', params: { id: String(id), ...gutkaParam(gutka) } } : { pathname: '/granths/read', params: { ...targetParams({ kind: 'bani', n: id, len: 's' }), ...gutkaParam(gutka) } }) as unknown as Href;

export type Gutka = { ids: number[]; here: number; byBani: Record<number, LibraryTrack[]>; nextName: string };
export function useGutka(here: number | null | undefined): Gutka | undefined {
  const raw = useLocalSearchParams<{ gutka?: string | string[] }>().gutka;
  const ids = useMemo(() => gutkaIds(raw), [raw]);
  const lang = useAppLang();
  const { item } = useListen();
  const focused = useIsFocused();
  const on = !!here && ids.includes(here);
  const { data } = useLibraryRecordings(on);
  const last = useRef(item?.key);
  useEffect(() => {
    const was = last.current;
    last.current = item?.key;
    if (!on || !focused || !was || !item || was === item.key) return;
    const to = baniOfTrack(ids, data, item.key);
    if (baniOfTrack(ids, data, was) === here && to && to !== here) router.replace(baniHref(to, ids));
  }, [item?.key]); // eslint-disable-line react-hooks/exhaustive-deps
  return useMemo(() => {
    if (!on) return undefined;
    const next = nextWithAudio(ids, data, here!);
    return { ids, here: here!, byBani: data, nextName: next ? baniLabel(lang, next) : '' };
  }, [on, ids, data, here, lang]);
}
