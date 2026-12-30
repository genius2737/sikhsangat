// Job 209: what a screen needs from the in-page player.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useFocusEffect } from 'expo-router';
import { Platform } from 'react-native';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { sound } from '@/listen/oneSound';
import { useAppLang } from '@/onboarding/store';
import { noPlayerNote, playLabel, playsHereText, rowPlay } from './logic';
import { inPageNow, onInPage } from './store';

export const useInPage = () => useSyncExternalStore(onInPage, inPageNow, inPageNow);

// A screen's own player (a station's frame, YouTube, a video, a recording of the learner). While `open` it is the one sound of
// the app: whatever sounded before stops, and `close` is called when any other sound starts and when another page opens over
// this screen, so nothing plays on behind a page. It only ever stops, never starts. `family`: see src/listen/oneSound.ts.
export function useOwnPlayer(open: boolean, close: () => void, family?: string) {
  const shut = useRef(close);
  shut.current = close;
  const [me] = useState(() => sound(() => shut.current(), family));
  useEffect(() => me.off, [me]);
  useEffect(() => { if (open) me.starts(); }, [open, me]);
  useFocusEffect(useCallback(() => () => shut.current(), []));
}

// A provider's player that stands on its page all the time (src/listen/OfficialEmbed.tsx, `onPressed`): the first press in it
// stops every other sound; when another one starts, or another page opens over this one, it is put back to its beginning,
// silent. One that was never pressed is left alone. Use: const { round, pressed } = useEmbedTurn(); key={round} onPressed={pressed}
export function useEmbedTurn() {
  const [round, setRound] = useState(0);
  const used = useRef(false);
  const stop = useCallback(() => { if (used.current) { used.current = false; setRound((n) => n + 1); } }, []);
  const [me] = useState(() => sound(stop));
  useEffect(() => me.off, [me]);
  useFocusEffect(useCallback(() => stop, [stop]));
  const pressed = useCallback(() => { used.current = true; me.starts(); }, [me]);
  return { round, pressed };
}

// One player at a time: stop a screen's own player when a row's player opens. It only ever stops, never starts.
export function useStopForInPage(stop: () => void) {
  const now = useInPage();
  useEffect(() => { if (now) stop(); }, [now]); // eslint-disable-line react-hooks/exhaustive-deps
  return now;
}

// The same when the app's own player starts (the small player, a recording's row): a screen's own player stops.
export function useStopForPlayer(stop: () => void) {
  const { phase } = useListen();
  const plays = phase === 'playing' || phase === 'loading' || phase === 'buffering';
  useEffect(() => { if (plays) stop(); }, [plays]); // eslint-disable-line react-hooks/exhaustive-deps
}

// What a list row says and offers for its link (null while the switch is off; it is always on since 19 Dec 2026).
// play: the row gets the Play button (name: its accessibility label; words: the line under the title).
// `shown`: the language picked on a page that has its own language chips; the app's language otherwise.
export function useRowPlay(shown?: ReturnType<typeof useAppLang>) {
  const { on } = useContent();
  const app = useAppLang();
  const lang = shown ?? app;
  if (!on('inpage_play')) return null;
  return (url: string, title: string) => {
    if (rowPlay(url)) return { play: true, name: playLabel(title, lang), words: playsHereText(lang) };
    const words = noPlayerNote(url, { platform: Platform.OS }, lang);
    return { play: false, name: `${title}. ${words}`, words };
  };
}
