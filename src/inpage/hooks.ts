// Job 209: what a screen needs from the in-page player.
import { useEffect, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { framedOnWeb, noPlayerNote, playLabel, playsHereText, rowPlay } from './logic';
import { inPageNow, onInPage } from './store';

export const useInPage = () => useSyncExternalStore(onInPage, inPageNow, inPageNow);

// One player at a time: stop a screen's own player when a row's player opens. It only ever stops, never starts.
export function useStopForInPage(stop: () => void) {
  const now = useInPage();
  useEffect(() => { if (now) stop(); }, [now]); // eslint-disable-line react-hooks/exhaustive-deps
  return now;
}

// What a list row says and offers for its link. null while the switch is off: the row stays as before.
// play: the row gets the Play button (name: its accessibility label; words: the line under the title).
export function useRowPlay() {
  const { on } = useContent();
  const lang = useAppLang();
  if (!on('inpage_play')) return null;
  return (url: string, title: string) => {
    if (rowPlay(url)) return { play: true, name: playLabel(title, lang), words: playsHereText(lang) };
    const framed = framedOnWeb(url, { sikhnetLinks: on('sikhnet_links') });
    // feat_stay_in_app: the website's card has no "Open the website" button, so the note never promises one.
    const words = noPlayerNote(url, { platform: Platform.OS, framed, external: on('inapp_links') && !on('stay_in_app') }, lang);
    return { play: false, name: `${title}. ${words}`, words };
  };
}
