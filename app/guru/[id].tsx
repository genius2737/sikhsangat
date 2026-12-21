import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import { Button, IconName, MIN_TOUCH, P, Screen, fonts, radius, readingTime, type, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { Divider } from '@/art';
import { EntryRow } from '@/page/parts';
import { useContent } from '@/content';
import { useGurus } from '@/gurus/hooks';
import { Guru as GuruRow, gurushipLabel, neighbours, paragraphs, relatedTo, teachingsList } from '@/gurus/logic';
import { TimelineStrip } from '@/gurus/Timeline';
import { useSakhis } from '@/sakhis/hooks';
import { GuruPortrait } from '@/gurus/GuruPortrait';

const ORDINALS = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'];

function Fact({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  const t = useTheme();
  if (!value) return null;
  return (
    <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.line }}>
      <Icon name={icon} size={18} color={t.icon} style={{ marginTop: 2 }} />
      <View style={{ flex: 1 }}>
        <Text style={[type.small, { color: t.sub }]}>{label}</Text>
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
    <Pressable
      style={({ pressed }) => ({ flex: 1, minHeight: MIN_TOUCH, paddingVertical: 12, borderTopWidth: 1, borderTopColor: t.line, opacity: pressed ? 0.7 : 1 })}
      accessibilityRole="button"
      accessibilityLabel={`${next ? 'Next' : 'Previous'} Guru: ${guru.name}`}
      onPress={() => router.replace({ pathname: '/guru/[id]', params: { id: guru.id } })}
    >
      <View style={{ flexDirection: next ? 'row-reverse' : 'row', alignItems: 'center', gap: 6 }}>
        <Icon name={next ? 'arrow-forward' : 'arrow-back'} size={16} color={t.icon} />
        <Text style={[type.small, { color: t.sub }]}>{next ? 'Next Guru' : 'Previous Guru'}</Text>
      </View>
      <Text numberOfLines={2} style={[typo('label', guru.name), { color: t.ink, marginTop: 4, textAlign: next ? 'right' : 'left' }]}>{guru.name}</Text>
    </Pressable>
  );
}

export default function Guru() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const gurus = useGurus();
  const sakhis = useSakhis();
  const { on } = useContent();
  const header = <Stack.Screen options={{ title: '', headerStyle: { backgroundColor: t.reader } }} />;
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
  const order = ORDINALS[index] ? `The ${ORDINALS[index].toLowerCase()} Guru` : '';
  return (
    <Screen bg={t.reader}>
      {header}
      <Text accessibilityRole="header" style={[type.display, { color: t.ink }]}>{g.name}</Text>
      <Text style={[type.body, { color: t.sub, marginBottom: 20 }]}>{[order, g.years].filter(Boolean).join(' · ')}</Text>
      <GuruPortrait name={g.name} id={g.id} />
      <TimelineStrip gurus={gurus} active={g.id} />
      {g.essence ? <Text style={[type.heading, { fontFamily: fonts.serifItalic, color: t.sub, marginTop: 20 }]}>{g.essence}</Text> : null}
      <View style={{ marginTop: 16, borderTopWidth: 1, borderTopColor: t.line }}>
        <Fact icon="calendar-outline" label="Born" value={g.born} />
        <Fact icon="location-outline" label="Place of birth" value={g.place} />
        <Fact icon="time-outline" label={index === 0 ? 'Guru (founder)' : 'Guruship'} value={gurushipLabel(g)} />
      </View>
      {g.summary ? (
        <View style={{ marginTop: 28 }}>
          <Text accessibilityRole="header" style={[type.title, { color: t.ink, marginBottom: 10 }]}>Life</Text>
          {paragraphs(g.summary).map((p, i) => <P key={i} style={{ fontSize: 18, lineHeight: 30, marginBottom: 14 }}>{p}</P>)}
        </View>
      ) : null}
      {teachings.length ? (
        <View>
          <Divider />
          <Text accessibilityRole="header" style={[type.title, { color: t.ink, marginBottom: 4 }]}>Key teachings</Text>
          {teachings.map((line, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 12, marginTop: 10 }}>
              <View style={{ width: 6, height: 6, borderRadius: radius.round, backgroundColor: t.gold, marginTop: 12 }} />
              <Text style={[type.reading, { color: t.ink, flex: 1 }]}>{line}</Text>
            </View>
          ))}
        </View>
      ) : null}
      {related.length ? (
        <View style={{ marginTop: 28 }}>
          <Text accessibilityRole="header" style={[type.title, { color: t.ink, marginBottom: 4 }]}>Related sakhis</Text>
          {related.map((s) => (
            <EntryRow key={s.id} label={`${s.title}, ${readingTime(s.body)}`} onPress={() => router.push({ pathname: '/sakhi/[id]', params: { id: s.id } })}>
              <Text style={[type.heading, { color: t.ink }]}>{s.title}</Text>
              {s.summary ? <Text numberOfLines={2} style={[type.small, { color: t.sub }]}>{s.summary}</Text> : null}
            </EntryRow>
          ))}
        </View>
      ) : null}
      {prev || next ? (
        <View style={{ flexDirection: 'row', gap: 20, marginTop: 28 }}>
          <GuruLink guru={prev} dir="prev" />
          <GuruLink guru={next} dir="next" />
        </View>
      ) : null}
      <Pressable onPress={() => router.dismissTo('/gurus')} accessibilityRole="button" style={{ minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', marginTop: 12, borderRadius: radius.control }}>
        <Text style={[type.label, { color: t.sub }]}>All Gurus</Text>
      </Pressable>
    </Screen>
  );
}
