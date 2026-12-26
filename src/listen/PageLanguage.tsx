// The language of one page (Kirtan library, SikhNet Play), at the end of it: the app's own language is what it opens in, so
// this is for the few who want this page in another one, and it no longer stands before what they came for.
import React from 'react';
import { Text, View } from 'react-native';
import { Pill, typo, useTheme } from '@/ui';
import { chromeText } from '@/words/words';
import { LANGS, type Lang } from '@/kirtanlibrary/logic';

export function PageLanguage({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  const t = useTheme();
  const words = chromeText(lang, 'Language of this page');
  return (
    <View style={{ marginTop: 28 }}>
      <Text style={[typo('small', words), { color: t.sub, marginBottom: 8 }]}>{words}</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={words} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {LANGS.map((x) => <Pill key={x.id} label={x.label} active={lang === x.id} onPress={() => setLang(x.id)} accessibilityLabel={x.label} />)}
      </View>
    </View>
  );
}
