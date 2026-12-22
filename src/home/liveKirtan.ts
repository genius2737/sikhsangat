// Two small Home additions (gapsA), each behind its own switch, off by default. No React Native imports, so Node can
// test them (src/home/liveKirtan.test.mjs).
//   feat_home_live_kirtan: a Live kirtan row on Home, one tap to Radio (feat_radio) or Amritvela Trust (feat_amritvela).
//     Each row shows only while its own screen is switched on; with both off there is no row at all.
//   feat_home_dasam: a Dasam Granth tile in Home's Explore grid, opening the existing Dasam Bani source screen
//     (app/granths/source.tsx, src: 'D'). Shown only while Granths and Banis (feat_sources) is on.
// The words are the ones More already uses for these two screens (app/(tabs)/more.tsx), so they read the same.

export type LiveKirtanLink = { key: 'radio' | 'amritvela'; icon: 'radio' | 'sunrise'; label: string; detail: string; href: '/radio' | '/amritvela' };

// `on` takes the name without feat_, as useContent().on does.
export function liveKirtanLinks(on: (f: string) => boolean): LiveKirtanLink[] {
  if (!on('home_live_kirtan')) return [];
  const out: LiveKirtanLink[] = [];
  if (on('radio')) out.push({ key: 'radio', icon: 'radio', label: 'Radio', detail: 'SikhNet and Gurdwara channels', href: '/radio' });
  if (on('amritvela')) out.push({ key: 'amritvela', icon: 'sunrise', label: 'Amritvela Trust', detail: 'Watch their live kirtan', href: '/amritvela' });
  return out;
}

// The section heading over the rows.
export const LIVE_KIRTAN_TITLE = 'Live kirtan';

export const dasamTileOn = (on: (f: string) => boolean) => on('home_dasam') && on('sources');
export const DASAM_TILE = { label: 'Dasam Granth', pathname: '/granths/source', params: { src: 'D' } } as const;
