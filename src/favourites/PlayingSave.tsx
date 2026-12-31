// Save for the recording or station that is playing (the player card, the small player, a reader's player).
import React from 'react';
import { useApp } from '@/store';
import { API_URL } from '@/content';
import { useRadioRows } from '@/listen/hooks';
import type { ListenItem } from '@/listen/logic';
import { allStations, favIdsOf, stationFavKey, stationGroups, stationIds } from '@/radio/logic';
import { SaveButton } from './FavSheet';
import { saveListen } from './recordings';

export const useStations = () => allStations(stationGroups(useRadioRows(), { group: { title: '', rows: [] }, href: '' }, false));

export function PlayingSave({ item, onNavy = true }: { item: ListenItem; onNavy?: boolean }) {
  return item.kind === 'radio' ? <StationSave item={item} onNavy={onNavy} /> : <SaveButton item={saveListen(item, API_URL)} onNavy={onNavy} />;
}
// A station's heart is one for all its sound qualities, as on the Radio page.
function StationSave({ item, onNavy }: { item: ListenItem; onNavy: boolean }) {
  const { state } = useApp();
  const st = useStations().find((s) => stationIds(s).includes(item.id));
  return <SaveButton item={saveListen(item, API_URL, st ? stationFavKey(st, favIdsOf(state.favorites)) : '')} onNavy={onNavy} />;
}
