import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Card, GText, Pill, Screen, type, useTheme } from '@/ui';
import { NITNEM } from '@/data/nitnem';

// Display-only Gurmukhi titles, keyed by English title (bani ids in src/data/nitnem.ts are still unverified).
// TODO(handoff): move into src/data/nitnem.ts as a `gurmukhi` field.
const GURMUKHI_TITLE: Record<string, string> = {
  'Japji Sahib': 'ਜਪੁਜੀ ਸਾਹਿਬ',
  'Jaap Sahib': 'ਜਾਪੁ ਸਾਹਿਬ',
  'Tav-Prasad Savaiye': 'ਤ੍ਵ ਪ੍ਰਸਾਦਿ ਸਵਯੇ',
  'Chaupai Sahib': 'ਚੌਪਈ ਸਾਹਿਬ',
  'Anand Sahib': 'ਅਨੰਦੁ ਸਾਹਿਬ',
  'Rehras Sahib': 'ਰਹਰਾਸਿ ਸਾਹਿਬ',
  'Kirtan Sohila': 'ਕੀਰਤਨ ਸੋਹਿਲਾ',
};

const FILTERS = ['All', 'Morning', 'Evening', 'Night'] as const;
type Filter = (typeof FILTERS)[number];

export default function Nitnem() {
  const t = useTheme();
  const [filter, setFilter] = useState<Filter>('All');
  const list = NITNEM.filter((b) => filter === 'All' || b.when === filter);
  const tint = (when: string) => (when === 'Morning' ? t.sand : when === 'Evening' ? t.mint : t.line);
  return (
    <Screen>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 16 }}>
        {FILTERS.map((f) => <Pill key={f} label={f} active={filter === f} onPress={() => setFilter(f)} />)}
      </ScrollView>
      {list.map((b) => {
        const g = GURMUKHI_TITLE[b.title];
        return (
          <Card
            key={b.id}
            accessibilityLabel={`${b.title}, ${b.when}`}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}
            onPress={() => router.push({ pathname: '/bani/[id]', params: { id: String(b.id), title: b.title } })}
          >
            <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: tint(b.when), alignItems: 'center', justifyContent: 'center' }}>
              {g ? <GText size={22} bold style={{ lineHeight: 30 }}>{g.charAt(0)}</GText> : <Ionicons name="book" size={22} color={t.icon} />}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[type.heading, { color: t.ink }]}>{b.title}</Text>
              {g ? <GText size={14} muted style={{ lineHeight: 22 }}>{g}</GText> : null}
              <Text style={[type.small, { color: t.sub }]}>{b.when}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={t.sub} />
          </Card>
        );
      })}
    </Screen>
  );
}
