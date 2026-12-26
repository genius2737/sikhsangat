// Pangti of the day and Status cards are the two halves of one thing, a line of Gurbani as a picture to keep or send, so
// More has one tile for them (JOINED in src/more/sections.ts) and each page has this at its top to go to the other.
// Nothing while either is switched off.
import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Pill } from '@/ui';
import { useContent } from '@/content';
import { chromeText } from '@/words/words';

export function CardPages({ here, lang }: { here: 'daily-quote' | 'status-cards'; lang: string }) {
  const { on } = useContent();
  if (!on('daily_quote') || !on('status_cards')) return null;
  const pages = [{ id: 'daily-quote', label: 'Pangti of the day' }, { id: 'status-cards', label: 'Status cards' }] as const;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
      {/* Replaced, not opened on top: Back leaves the two together. */}
      {pages.map((p) => <Pill key={p.id} label={chromeText(lang as 'en', p.label)} active={p.id === here} onPress={() => { if (p.id !== here) router.replace((p.id === 'daily-quote' ? '/daily-quote' : '/status-cards') as never); }} />)}
    </View>
  );
}
