import React from 'react';
import { Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { ListGroup, ListItem, P, Screen, type, useTheme } from '@/ui';
import { ArchCrown } from '@/art';
import { useGurus } from '@/gurus/hooks';
import { LifeBar, TimelineStrip } from '@/gurus/Timeline';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { useContent } from '@/content';
import { TEXT as LINKS } from '@/officiallinks/logic';
import { EntryRow } from '@/page/parts';
import { ScopedBox, useScoped } from '@/search/Scoped';
import { TEXT_OF } from '@/search/scopes';
import { FeatureGate } from '@/page/WayOn';

// Behind feat_gurus, like its tiles: an address, a saved item or a reminder cannot open it while it is off.
export default function GurusGated() {
  return <FeatureGate flag="gurus" title="The Gurus"><Gurus /></FeatureGate>;
}

function Gurus() {
  const t = useTheme();
  const gurus = useGurus();
  const { on } = useContent();
  const scoped = useScoped('gurus', gurus, TEXT_OF.guru);
  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <ArchCrown style={{ maxWidth: 360, alignSelf: 'center' }} />
      <Text accessibilityRole="header" style={[type.display, { color: t.ink, textAlign: 'center' }]}>The Ten Gurus</Text>
      <Text style={[type.body, { color: t.sub, textAlign: 'center', marginTop: 4, marginBottom: 24 }]}>Ten lives, one light, passed from Guru to Guru.</Text>
      <TimelineStrip gurus={gurus} />
      <View style={{ marginTop: 16 }}>
        {scoped.on ? <ScopedBox scope="gurus" query={scoped.query} setQuery={scoped.setQuery} count={scoped.active ? scoped.shown.length : null} /> : null}
        {scoped.shown.map((g) => { const i = gurus.indexOf(g); return (
          <EntryRow key={g.id} label={`${i + 1}. ${g.name}, ${g.years}. ${g.essence}`} onPress={() => router.push({ pathname: '/guru/[id]', params: { id: g.id } })}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 14 }}>
              <Text style={[type.title, { color: t.icon, width: 32, textAlign: 'center' }]}>{i + 1}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[type.heading, { color: t.ink }]}>{g.name}</Text>
                {g.years ? <Text style={[type.small, { color: t.sub }]}>{g.years}</Text> : null}
                {g.essence ? <Text style={[type.body, { color: t.ink, marginTop: 6 }]}>{g.essence}</Text> : null}
                <LifeBar guru={g} />
              </View>
            </View>
          </EntryRow>
        ); })}
      </View>
      {gurus.length === 0 ? <P muted style={{ textAlign: 'center', paddingVertical: 32 }}>No Gurus to show yet.</P> : null}
      {/* The rest of Sikh history (the Gurus' family, early Gursikhs, chronology, the Bhagats, Sikh life) is in the Sikh History folder
          (feat_history; app/history.tsx), which opens this screen for the Gurus: one Gurus history, not two. */}
      {on('history') ? (
        <View style={{ marginTop: 24 }}>
          <ListGroup>
            <ListItem icon="library-outline" label={LINKS.historyTitle} href="/history" />
          </ListGroup>
        </View>
      ) : null}
      <FeedbackLink screen="gurus" />
    </Screen>
  );
}
