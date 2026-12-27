// At the end of a bani opened from a list (a part of the day in Nitnem, a gutka): the next one in that list, so the paath
// goes on with one press. After the last one, the way back to the list.
import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, typo, useTheme } from '@/ui';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { baniHref, baniLabel, type Gutka } from '@/readaudio/useGutka';

export function NextBani({ gutka }: { gutka?: Gutka }) {
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  if (!gutka) return null;
  const next = gutka.ids[gutka.ids.indexOf(gutka.here) + 1];
  const line = next ? ct('Next: {name}', { name: baniLabel(lang, next) }) : ct('This is the last bani of this list.');
  return (
    <View style={{ marginTop: 24, gap: 8 }}>
      <Text style={[typo('body', line), { color: t.sub, textAlign: 'center' }]}>{line}</Text>
      {next ? <Button title={ct('Read the next bani')} tone="accent" icon="arrow-forward" accessibilityLabel={`${ct('Read the next bani')}. ${line}`} onPress={() => router.replace(baniHref(next, gutka.ids))} />
        : router.canGoBack() ? <Button title={ct('Back to the list')} tone="ghost" icon="list" onPress={() => router.back()} /> : null}
    </View>
  );
}
