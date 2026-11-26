import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Card, IconChip, type, useTheme } from '@/ui';
import { useGurus } from '@/gurus/hooks';
import { LinksFolder } from '@/officiallinks/LinksFolder';
import { TEXT } from '@/officiallinks/logic';

// Sikh History (feat_history, on by default): the one Sikh History folder, opened from Home and More. Seven sections,
// each with its count: The 10 Guru Sahib (first the Gurus timeline already in the app, with its own text, then the
// official pages), the Gurus' family and early Sikhs, early Gursikhs, the chronology by date, the Bhakti movement and
// the Bhagats, Sikh life (in the official History menu's own parts) and warriors and martyrs. Every topic is a link to
// its official page with credit (Opens official site); no text is copied. See docs/SIKH-HISTORY.md.
export default function History() {
  const th = useTheme();
  const gurus = useGurus();
  const gurusCard = gurus.length ? (
    <Card onPress={() => router.push('/gurus')} accessibilityLabel={`${TEXT.historyGurus}. ${TEXT.historyGurusDetail}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 }}>
        <IconChip icon="people-outline" />
        <View style={{ flex: 1 }}>
          <Text style={[type.label, { color: th.ink, fontSize: 16 }]}>{TEXT.historyGurus}</Text>
          <Text style={[type.small, { color: th.sub }]}>{`${TEXT.historyGurusDetail} · ${gurus.length}`}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={th.sub} />
      </View>
    </Card>
  ) : null;
  return <LinksFolder list="history_links" title={TEXT.historyTitle} intro={TEXT.historyIntro} off={TEXT.historyOff} sectionTop={{ 'The 10 Guru Sahib': gurusCard }} />;
}
