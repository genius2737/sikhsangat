// The Home sections a person can show, hide and reorder (Settings > Display), and which of them exist just now.
import type { HomeSection } from './logic';

export const HOME_NAMES: Record<HomeSection, string> = {
  picture: 'Greeting and date',
  hukamnama: "Today's Hukamnama",
  nitnemNow: 'Nitnem for this time of day',
  reading: 'Continue reading',
  simran: 'Simran today',
  listening: 'Listening and coming days',
  news: 'News',
  story: 'Story of the day',
  explore: 'Explore',
};

// Rows drawn close together, as one group.
export const ROW_SECTIONS: readonly HomeSection[] = ['reading', 'simran', 'listening', 'news'];

// Only sections whose features are switched on are listed. With the polished top card, the Hukamnama is part of it.
export function listedSections(order: HomeSection[], on: (f: string) => boolean, o: { polish: boolean; hasApi: boolean }): HomeSection[] {
  const has: Record<HomeSection, boolean> = {
    picture: true,
    hukamnama: on('hukamnama') && !o.polish,
    nitnemNow: on('home_nitnem_now') && on('nitnem'),
    reading: on('nitnem') || on('sggs'),
    simran: on('simran') || on('points'),
    // The Live kirtan rows (feat_home_live_kirtan, src/home/liveKirtan.ts) sit in this section too.
    listening: on('listen') || on('calendar') || (on('home_live_kirtan') && (on('radio') || on('amritvela'))),
    news: on('news') && o.hasApi,
    story: on('sakhis'),
    explore: true,
  };
  return order.filter((id) => has[id]);
}
