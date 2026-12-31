// The shabads saved in Sankat Mochan Shabad, on the Saved page too. They are kept with their counts (./practice), so taking one off is
// done on its own page. Draws nothing while off or empty.
import React from 'react';
import { useContent } from '@/content';
import { pothi } from '@/page/areas';
import { lazyPiece } from '@/page/LazyPage';
import { usePractice } from './practice';

const NONE: string[] = [];
const SavedList = lazyPiece<{ ids: string[] }>(() => pothi((m) => m.rakhyaSaved));

/** Their ids: for a count, without the shabads themselves. */
export function useSavedShabads(): string[] {
  const { on } = useContent();
  const p = usePractice();
  return on('rakhya') ? p.saved : NONE;
}
export function SavedShabads() {
  const ids = useSavedShabads();
  return ids.length ? <SavedList ids={ids} /> : null;
}
