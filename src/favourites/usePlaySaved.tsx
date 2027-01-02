// Playing from the Saved page (app/favorites.tsx, FavFolders.tsx): one press on a saved recording plays it, with the other
// saved recordings of the list after it; a YouTube one opens its player at the foot of the page, a video file under its
// row. What a press does is worked out in ./recordings.ts.
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { router } from 'expo-router';
import { useApp } from '@/store';
import { API_URL } from '@/content';
import { useTheme, type IconName } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { useAppLang } from '@/onboarding/store';
import { PlayMark } from '@/listen/page';
import { useListen } from '@/listen/PlayerProvider';
import type { ListenItem } from '@/listen/logic';
import { useOffline } from '@/library/offline';
import { toListenItem } from '@/library/logic';
import { readPage } from '@/pageaudio/hooks';
import { playerItems, words } from '@/pageaudio/logic';
import VideoPlayer from '@/pageaudio/VideoPlayer';
import { openLink } from '@/links/open';
import { useInPage, useOwnPlayer } from '@/inpage/hooks';
import { openInPage } from '@/inpage/store';
import { useQualities } from '@/radio/quality';
import { pickedQuality, stationIds, stationItem } from '@/radio/logic';
import { resolveTracks } from './NitnemFolder';
import { useStations } from './PlayingSave';
import { kindOf, type Meta } from './logic';
import { playOf, playerItem, saveListen } from './recordings';

const AHEAD = 20; // saved recordings looked up at once for the rest of the list
const found = new Map<string, ListenItem>(); // looked up in this session: a second press starts at once

