// Save for the recording or station that is playing (the player card, the small player, a reader's player).
import React from 'react';
import { useApp } from '@/store';
import { API_URL } from '@/content';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { useRadioRows } from '@/listen/hooks';
import { stationTitle, type ListenItem } from '@/listen/logic';
import { allStations, favIdsOf, stationFavKey, stationGroups, stationIds } from '@/radio/logic';
import { SaveButton } from './FavSheet';
import { saveListen } from './recordings';

export const useStations = () => allStations(stationGroups(useRadioRows(), { group: { title: '', rows: [] }, href: '' }, false));

export function PlayingSave({ item, onNavy = true }: { item: ListenItem; onNavy?: boolean }) {
  const name = stationTitle(item, useChromeLang(), useChrome()); // as the player above it says it
  return item.kind === 'radio' ? <StationSave item={item} onNavy={onNavy} name={name} /> : <SaveButton item={saveListen(item, API_URL)} name={name} onNavy={onNavy} />;
}
// A station's heart is one for all its sound qualities, as on the Radio page.
function StationSave({ item, onNavy, name }: { item: ListenItem; onNavy: boolean; name: string }) {
  const { state } = useApp();
  const st = useStations().find((s) => stationIds(s).includes(item.id));
  return <SaveButton item={saveListen(item, API_URL, st ? stationFavKey(st, favIdsOf(state.favorites)) : '')} name={name} onNavy={onNavy} />;
}
