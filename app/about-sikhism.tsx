import React, { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Linked } from '@/topics/Linked';
import { fonts, typo, useTheme, column } from '@/ui';
import { Divider } from '@/art';
import { useContent } from '@/content';
import { NothingYet, ReviewGate, Sources } from '@/review/components';
import { WordLangChooser } from '@/reading/LanguageChooser';
import { InLangs } from '@/reading/Written';
import { useWordLangs } from '@/reading/letters';
import { FLAG, aboutParts } from '@/review/logic';

// About Sikhism (feat_about_sikhism, waiting for review: backend/review.js): a short introduction in English, Punjabi and
// Hindi, in our own words, editable in the dashboard. Part of Sikh History.
export default function AboutSikhism() {
  const t = useTheme();
  const { content } = useContent();
  const lang = useWordLangs()[0][0]; // the title is in the first of the chosen languages
  const parts = useMemo(() => aboutParts(content.about_sikhism), [content.about_sikhism]);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.reader }} contentContainerStyle={[column, { padding: 20, paddingBottom: 48 }]}>
      <Stack.Screen options={{ title: lang === 'pa' ? 'ਸਿੱਖ ਧਰਮ ਬਾਰੇ' : lang === 'hi' ? 'सिख धर्म के बारे में' : 'About Sikhism', headerStyle: { backgroundColor: t.reader } }} />
      <ReviewGate flag={FLAG.about} name="About Sikhism">
        {parts.length ? <WordLangChooser /> : <NothingYet />}
        {parts.map((p, n) => (
          <View key={p.id} style={{ marginTop: n ? 0 : 20 }}>
            {n ? <Divider /> : null}
            <InLangs texts={p.text}>
              {(text, l) => (
                <>
                  <Text accessibilityRole="header" style={[typo('title', p.heading[l] || p.heading.en), { color: t.ink }]}>{p.heading[l] || p.heading.en}</Text>
                  <View style={{ marginTop: 10 }}><Linked text={text} lang={l} gap={10} style={{ fontSize: 18, lineHeight: l === 'en' ? 30 : 35 }} /></View>
                </>
              )}
            </InLangs>
            <Sources list={p.sources} />
          </View>
        ))}
      </ReviewGate>
    </ScrollView>
  );
}
