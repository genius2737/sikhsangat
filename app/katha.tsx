import React from 'react';
import { Stack } from 'expo-router';
import { Card, P, Screen } from '@/ui';
import { useContent } from '@/content';
import { OfficialLinks } from '@/officiallinks/OfficialLinks';
import { TEXT } from '@/officiallinks/logic';

// Katha (feat_katha, off by default): katha and kirtan with katha from SikhNet Play and SikhLive.com, as links to each
// source's own page with credit (the dashboard list Katha: official links). Nothing is downloaded or stored here.
export default function Katha() {
  const { on } = useContent();
  if (!on('katha')) return <Screen><Stack.Screen options={{ title: TEXT.kathaTitle }} /><Card><P>{TEXT.kathaOff}</P></Card></Screen>;
  return (
    <Screen>
      <Stack.Screen options={{ title: TEXT.kathaTitle }} />
      <OfficialLinks list="katha_links" intro={TEXT.kathaIntro} />
    </Screen>
  );
}
