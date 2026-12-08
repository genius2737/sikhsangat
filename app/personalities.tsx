import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { Card, H, MIN_TOUCH, P, Pill, fonts, radius, type, useTheme } from '@/ui';
import { TextBox } from '@/keyboard/Keyboard';
import { searchAny } from '@/keyboard/logic';
import { useContent } from '@/content';
import { ReviewGate, Sources } from '@/review/components';
import { FLAG, filterPersonalities, paragraphs, toPersonalities } from '@/review/logic';

// Sikh personalities and martyrs (feat_personalities, waiting for review: backend/review.js). Part of Sikh History:
// our own short pages, each with its sources. The official Warriors and martyrs links stay in the History folder.
export default function Personalities() {
  const t = useTheme();
  const { content, on } = useContent();
  const three = on('keypads');
  const all = useMemo(() => toPersonalities(content.personalities), [content.personalities]);
  const kinds = useMemo(() => ['All', ...new Set(all.map((p) => p.kind).filter(Boolean))], [all]);
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('All');
  const [open, setOpen] = useState<string | null>(null);
  const list = useMemo(() => searchAny(three, q, (s) => filterPersonalities(all, s, kinds.includes(kind) ? kind : 'All')), [three, all, q, kind, kinds]);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: 'Personalities and martyrs' }} />
      <H>Sikh personalities and martyrs</H>
      <P muted style={{ marginBottom: 12 }}>Short pages in our own words, with the sources the facts were checked in.</P>
      <ReviewGate flag={FLAG.personalities} name="Sikh personalities and martyrs">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: MIN_TOUCH + 4, paddingLeft: 14, borderRadius: radius.chip, backgroundColor: t.card, borderWidth: 1, borderColor: t.line, marginBottom: 12 }}>
          <Ionicons name="search" size={18} color={t.icon} />
          <TextBox value={q} onChangeText={setQ} placeholder="Search names" placeholderTextColor={t.sub} accessibilityLabel="Search personalities and martyrs"
            returnKeyType="search" autoCorrect={false} style={{ flex: 1, fontFamily: fonts.body, fontSize: 16, color: t.ink, paddingVertical: 10 }} />
          {q ? (
            <Pressable onPress={() => setQ('')} accessibilityRole="button" accessibilityLabel="Clear search" style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="close-circle" size={20} color={t.sub} />
            </Pressable>
          ) : null}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 12 }}>
          {kinds.map((k) => <Pill key={k} label={k} active={kind === k} onPress={() => setKind(k)} />)}
        </ScrollView>
        {list.map((p) => {
          const isOpen = open === p.id;
          return (
            <Card key={p.id} onPress={() => setOpen(isOpen ? null : p.id)} accessibilityLabel={`${p.name}${p.years ? ', ' + p.years : ''}. ${isOpen ? 'Hide' : 'Read'} the page`}>
              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                <View style={{ flex: 1 }}>
                  <Text style={[type.heading, { color: t.ink }]}>{p.name}</Text>
                  {p.gurmukhi ? <Text style={[type.body, { color: t.ink, fontFamily: fonts.gurmukhi, marginTop: 2 }]}>{p.gurmukhi}</Text> : null}
                  <Text style={[type.small, { color: t.sub, marginTop: 4 }]}>{[p.kind, p.years].filter(Boolean).join(' · ')}</Text>
                  <Text style={[type.body, { color: t.ink, marginTop: 6 }]}>{p.summary}</Text>
                </View>
                <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={18} color={t.sub} />
              </View>
              {isOpen ? (
                <View style={{ marginTop: 12 }}>
                  {paragraphs(p.body).map((x, i) => <P key={i} style={{ marginBottom: 10 }}>{x}</P>)}
                  <Sources list={p.sources} />
                </View>
              ) : null}
            </Card>
          );
        })}
        {all.length && !list.length ? <P muted>Nothing matches. Try another word.</P> : null}
      </ReviewGate>
    </ScrollView>
  );
}
