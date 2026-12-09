import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { column, GText, GURMUKHI_LINE, Pill, ProgressBar, Screen, SectionTitle, type, useA11yPass, useTheme } from '@/ui';
import { decorative } from '@/a11y';
import { Icon } from '@/art/Icon';
import { NitnemDawn, NitnemDusk, NitnemNight, NitnemNoon } from '@/art/headers';
import { NITNEM } from '@/data/nitnem';
import { readToday, useReaderState } from '@/readerState';
import { fraction } from '@/reader/position';
import { useContent } from '@/content';
import { FeedbackLink } from '@/feedback/FeedbackLink';

const FILTERS = ['All', 'Morning', 'Evening', 'Night'] as const;
type Filter = (typeof FILTERS)[number];
const TIMES = ['Morning', 'Evening', 'Night'] as const;
const SKY = { Morning: NitnemDawn, Evening: NitnemDusk, Night: NitnemNight };
// "All" shows the sky of the hour it is now.
const skyNow = (h: number) => (h < 4 || h >= 20 ? NitnemNight : h < 11 ? NitnemDawn : h < 16 ? NitnemNoon : NitnemDusk);

// Nitnem is a day in order: the morning banis, then the evening's, then the night's.
export default function Nitnem() {
  const t = useTheme();
  const a11y = useA11yPass();
  const [filter, setFilter] = useState<Filter>('All');
  const { state: rs } = useReaderState();
  const { on } = useContent();
  const doneCount = NITNEM.filter((b) => readToday(rs, 'bani:' + b.id)).length;
  const Sky = filter === 'All' ? skyNow(new Date().getHours()) : SKY[filter];
  return (
    <Screen style={column}>
      <Sky style={{ maxWidth: 440, alignSelf: 'center', marginBottom: 12 }} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, flexGrow: 1, justifyContent: 'center' }}>
        {FILTERS.map((f) => <Pill key={f} label={f} active={filter === f} onPress={() => setFilter(f)} />)}
      </ScrollView>
      {on('paath_audio') && on('my_nitnem') ? <View style={{ alignItems: 'center', marginTop: 8 }}><Pill label="My Nitnem" icon="list" onPress={() => router.push('/paath/mynitnem')} /></View> : null}
      <Text style={[type.label, { color: t.sub, marginTop: 12, textAlign: 'center' }]}>{`Read today: ${doneCount} of ${NITNEM.length}`}</Text>
      {TIMES.filter((when) => filter === 'All' || filter === when).map((when) => (
        <View key={when}>
          <SectionTitle title={when} />
          {NITNEM.filter((b) => b.when === when).map((b) => {
            const g = b.gurmukhi;
            const key = 'bani:' + b.id;
            const done = readToday(rs, key);
            const pos = rs.pos[key];
            // Progress only for a reading in progress: a finished one starts again from the top.
            const pct = pos && !pos.done ? fraction(pos) : 0;
            const status = done ? 'Read today' : pct > 0 ? `${Math.max(1, Math.round(pct * 100))}% read` : '';
            return (
              <Pressable
                key={b.id}
                accessibilityRole="button"
                accessibilityLabel={`${b.title}, ${b.when}${status ? ', ' + status : ''}`}
                onPress={() => router.push({ pathname: '/bani/[id]', params: { id: String(b.id), title: b.title } })}
                style={({ pressed }) => [styles.row, { borderTopColor: t.line }, pressed && { backgroundColor: t.sand }]}
              >
                <View style={{ flex: 1 }}>
                  {g ? <GText size={22} style={{ lineHeight: GURMUKHI_LINE(22) }}>{g}</GText> : null}
                  <Text style={[type.body, { color: t.sub }]}>{status ? `${b.title} · ${status}` : b.title}</Text>
                  {pct > 0 && !done ? <View style={{ marginTop: 8 }}><ProgressBar value={pct} /></View> : null}
                </View>
                <View {...decorative(a11y)}>
                  {done ? <Icon name="checkmark-circle" size={24} color={t.icon} /> : <Icon name="chevron-forward" size={20} color={t.sub} />}
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
      <FeedbackLink screen="nitnem" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 72, paddingVertical: 12, borderTopWidth: StyleSheet.hairlineWidth },
});
