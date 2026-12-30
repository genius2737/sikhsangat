// The slides over any page: one for the whole app (app/_layout.tsx). Nothing of them is read in until they are opened.
import React from 'react';
import { howto } from '@/page/areas';
import { lazyPiece } from '@/page/LazyPage';
import { closeHow, useHowto } from './store';

const Show = lazyPiece<{ page: string; onClose: () => void }>(() => howto((m) => m.Show), true);
export function HowHost() {
  const { open } = useHowto();
  return open ? <Show key={open} page={open} onClose={closeHow} /> : null;
}
