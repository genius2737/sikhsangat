// Job 209: what a screen needs from the in-page player.
import { useEffect, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { useAppLang } from '@/onboarding/store';
import { noPlayerNote, playLabel, playsHereText, rowPlay } from './logic';
import { inPageNow, onInPage } from './store';

export const useInPage = () => useSyncExternalStore(onInPage, inPageNow, inPageNow);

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
