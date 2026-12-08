import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { Button, Card, H, MIN_TOUCH, P, Pill, fonts, radius, type, useTheme } from '@/ui';
import { TextBox } from '@/keyboard/Keyboard';
import { searchAny } from '@/keyboard/logic';
import { useContent } from '@/content';
import { openLink } from '@/links/open';
import { mapPage } from '@/links/embed';
import { ReviewGate, Sources } from '@/review/components';
import { COUNTRIES, FLAG, filterHistoric, paragraphs, toHistoric, type HistoricGurdwara } from '@/review/logic';

// Historical Gurdwaras of India and Pakistan (feat_historic_gurdwaras, waiting for review: backend/review.js).
// Part of the Gurdwaras folder (src/gurdwaras): opened from the Gurdwaras screen and from Sikh History. History in our own
// words with its sources; Map shows OpenStreetMap's own map of the place inside the app (the viewer's official embed).
export default function HistoricGurdwaras() {
  const t = useTheme();
  const { content, on } = useContent();
  const three = on('keypads');
  const all = useMemo(() => toHistoric(content.historic_gurdwaras), [content.historic_gurdwaras]);
  const [q, setQ] = useState('');
  const [country, setCountry] = useState<string>('All');
  const [open, setOpen] = useState<string | null>(null);
  const list = useMemo(() => searchAny(three, q, (s) => filterHistoric(all, s, country)), [three, all, q, country]);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: 'Historical Gurdwaras' }} />
      <H>Historical Gurdwaras</H>
      <P muted style={{ marginBottom: 12 }}>Gurdwaras of India and Pakistan linked with the Gurus and Sikh history, told in our own words.</P>
      <ReviewGate flag={FLAG.historic} name="Historical Gurdwaras">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: MIN_TOUCH + 4, paddingLeft: 14, borderRadius: radius.chip, backgroundColor: t.card, borderWidth: 1, borderColor: t.line, marginBottom: 12 }}>
          <Ionicons name="search" size={18} color={t.icon} />
          <TextBox value={q} onChangeText={setQ} placeholder="Search by name, place or Guru" placeholderTextColor={t.sub} accessibilityLabel="Search historical gurdwaras"
            returnKeyType="search" autoCorrect={false} style={{ flex: 1, fontFamily: fonts.body, fontSize: 16, color: t.ink, paddingVertical: 10 }} />
          {q ? (
            <Pressable onPress={() => setQ('')} accessibilityRole="button" accessibilityLabel="Clear search" style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="close-circle" size={20} color={t.sub} />
            </Pressable>
          ) : null}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          {COUNTRIES.map((c) => <Pill key={c} label={c} active={country === c} onPress={() => setCountry(c)} accessibilityLabel={c === 'All' ? 'All countries' : `Gurdwaras in ${c}`} />)}
        </View>
        <Text accessibilityLiveRegion="polite" style={[type.small, { color: t.sub, marginBottom: 8 }]}>{list.length === 1 ? '1 gurdwara' : `${list.length} gurdwaras`}</Text>
        {list.map((g) => <Place key={g.id} g={g} open={open === g.id} onToggle={() => setOpen(open === g.id ? null : g.id)} />)}
        {all.length && !list.length ? <P muted>Nothing matches. Try another word.</P> : null}
        <Text style={[type.small, { color: t.sub, marginTop: 8 }]}>Maps: © OpenStreetMap contributors.</Text>
      </ReviewGate>
    </ScrollView>
  );
}

function Place({ g, open, onToggle }: { g: HistoricGurdwara; open: boolean; onToggle: () => void }) {
  const t = useTheme();
  return (
    <Card onPress={onToggle} accessibilityLabel={`${g.name}, ${g.place}, ${g.country}. ${open ? 'Hide' : 'Show'} its history`}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <Text style={[type.heading, { color: t.ink }]}>{g.name}</Text>
          {g.gurmukhi ? <Text style={[type.body, { color: t.ink, fontFamily: fonts.gurmukhi, marginTop: 2 }]}>{g.gurmukhi}</Text> : null}
          <Text style={[type.small, { color: t.sub, marginTop: 4 }]}>{`${g.place} · ${g.country}`}</Text>
          {g.guru ? <Text style={[type.small, { color: t.sub }]}>{g.guru}</Text> : null}
        </View>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={t.sub} />
      </View>
      {open ? (
        <View style={{ marginTop: 12 }}>
          {paragraphs(g.history).map((p, i) => <P key={i} style={{ marginBottom: 10 }}>{p}</P>)}
          {g.lat !== null && g.lon !== null ? (
            <Button title="Map" icon="map-outline" tone="ghost" accessibilityLabel={`Map of ${g.name}, shown in the app`}
              onPress={() => openLink(mapPage(g.lat as number, g.lon as number), { title: g.name, source: 'OpenStreetMap' })} />
          ) : null}
          <Sources list={g.sources} />
        </View>
      ) : null}
    </Card>
  );
}
