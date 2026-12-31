import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Pill, RowContext, space, type, typo, useTheme } from '@/ui';
import { useApp } from '@/store';
import { API_URL, useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { useOffline } from '@/library/offline';
import { getJson } from '@/library/api';
import { parseLibraryBanis, parseTrack, toListenItem, type LibraryTrack } from '@/library/logic';
import { readNitnemLeft } from './nitnemStore';
import { addToNitnem, inNitnem, isOwnId, nitnemEntries, planPlay, removeFromNitnem, startAt, trackKey, type NitnemEntry } from './nitnem';
import { useNitnemWords } from './useFavWords';

// Nitnem folder with ragis: on only when its own switch and Favourites with folders are both on.
export const useNitnemOn = () => { const { on } = useContent(); return on('nitnem_folder') && on('fav_folders'); };

// "Add to Nitnem folder" for the recitation (a bani by one ragi) that is showing or playing. `track` is the Library track.
export function NitnemAddButton({ track, navy }: { track: { id: string; title: string; artist?: string } | null; navy?: boolean }) {
  const enabled = useNitnemOn();
  const N = useNitnemWords();
  const { state, updateFav } = useApp();
  const [said, setSaid] = useState('');
  if (!enabled || !track) return null;
  const key = trackKey(track.id), ragi = track.artist || '';
  const has = inNitnem(state, key);
  const go = () => {
    updateFav((s) => (inNitnem(s, key) ? removeFromNitnem(s, key) : addToNitnem(s, { key, title: track.title, sub: ragi || undefined })));
    setSaid(has ? N.removed : N.added);
  };
  const pill = <Pill label={has ? N.in : N.add} icon={has ? 'checkmark-circle' : 'folder'} active={has} onPress={go} accessibilityLabel={has ? N.inLabel(track.title, ragi) : N.addLabel(track.title, ragi)} />;
  return (
    <View>
      {navy ? <View style={{ paddingTop: 6 }}><RowContext.Provider value={{ navy: true }}>{pill}</RowContext.Provider></View> : pill}
      <Text accessibilityLiveRegion="polite" style={{ height: 0, width: 0, opacity: 0 }}>{said}</Text>
    </View>
  );
}

// Asks the Library for each track, a few at a time. The server answers only for licensed, shown tracks, so anything else is null.
// Our own recordings have no page of their own there: they are in the list of every bani's recordings.
export async function resolveTracks(entries: Pick<NitnemEntry, 'trackId'>[]): Promise<Map<string, LibraryTrack | null>> {
  const out = new Map<string, LibraryTrack | null>();
  const own = entries.slice(0, 100).filter((e) => isOwnId(e.trackId)), list = entries.slice(0, 100).filter((e) => !isOwnId(e.trackId));
  if (own.length) {
    const all = await getJson('banis').then((raw) => Object.values(parseLibraryBanis(raw, API_URL)).flat(), () => []);
    for (const e of own) out.set(e.trackId, all.find((t) => t.id === e.trackId) ?? null);
  }
  for (let i = 0; i < list.length; i += 6) {
    await Promise.all(list.slice(i, i + 6).map(async (e) => {
      try { out.set(e.trackId, parseTrack(await getJson(`track/${encodeURIComponent(e.trackId)}`))); } catch { out.set(e.trackId, null); }
    }));
  }
  return out;
}

// "Play the whole Nitnem folder": the folder's order, in the one shared player, each recitation resuming where it was left.
export function NitnemPlayAll({ why }: { why?: boolean }) { // why: the folder holds banis but no recitation, so it says how to add one
  const t = useTheme();
  const N = useNitnemWords();
  const { state } = useApp();
  const { playList } = useListen();
  const off = useOffline();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const entries = nitnemEntries(state);
  const go = async () => {
    setBusy(true); setMsg(N.playing);
    const [res, left] = await Promise.all([resolveTracks(entries), readNitnemLeft()]);
    const plan = planPlay(entries, res);
    setBusy(false);
    if (!plan.tracks.length) { setMsg(N.none); return; }
    playList(plan.tracks.map((x) => toListenItem(x, off.fileFor(x.id))), startAt(plan.tracks, left.last), { collection: 'paath' });
    setMsg([plan.missing.length ? N.missing(plan.missing.length) : '', plan.tooMany ? N.tooMany(100) : ''].filter(Boolean).join(' '));
  };
  return (
    <View style={{ gap: space.sm }}>
      <Button title={N.playAll} icon="play" onPress={go} disabled={busy || entries.length === 0} accessibilityLabel={`${N.playAll}. ${N.resumeAt}`} />
      {why && !entries.length ? <Text style={[typo('small', N.empty), { color: t.sub }]}>{N.empty}</Text> : null}
      {msg ? <Text accessibilityLiveRegion="polite" style={[typo('small', msg), { color: t.sub }]}>{msg}</Text> : null}
    </View>
  );
}
