// Job 209: what a screen needs from the in-page player.
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { framedOnWeb, noPlayerNote, playLabel, playsHereText, rowPlay } from './logic';
import { inPageNow, onInPage } from './store';

export const useInPage = () => useSyncExternalStore(onInPage, inPageNow, inPageNow);

// What a list row says and offers for its link. null while the switch is off: the row stays as before.
// play: the row gets the Play button (name: its accessibility label; words: the line under the title).
export function useRowPlay() {
  const { on, content } = useContent();
  const lang = useAppLang();
  if (!on('inpage_play')) return null;
  return (url: string, title: string) => {
    if (rowPlay(url)) return { play: true, name: playLabel(title, lang), words: playsHereText(lang) };
    const framed = framedOnWeb(url, { sikhnetLinks: on('sikhnet_links'), ownPlayerScreen: content.config.feat_inapp_external_player === 'on' });
    const words = noPlayerNote(url, { platform: Platform.OS, framed, external: on('inapp_links') }, lang);
    return { play: false, name: `${title}. ${words}`, words };
  };
}
