// Amritvela Trust local recordings (feat_amritvela_local): the approved files the server holds, played in the app's own
// player with the Trust's credit line. Nothing autoplays. Any failure leaves the online players on the screen as they are.
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Icon } from '@/art/Icon';
import { TextBox } from '@/keyboard/Keyboard';
import { ListGroup, MIN_TOUCH, radius, SectionTitle, type, typo, useTheme } from '@/ui';
import { API_URL, useContent } from '@/content';
import { WithSave } from '@/favourites/FavSheet';
import { saveListen } from '@/favourites/recordings';
import { useListen } from '@/listen/PlayerProvider';
import SilentChoice from '@/listen/SilentChoice';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';
import { plainFileTitle } from '@/devnotes/logic';
import { useWords } from '@/chrome/useChrome';
import { cleanLocal, clock, filterLocal, listenItem, LOCAL_TEXT, type LocalTrack } from './local';

export function LocalRecordings() {
  const t = useTheme();
  const L = useWords(LOCAL_TEXT);
  const { on, online } = useContent();
  const { item, phase, playList, toggle, silent } = useListen();
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [tracks, setTracks] = useState<LocalTrack[]>([]);
  const [q, setQ] = useState('');
  const enabled = on('amritvela_local') && !!API_URL;
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    setState('loading');
    fetch(`${API_URL}/api/amritvela/local`).then((r) => (r.ok ? r.json() : Promise.reject(new Error('bad'))))
      .then((j) => { if (live) { setTracks(cleanLocal(j)); setState('ready'); } })
      .catch(() => { if (live) setState('error'); });
    return () => { live = false; };
  }, [enabled, online]);
  // Hide developer notes: a row with no title shows its file name; on release it reads as words ("Asa di Vaar 01").
  const hideDev = useHideDevNotes();
  const named = useMemo(() => tracks.map((x) => ({ ...x, title: plainFileTitle(x.title, hideDev) })), [tracks, hideDev]);
  const items = useMemo(() => named.map((x) => listenItem(API_URL, x)).filter((x): x is NonNullable<typeof x> => !!x), [named]);
  const shown = useMemo(() => filterLocal(named, q), [named, q]);
  if (!enabled) return null;
  if (state === 'ready' && !tracks.length) return null; // nothing approved: the screen is exactly as before
  const failed = item?.kind === 'amritvela' && phase === 'error';
  const note = (s: string, live = false) => <Text accessibilityLiveRegion={live ? 'polite' : undefined} style={[typo('small', s), { color: t.sub, marginTop: 6 }]}>{s}</Text>;
  return (
    <View>
      <SectionTitle title={L.heading} />
      {state === 'loading' ? note(online ? L.loading : L.offline, true) : null}
      {state === 'error' ? note(online ? L.error : L.offline, true) : null}
      {state === 'ready' ? (
        <>
          {tracks.length > 8 ? <TextBox value={q} onChangeText={setQ} placeholder={L.search} accessibilityLabel={L.search} style={{ marginTop: 8 }} /> : null}
          <ListGroup>
            {shown.map((x) => {
              const index = items.findIndex((i) => i.id === x.id);
              const mine = index >= 0 && item?.key === items[index].key;
              const playing = mine && (phase === 'playing' || phase === 'loading' || phase === 'buffering');
              const detail = [x.artist || L.artist, x.date, clock(x.durationSec)].filter(Boolean).join(' · ');
              return (
                <WithSave key={x.id} item={index >= 0 ? saveListen(items[index], API_URL) : null}>
                <Pressable onPress={() => { if (mine && phase !== 'error') toggle(); else playList(items, index); }} disabled={index < 0}
                  accessibilityRole="button" accessibilityLabel={`${playing ? L.pause : L.play}: ${x.title}. ${detail}`}
                  style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: MIN_TOUCH, paddingHorizontal: 16, paddingVertical: 8, opacity: pressed ? 0.7 : 1 })}>
                  <View style={{ flex: 1 }}>
                    <Text style={[typo('label', x.title), { color: t.ink }]}>{x.title}</Text>
                    <Text style={[typo('small', detail), { color: t.sub }]}>{detail}</Text>
                  </View>
                  <View style={{ width: 48, height: 48, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center', backgroundColor: playing ? t.sand : 'transparent' }}>
                    <Icon name={playing ? 'pause-circle-outline' : 'play-circle-outline'} size={32} color={t.icon} />
                  </View>
                </Pressable>
                </WithSave>
              );
            })}
          </ListGroup>
          {q && !shown.length ? note(L.none, true) : null}
          {item?.kind === 'amritvela' ? <SilentChoice style={{ marginTop: 12 }} /> : null}
          {failed && silent.step !== 'failed' ? note(L.failed, true) : null}
        </>
      ) : null}
    </View>
  );
}
