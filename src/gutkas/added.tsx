// What the Nitnem tab needs of Gutkas and Pothi Sahib: opening a bani, and the banis the person added under the daily Nitnem.
// The rows themselves (./components.tsx) load with Granths and Gutkas, or here once a person has added one.
import React, { createContext } from 'react';
import { router, type Href } from 'expo-router';
import { useContent } from '@/content';
import { lazyPiece } from '@/page/LazyPage';
import { reading } from '@/page/areas';
import { targetParams } from '@/sources/logic';
import { gutkaParam } from '@/readaudio/gutka';
import { inDailyNitnem, isNitnem } from './logic';
import { useExtraNitnem } from './store';

// `gutka`: the banis of the list it stands in, so its recording plays on to the next one (src/readaudio/useGutka.ts).
export const openBani = (id: number, gutka?: readonly number[]) =>
  router.push((isNitnem(id) ? { pathname: '/bani/[id]', params: { id: String(id), ...gutkaParam(gutka) } } : { pathname: '/granths/read', params: { ...targetParams({ kind: 'bani', n: id, len: 's' }), ...gutkaParam(gutka) } }) as unknown as Href);
export const GutkaList = createContext<readonly number[]>([]);

const Rows = lazyPiece(() => reading((m) => m.AddedNitnem));

// Nothing while none are added (feat_gutkas_pothi).
export function AddedNitnem() {
  const { on } = useContent();
  const any = useExtraNitnem().some((id) => !inDailyNitnem(id, on('nitnem_ardas')));
  return on('gutkas_pothi') && any ? <Rows /> : null;
}
