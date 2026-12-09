import React, { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { H, P, fonts, type, useTheme } from '@/ui';
import { Divider, EmptyOffline } from '@/art';
import { EmptyState } from '@/page/parts';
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
    <ScrollView style={{ flex: 1, backgroundColor: t.reader }} contentContainerStyle={{ padding: 20, paddingBottom: 48 }}>
      <Stack.Screen options={{ title: 'About Sikhism', headerStyle: { backgroundColor: t.reader } }} />
      <H>{lang === 'pa' ? 'ਸਿੱਖ ਧਰਮ ਬਾਰੇ' : lang === 'hi' ? 'सिख धर्म के बारे में' : 'About Sikhism'}</H>
      <ReviewGate flag={FLAG.about} name="About Sikhism">
        <LangPills lang={lang} onChange={setLang} />
        {parts.length ? null : <EmptyState art={EmptyOffline} text="Nothing here yet. Connect to the internet, then open this page again." />}
        {parts.map((p, n) => (
          <View key={p.id} style={{ marginTop: n ? 0 : 20 }}>
            {n ? <Divider /> : null}
            <Text accessibilityRole="header" style={[type.title, { color: t.ink, fontFamily: lang === 'pa' ? fonts.gurmukhi : type.title.fontFamily, lineHeight: lang === 'pa' ? 48 : type.title.lineHeight }]}>{p.heading}</Text>
            {paragraphs(p.text).map((x, i) => <P key={i} style={{ marginTop: 10, fontFamily: body, fontSize: 18, lineHeight: lang === 'pa' ? 35 : 30 }}>{x}</P>)}
            <Sources list={p.sources} />
          </View>
        ))}
      </ReviewGate>
    </ScrollView>
  );
}
