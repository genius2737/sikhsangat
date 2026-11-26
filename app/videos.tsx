import React from 'react';
import { Stack } from 'expo-router';
import { Card, P, Screen } from '@/ui';
import { useContent } from '@/content';
import { OfficialLinks } from '@/officiallinks/OfficialLinks';
import { TEXT } from '@/officiallinks/logic';

// Videos and more (feat_videos, off by default): four sections from SikhLive.com (Videos, Speeches, Dhadi Vaar and
// SikhSong), as links to the official pages with credit (the dashboard list Videos, Speeches, Dhadi Vaar, SikhSong).
// Videos play on the official page: they are never downloaded or hosted here.
export default function Videos() {
  const { on } = useContent();
  if (!on('videos')) return <Screen><Stack.Screen options={{ title: TEXT.mediaTitle }} /><Card><P>{TEXT.mediaOff}</P></Card></Screen>;
  return (
    <Screen>
      <Stack.Screen options={{ title: TEXT.mediaTitle }} />
      <OfficialLinks list="media_links" intro={TEXT.mediaIntro} />
    </Screen>
  );
}
