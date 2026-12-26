// One text of our own pages (a sakhi, a life, a term) in the languages the person chose: one after another, each under
// the name of its language when there are two or more. A language it is not written in yet is said so, once, in plain
// words; nothing is translated here.
import React from 'react';
import { Text, View } from 'react-native';
import { typo, useTheme } from '@/ui';
import { useAppLang } from '@/onboarding/store';
import { LANG_OWN } from './LanguageChooser';
import { useWordLangs } from './letters';
import { written, type WordLang } from './choice';
import { rt } from './text';

// `quiet`: say nothing about a missing language (a short line in a list, whose full page says it).
export function InLangs({ texts, children, quiet, gap = 14 }: { texts: Partial<Record<WordLang, string>>; children: (text: string, lang: WordLang) => React.ReactNode; quiet?: boolean; gap?: number }) {
  const t = useTheme();
  const app = useAppLang();
  const [langs] = useWordLangs();
  const { shown, missing } = written(langs, texts);
  if (!shown.length) return null;
  return (
    <View style={{ gap }}>
      {shown.map((x) => (
        <View key={x.lang}>
          {shown.length > 1 && !quiet ? <Text style={[typo('small', LANG_OWN[x.lang]), { color: t.sub, marginBottom: 4 }]}>{LANG_OWN[x.lang]}</Text> : null}
          {children(x.text, x.lang)}
        </View>
      ))}
      {quiet ? null : missing.map((l) => { const s = rt(l === 'pa' ? 'notYetPa' : l === 'hi' ? 'notYetHi' : 'notYetEn', app); return <Text key={l} style={[typo('small', s), { color: t.sub }]}>{s}</Text>; })}
    </View>
  );
}
