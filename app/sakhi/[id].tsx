import React from 'react';
import { useLocalSearchParams, Stack } from 'expo-router';
import { H, P, Screen } from '@/ui';
import { useContent } from '@/content';

export default function Sakhi() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useContent().content.sakhis.find((x) => x.id === id);
  if (!s) return <Screen><P>Story not found.</P></Screen>;
  return (<Screen><Stack.Screen options={{ title: s.title }} /><H>{s.title}</H><P muted style={{ marginBottom: 12 }}>{s.guru}</P><P style={{ lineHeight: 26 }}>{s.body}</P></Screen>);
}