export function usePlaySaved() {
  const th = useTheme();
  const ct = useChrome();
  const lang = useAppLang();
  const { state } = useApp();
  const { item, phase, play, playList, toggle } = useListen();
  const off = useOffline();
  const inPage = useInPage();
  const stations = useStations();
  const qualities = useQualities();
  const [busy, setBusy] = useState('');
  const [failed, setFailed] = useState('');
  const [film, setFilm] = useState('');
  useOwnPlayer(!!film, () => setFilm('')); // one sound at a time
  const asked = useRef(0);
  useEffect(() => () => { asked.current = -1; }, []);

  const meta = (key: string): Meta | undefined => state.favMeta[key];
  const planOf = (key: string) => playOf(key, meta(key), API_URL);
  const stationOf = (key: string) => (kindOf(key) === 'radio' ? stations.find((s) => stationIds(s).includes(key.slice(6))) : undefined);
  const station = (key: string) => {
    const st = stationOf(key);
    if (!st) { const kept = meta(key)?.play?.url ? playerItem(meta(key), '', API_URL) : null; return { item: kept, embed: '', title: '' }; }
    const row = pickedQuality(st, qualities[st.label]);
    return { item: stationItem(row), embed: row.embed || '', title: st.label };
  };
  // The recording as the player takes it, when nothing has to be asked for first.
  const known = (key: string): ListenItem | null => {
    const p = planOf(key);
    if (p?.how === 'audio') return p.item;
    const file = p?.how === 'track' ? off.fileFor(p.id) : null; // kept on this phone: plays with no internet too
    if (p?.how === 'track' && file) return { key: `library:${p.id}`, id: p.id, kind: 'library', title: meta(key)?.title || '', artist: meta(key)?.sub || '', theme: '', note: '', url: file, license: '' };
    return found.get(key) ?? null;
  };
  const lookUp = async (keys: string[]) => {
    const tracks = keys.flatMap((key) => { const p = planOf(key); return p?.how === 'track' ? [{ key, p }] : []; });
    const got = tracks.length ? await resolveTracks(tracks.map((x) => ({ trackId: x.p.id }))) : new Map();
    for (const { key, p } of tracks) { const t = got.get(p.id), it = t ? toListenItem(t) : p.own; if (it) found.set(key, it); }
    await Promise.all(keys.map(async (key) => {
      const p = planOf(key);
      if (p?.how !== 'find') return;
      const r = await readPage(p.url);
      const it = r.state === 'ready' ? playerItems(r.answer, meta(key)?.title)[0] : null;
      if (it) found.set(key, it);
    }));
  };

  // The saved video after this one, for the player's Next.
  const nextFilm = (key: string, keys: string[]) => {
    const films = keys.filter((k) => planOf(k)?.how === 'embed' && kindOf(k) === kindOf(key)), n = films[films.indexOf(key) + 1];
    return films.includes(key) && n ? { title: meta(n)?.title || '', go: () => { press(n, keys); } } : undefined;
  };
  const press = async (key: string, keys: string[]): Promise<void> => {
    const p = planOf(key), title = meta(key)?.title || '';
    setFailed('');
    if (isCurrent(key)) { toggle(); return; }
    if (kindOf(key) === 'radio') {
      const s = station(key);
      if (s.item) play(s.item);
      else if (!s.embed || !openInPage(s.embed, { title: title || s.title, save: { key, title: title || s.title } })) router.push('/radio');
      return;
    }
    if (!p) return;
    if (p.how === 'private') { router.push({ pathname: '/my-library', params: { play: p.id } } as never); return; }
    if (p.how === 'inline') { setFilm(film === key ? '' : key); return; }
    if (p.how === 'embed' && openInPage(p.url, { title, source: meta(key)?.sub, save: { ...(meta(key) ?? { title }), key }, next: nextFilm(key, keys) })) return;
    if (p.how === 'embed' || p.how === 'page') { if (!openLink(p.url, { title })) setFailed(key); return; }
    const mine = ++asked.current;
    if (!known(key)) { setBusy(key); await lookUp([key]).catch(() => {}); if (asked.current !== mine) return; }
    setBusy('');
    if (!known(key)) { setFailed(key); return; }
    const list = keys.filter((k) => { const how = planOf(k)?.how; return how === 'audio' || how === 'track' || how === 'find'; });
    const ready = list.filter(known);
    let rest = list.filter((k) => !known(k));
    const more = async () => {
      const now = rest.slice(0, AHEAD);
      rest = rest.slice(AHEAD);
      await lookUp(now).catch(() => {});
      return { items: now.flatMap((k) => found.get(k) ?? []), done: !rest.length };
    };
    playList(ready.map((k) => known(k)!), ready.indexOf(key), { collection: 'other', ...(rest.length ? { more } : {}) });
  };

  const playingKey = item && item.kind !== 'radio' ? saveListen(item, API_URL)?.key : '';
  const isCurrent = (key: string): boolean => (item?.kind === 'radio' ? kindOf(key) === 'radio' && (key === `radio:${item.id}` || !!(stationOf(key) && stationIds(stationOf(key)!).includes(item.id))) : !!playingKey && key === playingKey && kindOf(key) !== 'hukamnama');

  // What a saved row shows; null: not something to hear or watch, so the row opens as it always did.
  const look = (key: string, title: string) => {
    const kind = kindOf(key), p = planOf(key);
    if (kind !== 'radio' && !p) return null;
    const opens = p?.how === 'page' || p?.how === 'private';
    const current = isCurrent(key) || film === key || (p?.how === 'embed' && inPage?.save?.key === key) || (kind === 'radio' && inPage?.save?.key === key);
    const playing = isCurrent(key) && phase !== 'paused' && phase !== 'error';
    const note = failed === key || (isCurrent(key) && phase === 'error') ? ct("Couldn't play. Tap to try again.") : opens && p?.how === 'page' ? words('opens', lang) : '';
    const sign: IconName | undefined = opens ? 'list' : film === key ? 'close' : undefined;
    return {
      note, lists: opens && failed !== key && !isCurrent(key), // the note only says that a page of recordings opens: who it is from tells more
      label: opens ? title : film === key ? `${words('close', lang)}: ${title}` : ct(playing ? 'Pause {title}' : 'Play {title}', { title }),
      mark: busy === key ? <View style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={th.icon} /></View>
        : <PlayMark icon={sign} playing={playing} current={current} />,
      under: film === key && p?.how === 'inline' ? <View style={{ paddingBottom: 12 }}><VideoPlayer url={p.url} label={title} onFailed={() => { setFilm(''); setFailed(key); }} /></View> : null,
    };
  };
  return { press, look };
}
