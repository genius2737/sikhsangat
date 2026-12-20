// What the Gurbani alarm can start (feat_kirtan_alarm): live stations with an official stream (while Radio is on), the
// Kirtan library's recordings that play in the app (searched on the server, so all of them can be found), and any
// Listen kirtan row that plays here. Each kept with its address, so the alarm screen starts it without a lookup.
import { useMemo } from 'react';
import { useContent } from '@/content';
import { useListenItems, useRadioRows } from '@/listen/hooks';
import { linkItems, linkToItem, type ListenItem } from '@/listen/logic';
import { useKirtanLibrary } from '@/kirtanlibrary/hooks';
import { tapAction, toPlayerItem } from '@/kirtanlibrary/logic';

export const MAX_CHOICES = 30;
const matches = (i: ListenItem, q: string) => !q || `${i.title} ${i.artist}`.toLowerCase().includes(q);

// Live stations that play here: the alarm screen checks a saved station is still one of these.
export function useAlarmStations(): ListenItem[] {
  const { on } = useContent();
  const rows = useRadioRows();
  const radioOn = on('radio');
  return useMemo(() => (radioOn ? linkItems('radio', rows).map(linkToItem).filter((x): x is ListenItem => !!x) : []), [rows, radioOn]);
}

// `active`: the picker is open (the Kirtan library is only asked then). `q`: the search box.
export function useAlarmChoices(q: string, active: boolean) {
  const { on } = useContent();
  const { all } = useListenItems();
  const stations = useAlarmStations();
  const kirtanOn = on('kirtan_library') && active;
  const lib = useKirtanLibrary({ raga: '', ragi: '', q: kirtanOn ? q : '' });
  const needle = q.trim().toLowerCase();
  const items = useMemo(() => {
    const out: ListenItem[] = [];
    const seen = new Set<string>();
    const add = (i: ListenItem | null) => { if (i && /^https:\/\//i.test(i.url) && !seen.has(i.key) && matches(i, needle)) { seen.add(i.key); out.push(i); } };
    stations.forEach(add);
    all.forEach(add);
    if (kirtanOn) lib.items.filter((e) => tapAction(e) === 'play').map((e) => toPlayerItem(e) as ListenItem).forEach(add);
    return out.slice(0, MAX_CHOICES);
  }, [stations, all, kirtanOn, lib.items, needle]);
  const loading = kirtanOn && lib.state === 'loading';
  return { items, loading, offline: kirtanOn && (lib.state === 'offline' || lib.state === 'error') };
}
