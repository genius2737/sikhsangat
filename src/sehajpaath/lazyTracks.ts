// The list of the Sehaj Paath recordings, read the first time something asks for it (a page of Sri Guru Granth Sahib in a
// reader, the Sehaj Paath screen), so it is no part of what the app opens with. Empty until it is there.
import { useEffect, useState } from 'react';
import { lazy } from '@/offline/lazy';
import { cleanTracks, type Track } from './logic';

const list = lazy<Track[]>(() => import('@/data/seed/sehaj_mehnga.json').then((m) => cleanTracks(m.default)));
const NONE: Track[] = [];
export function useSehajTracks(wanted: boolean): Track[] {
  const [rows, setRows] = useState<Track[]>(() => list.now() ?? NONE);
  useEffect(() => {
    if (!wanted || rows.length) return;
    let live = true;
    list.get().then((r) => { if (live) setRows(r); }, () => {});
    return () => { live = false; };
  }, [wanted, rows]);
  return rows;
}
