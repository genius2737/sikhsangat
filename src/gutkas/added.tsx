// What the Nitnem tab needs of Gutkas and Pothi Sahib: opening a bani, and the banis the person added under the daily Nitnem.
// The rows themselves (./components.tsx) load with Granths and Gutkas, or here once a person has added one.
import React from 'react';
import { router } from 'expo-router';
import { useContent } from '@/content';
import { lazyPiece } from '@/page/LazyPage';
import { reading } from '@/page/areas';
import { openTarget } from '@/sources/load';
import { inDailyNitnem, isNitnem } from './logic';
import { useExtraNitnem } from './store';

export const openBani = (id: number) =>
  isNitnem(id) ? router.push({ pathname: '/bani/[id]', params: { id: String(id) } }) : openTarget({ kind: 'bani', n: id, len: 's' });

const Rows = lazyPiece(() => reading((m) => m.AddedNitnem));

// Nothing while none are added (feat_gutkas_pothi).
export function AddedNitnem() {
  const { on } = useContent();
  const any = useExtraNitnem().some((id) => !inDailyNitnem(id, on('nitnem_ardas')));
  return on('gutkas_pothi') && any ? <Rows /> : null;
}
