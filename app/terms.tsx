import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { Card, H, MIN_TOUCH, P, fonts, radius, type, useTheme } from '@/ui';
import { TextBox } from '@/keyboard/Keyboard';
import { useContent } from '@/content';
import { LangPills, ReviewGate, Sources, useLang } from '@/review/components';
import { FLAG, filterTerms, termMeaning, toTerms } from '@/review/logic';

// Sikh terms and meanings (feat_sikh_terms, waiting for review: backend/review.js). Searchable in English, Punjabi and
// Hindi; the meaning shows in the chosen language. Part of Sikh History.
export default function Terms() {
  const t = useTheme();
  const { content } = useContent();
  const all = useMemo(() => toTerms(content.sikh_terms), [content.sikh_terms]);
  const [q, setQ] = useState('');
  const [lang, setLang] = useLang('terms');
  const [open, setOpen] = useState<string | null>(null);
  const list = useMemo(() => filterTerms(all, q), [all, q]);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: 'Sikh terms' }} />
      <H>Sikh terms and meanings</H>
      <P muted style={{ marginBottom: 12 }}>Words you hear at the gurdwara, explained simply. Search in English, ਪੰਜਾਬੀ or हिंदी.</P>
      <ReviewGate flag={FLAG.terms} name="Sikh terms">
        <LangPills lang={lang} onChange={setLang} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: MIN_TOUCH + 4, paddingLeft: 14, borderRadius: radius.chip, backgroundColor: t.card, borderWidth: 1, borderColor: t.line, marginVertical: 12 }}>
          <Ionicons name="search" size={18} color={t.icon} />
          <TextBox value={q} onChangeText={setQ} placeholder="Search a word" placeholderTextColor={t.sub} accessibilityLabel="Search Sikh terms"
            returnKeyType="search" autoCorrect={false} autoCapitalize="none" style={{ flex: 1, fontFamily: fonts.body, fontSize: 16, color: t.ink, paddingVertical: 10 }} />
          {q ? (
            <Pressable onPress={() => setQ('')} accessibilityRole="button" accessibilityLabel="Clear search" style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="close-circle" size={20} color={t.sub} />
            </Pressable>
          ) : null}
        </View>
        <Text accessibilityLiveRegion="polite" style={[type.small, { color: t.sub, marginBottom: 8 }]}>{list.length === 1 ? '1 term' : `${list.length} terms`}</Text>
        {list.map((x) => (
          <Card key={x.id} onPress={() => setOpen(open === x.id ? null : x.id)} accessibilityLabel={`${x.term}: ${termMeaning(x, lang)}`}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 10 }}>
              <Text style={[type.heading, { color: t.ink }]}>{x.term}</Text>
              <Text style={[type.body, { color: t.ink, fontFamily: fonts.gurmukhi }]}>{x.gurmukhi}</Text>
              {x.hindi ? <Text style={[type.body, { color: t.sub }]}>{x.hindi}</Text> : null}
            </View>
            <Text style={[type.body, { color: t.ink, marginTop: 6, fontFamily: lang === 'pa' ? fonts.gurmukhi : fonts.body }]}>{termMeaning(x, lang)}</Text>
            {open === x.id ? <Sources list={x.sources} /> : null}
          </Card>
        ))}
        {all.length && !list.length ? <P muted>Nothing matches. Try another word.</P> : null}
      </ReviewGate>
    </ScrollView>
  );
}
