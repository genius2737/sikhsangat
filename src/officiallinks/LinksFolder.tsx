import React from 'react';
import { Stack } from 'expo-router';
import { Screen } from '@/ui';
import { useContent } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { EmptyListen, OnboardListen, OnboardRead, OnboardSangat, SangatKirtan } from '@/art';
import { Opener } from '@/listen/page';
import { StateNote } from '@/page/parts';
import { OfficialLinks } from './OfficialLinks';
import { LISTS, type ListId } from './logic';
import { HomeButton } from '@/page/WayOn';

// Each folder opens with its own picture; History has the Gurus card instead.
const PICTURE: Partial<Record<ListId, React.ComponentProps<typeof Opener>['art']>> = {
  katha_links: OnboardRead, speeches_links: OnboardSangat, videos_links: OnboardListen, dhadi_links: SangatKirtan, meditative_links: SangatKirtan,
};

// One folder of official links (Katha, Videos, Speeches, Dhadi Vaar and SikhSong, History): its own screen in More,
// behind its own switch (LISTS[list].flag, off by default). The list comes first so its rows, each with Opens official
// site, are on the first screen; `top` (History's Gurus card) sits above it. Nothing is downloaded or stored here.
export function LinksFolder({ list, title, intro, off, top, sectionTop }: { list: ListId; title: string; intro: string; off: string; top?: React.ReactNode; sectionTop?: Record<string, React.ReactNode> }) {
  const { on } = useContent();
  const ct = useChrome();
  if (!on(LISTS[list].flag)) return <Screen><Stack.Screen options={{ title: ct(title) }} /><StateNote art={EmptyListen} body={ct(off)}><HomeButton /></StateNote></Screen>;
  return (
    <Screen grid>
      <Stack.Screen options={{ title: ct(title) }} />
      {top}
      <Opener art={PICTURE[list]} width={240}>{ct(intro)}</Opener>
      <OfficialLinks list={list} sectionTop={sectionTop} />
    </Screen>
  );
}
