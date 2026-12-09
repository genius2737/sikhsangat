import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import { Button, Card, IconChip, IconName, MIN_TOUCH, P, Screen, fonts, radius, readingTime, type, useLightStatusBar, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { useContent } from '@/content';
import { useGurus } from '@/gurus/hooks';
import { Guru as GuruRow, gurushipLabel, neighbours, paragraphs, relatedTo, teachingsList } from '@/gurus/logic';
import { TimelineStrip } from '@/gurus/Timeline';
import { useSakhis } from '@/sakhis/hooks';

const ORDINALS = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'];

function Fact({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  const t = useTheme();
  if (!value) return null;
  return (
    <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 8 }}>
      <Icon name={icon} size={18} color={t.icon} style={{ marginTop: 2 }} />
      <View style={{ flex: 1 }}>
        <Text style={[type.overline, { color: t.sub }]}>{label}</Text>
        <Text style={[type.body, { color: t.ink, marginTop: 2 }]}>{value}</Text>
      </View>
    </View>
  );
}

function GuruLink({ guru, dir }: { guru: GuruRow | null; dir: 'prev' | 'next' }) {
  const t = useTheme();
  if (!guru) return <View style={{ flex: 1 }} />;
  const next = dir === 'next';
  return (
    <Card
      style={{ flex: 1, marginBottom: 0 }}
      accessibilityLabel={`${next ? 'Next' : 'Previous'} Guru: ${guru.name}`}
      onPress={() => router.replace({ pathname: '/guru/[id]', params: { id: guru.id } })}
    >
      <View style={{ flexDirection: next ? 'row-reverse' : 'row', alignItems: 'center', gap: 4 }}>
        <Ionicons name={next ? 'arrow-forward' : 'arrow-back'} size={16} color={t.icon} />
        <Text style={[type.overline, { color: t.sub }]}>{next ? 'NEXT GURU' : 'PREVIOUS GURU'}</Text>
      </View>
      <Text numberOfLines={2} style={[type.label, { color: t.ink, marginTop: 6, textAlign: next ? 'right' : 'left' }]}>{guru.name}</Text>
    </Card>
  );
}

export default function Guru() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const gurus = useGurus();
  const sakhis = useSakhis();
  const { on } = useContent();
  useLightStatusBar();
  const header = <Stack.Screen options={{ title: '', headerStyle: { backgroundColor: t.navy }, headerTintColor: t.onNavy, headerShadowVisible: false }} />;
  const index = gurus.findIndex((x) => x.id === id);
  const g = gurus[index];
  if (!g) return (
    <Screen>
      {header}
      <P>This page isn't available. It may have been removed or renamed.</P>
      <Button title="All Gurus" tone="ghost" icon="chevron-forward" style={{ marginTop: 16 }} onPress={() => router.replace('/gurus')} />
    </Screen>
  );
  const { prev, next } = neighbours(gurus, g.id);
  const teachings = teachingsList(g.teachings);
  const related = on('sakhis') ? relatedTo(g, sakhis) : [];
  return (
    <Screen padded={false} bg={t.reader}>
      {header}
      <View style={{ backgroundColor: t.navy, paddingHorizontal: 20, paddingTop: 4, paddingBottom: 24, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
        {ORDINALS[index] ? <Text style={[type.overline, { color: t.accent }]}>THE {ORDINALS[index].toUpperCase()} GURU</Text> : null}
        <Text accessibilityRole="header" style={[type.display, { color: t.onNavy, marginTop: 8 }]}>{g.name}</Text>
        {g.years ? <Text style={[type.body, { color: t.onNavySub, marginTop: 6, marginBottom: 18 }]}>{g.years}</Text> : <View style={{ height: 18 }} />}
        <TimelineStrip gurus={gurus} active={g.id} />
      </View>
      <View style={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 56 }}>
        {g.essence ? <Text style={[type.title, { fontFamily: fonts.serifItalic, color: t.sub, fontSize: 19, marginBottom: 16 }]}>{g.essence}</Text> : null}
        <Card style={{ paddingVertical: 8 }}>
          <Fact icon="calendar-outline" label="BORN" value={g.born} />
          <Fact icon="location-outline" label="PLACE OF BIRTH" value={g.place} />
          <Fact icon="time-outline" label={index === 0 ? 'GURU (FOUNDER)' : 'GURUSHIP'} value={gurushipLabel(g)} />
        </Card>
        {g.summary ? (
          <View style={{ marginTop: 8 }}>
            <Text accessibilityRole="header" style={[type.title, { color: t.ink, marginBottom: 10 }]}>Life</Text>
            {paragraphs(g.summary).map((p, i) => <P key={i} style={{ fontSize: 17, lineHeight: 28, marginBottom: 14 }}>{p}</P>)}
          </View>
        ) : null}
        {teachings.length ? (
          <Card tone="sand" style={{ marginTop: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 6 }}>
              <IconChip icon="bulb-outline" tone="accent" size={36} />
              <Text accessibilityRole="header" style={[type.overline, { color: t.ink }]}>KEY TEACHINGS</Text>
            </View>
            {teachings.map((line, i) => (
              <View key={i} style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
                <Text style={[type.body, { color: t.ink }]}>•</Text>
                <Text style={[type.body, { color: t.ink, flex: 1 }]}>{line}</Text>
              </View>
            ))}
          </Card>
        ) : null}
        {related.length ? (
          <View style={{ marginTop: 16 }}>
            <Text accessibilityRole="header" style={[type.title, { color: t.ink, marginBottom: 12 }]}>Related sakhis</Text>
            {related.map((s) => (
              <Card key={s.id} accessibilityLabel={`${s.title}, ${readingTime(s.body)}`} onPress={() => router.push({ pathname: '/sakhi/[id]', params: { id: s.id } })}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={[type.heading, { color: t.ink }]}>{s.title}</Text>
                    {s.summary ? <Text numberOfLines={2} style={[type.small, { color: t.sub, marginTop: 4 }]}>{s.summary}</Text> : null}
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={t.sub} />
                </View>
              </Card>
            ))}
          </View>
        ) : null}
        {prev || next ? (
          <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
            <GuruLink guru={prev} dir="prev" />
            <GuruLink guru={next} dir="next" />
          </View>
        ) : null}
        <Pressable onPress={() => router.dismissTo('/gurus')} accessibilityRole="button" style={{ minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', marginTop: 12, borderRadius: radius.pill }}>
          <Text style={[type.label, { color: t.sub }]}>All Gurus</Text>
        </Pressable>
      </View>
    </Screen>
  );
}
