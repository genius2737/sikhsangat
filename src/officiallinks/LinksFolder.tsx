import React from 'react';
import { Stack } from 'expo-router';
import { Card, P, Screen } from '@/ui';
import { useContent } from '@/content';
import { OfficialLinks } from './OfficialLinks';
import { LISTS, type ListId } from './logic';

// One folder of official links (Katha, Videos, Speeches, Dhadi Vaar and SikhSong, History): its own screen in More,
// behind its own switch (LISTS[list].flag, off by default). The list comes first so its rows, each with Opens official
// site, are on the first screen; `top` (History's Gurus card) sits above it. Nothing is downloaded or stored here.
export function LinksFolder({ list, title, intro, off, top, sectionTop }: { list: ListId; title: string; intro: string; off: string; top?: React.ReactNode; sectionTop?: Record<string, React.ReactNode> }) {
  const { on } = useContent();
  if (!on(LISTS[list].flag)) return <Screen><Stack.Screen options={{ title }} /><Card><P>{off}</P></Card></Screen>;
  return (
    <Screen>
      <Stack.Screen options={{ title }} />
      {top}
      <OfficialLinks list={list} intro={intro} sectionTop={sectionTop} />
    </Screen>
  );
}
