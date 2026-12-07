import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Card, GText, GURMUKHI_LINE, Pill, ProgressBar, Screen, type, useA11yPass, useTheme } from '@/ui';
import { decorative } from '@/a11y';
import { NITNEM } from '@/data/nitnem';
import { readToday, useReaderState } from '@/readerState';
import { fraction } from '@/reader/position';
import { useContent } from '@/content';
import { FeedbackLink } from '@/feedback/FeedbackLink';

const FILTERS = ['All', 'Morning', 'Evening', 'Night'] as const;
type Filter = (typeof FILTERS)[number];

export default function Nitnem() {
  const t = useTheme();
  const a11y = useA11yPass();
  const [filter, setFilter] = useState<Filter>('All');
  const { state: rs } = useReaderState();
  const { on } = useContent();
  const doneCount = NITNEM.filter((b) => readToday(rs, 'bani:' + b.id)).length;
  const list = NITNEM.filter((b) => filter === 'All' || b.when === filter);
  const tint = (when: string) => (when === 'Morning' ? t.sand : when === 'Evening' ? t.mint : t.line);
  return (
    <Screen>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 16 }}>
        {FILTERS.map((f) => <Pill key={f} label={f} active={filter === f} onPress={() => setFilter(f)} />)}
        {on('paath_audio') && on('my_nitnem') ? <Pill label="My Nitnem" icon="list" onPress={() => router.push('/paath/mynitnem')} /> : null}
      </ScrollView>
      <Text style={[type.label, { color: t.sub, marginBottom: 12 }]}>{`Read today: ${doneCount} of ${NITNEM.length}`}</Text>
      {list.map((b) => {
        const g = b.gurmukhi;
        const key = 'bani:' + b.id;
        const done = readToday(rs, key);
        const pos = rs.pos[key];
        // Progress only for a reading in progress: a finished one starts again from the top.
        const pct = pos && !pos.done ? fraction(pos) : 0;
        const status = done ? 'Read today' : pct > 0 ? `${Math.max(1, Math.round(pct * 100))}% read` : '';
        return (
          <Card
            key={b.id}
            accessibilityLabel={`${b.title}, ${b.when}${status ? ', ' + status : ''}`}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}
            onPress={() => router.push({ pathname: '/bani/[id]', params: { id: String(b.id), title: b.title } })}
          >
            <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: tint(b.when), alignItems: 'center', justifyContent: 'center' }}>
              {g ? <GText size={22} bold style={{ lineHeight: GURMUKHI_LINE(22) }}>{g.charAt(0)}</GText> : <Ionicons name="book" size={22} color={t.icon} />}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[type.heading, { color: t.ink }]}>{b.title}</Text>
              {g ? <GText size={14} muted style={{ lineHeight: GURMUKHI_LINE(14) }}>{g}</GText> : null}
              <Text style={[type.small, { color: t.sub }]}>{status ? `${b.when} · ${status}` : b.when}</Text>
              {pct > 0 && !done ? <View style={{ marginTop: 6 }}><ProgressBar value={pct} /></View> : null}
            </View>
            {done ? <Ionicons name="checkmark-circle" size={22} color={t.icon} {...decorative(a11y)} /> : <Ionicons name="chevron-forward" size={20} color={t.sub} {...decorative(a11y)} />}
          </Card>
        );
      })}
      <FeedbackLink screen="nitnem" />
    </Screen>
  );
}
