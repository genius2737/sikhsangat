import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { Card, P, Screen, fonts, type, useLightStatusBar, useTheme } from '@/ui';
import { useGurus } from '@/gurus/hooks';
import { LifeBar, TimelineStrip } from '@/gurus/Timeline';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { useContent } from '@/content';
import { TEXT as LINKS } from '@/officiallinks/logic';

export default function Gurus() {
  const t = useTheme();
  const gurus = useGurus();
  const { on } = useContent();
  useLightStatusBar();
  return (
    <Screen padded={false}>
      <Stack.Screen options={{ title: '', headerStyle: { backgroundColor: t.navy }, headerTintColor: t.onNavy, headerShadowVisible: false }} />
      <View style={{ backgroundColor: t.navy, paddingHorizontal: 20, paddingTop: 4, paddingBottom: 24, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
        <Text style={[type.overline, { color: t.accent }]}>1469 – 1708</Text>
        <Text accessibilityRole="header" style={[type.display, { color: t.onNavy, marginTop: 6 }]}>The Ten Gurus</Text>
        <Text style={[type.body, { color: t.onNavySub, marginTop: 4, marginBottom: 18 }]}>Ten lives, one light, passed from Guru to Guru.</Text>
        <TimelineStrip gurus={gurus} />
      </View>
      <View style={{ padding: 20, paddingBottom: 48 }}>
        {gurus.map((g, i) => (
          <Card key={g.id} accessibilityLabel={`${i + 1}. ${g.name}, ${g.years}. ${g.essence}`} onPress={() => router.push({ pathname: '/guru/[id]', params: { id: g.id } })}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 14 }}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: fonts.serifBold, fontSize: 16, color: t.onAccent }}>{i + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[type.heading, { color: t.ink }]}>{g.name}</Text>
                {g.years ? <Text style={[type.small, { color: t.sub, marginTop: 2 }]}>{g.years}</Text> : null}
                {g.essence ? <Text style={[type.body, { color: t.ink, marginTop: 8 }]}>{g.essence}</Text> : null}
              </View>
              <Ionicons name="chevron-forward" size={18} color={t.sub} style={{ alignSelf: 'center' }} />
            </View>
            <LifeBar guru={g} />
          </Card>
        ))}
        {gurus.length === 0 ? <P muted style={{ textAlign: 'center', paddingVertical: 32 }}>No Gurus to show yet.</P> : null}
        {/* The rest of Sikh history (the Gurus' family, early Gursikhs, chronology, the Bhagats, Sikh life) is in the Sikh History folder
            (feat_history; app/history.tsx), which opens this screen for the Gurus: one Gurus history, not two. */}
        {on('history') ? (
          <Card onPress={() => router.push('/history')} accessibilityLabel={`${LINKS.historyTitle}. ${LINKS.historyIntro}`}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Ionicons name="library-outline" size={20} color={t.ink} />
              <Text style={[type.label, { color: t.ink, flex: 1 }]}>{LINKS.historyTitle}</Text>
              <Ionicons name="chevron-forward" size={18} color={t.sub} />
            </View>
          </Card>
        ) : null}
        <FeedbackLink screen="gurus" />
      </View>
    </Screen>
  );
}
