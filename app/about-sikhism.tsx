import React, { useMemo } from 'react';
import { ScrollView, Text } from 'react-native';
import { Stack } from 'expo-router';
import { Card, H, P, fonts, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { LangPills, ReviewGate, Sources, useLang } from '@/review/components';
import { FLAG, aboutIn, paragraphs } from '@/review/logic';

// About Sikhism (feat_about_sikhism, waiting for review: backend/review.js): a short introduction in English, Punjabi and
// Hindi, in our own words, editable in the dashboard. Part of Sikh History.
export default function AboutSikhism() {
  const t = useTheme();
  const { content } = useContent();
  const [lang, setLang] = useLang('about');
  const parts = useMemo(() => aboutIn(content.about_sikhism, lang), [content.about_sikhism, lang]);
  const body = lang === 'pa' ? fonts.gurmukhi : fonts.body;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 48 }}>
      <Stack.Screen options={{ title: 'About Sikhism' }} />
      <H>{lang === 'pa' ? 'ਸਿੱਖ ਧਰਮ ਬਾਰੇ' : lang === 'hi' ? 'सिख धर्म के बारे में' : 'About Sikhism'}</H>
      <ReviewGate flag={FLAG.about} name="About Sikhism">
        <LangPills lang={lang} onChange={setLang} />
        {parts.map((p) => (
          <Card key={p.id} style={{ marginTop: 12 }}>
            <Text accessibilityRole="header" style={[type.heading, { color: t.ink, fontFamily: lang === 'pa' ? fonts.gurmukhi : undefined }]}>{p.heading}</Text>
            {paragraphs(p.text).map((x, i) => <P key={i} style={{ marginTop: 8, fontFamily: body }}>{x}</P>)}
            <Sources list={p.sources} />
          </Card>
        ))}
      </ReviewGate>
    </ScrollView>
  );
}
