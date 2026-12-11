// The way into Seva and streak from Home and Simran (feat_points): today's diya in a line. Nothing while it is off.
import React from 'react';
import { Text } from 'react-native';
import { router } from 'expo-router';
import { typo, useTheme } from '@/ui';
import { HomeRow } from '@/home/HomeRow';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { usePoints } from './store';
import { WORDS } from './strings';

export function SevaLink() {
  const { on } = useContent();
  return on('points') ? <Row /> : null;
}

function Row() {
  const t = useTheme();
  const lang = useAppLang(); // Home speaks the app language, whatever chip was tapped on the Seva screen
  const w = WORDS[lang];
  const { overview } = usePoints();
  const lit = overview.today.paath + overview.today.mala > 0;
  const line = lit ? w.homeLit(overview.streak.current) : w.homeWaiting;
  return (
    <HomeRow icon="diya" onPress={() => router.push('/seva')} accessibilityLabel={`${w.title}. ${line}`}>
      <Text style={[typo('small', w.title), { color: t.sub }]}>{w.title}</Text>
      <Text style={[typo('heading', line), { color: t.ink }]}>{line}</Text>
    </HomeRow>
  );
}
