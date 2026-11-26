import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Card, IconChip, type, useTheme } from '@/ui';
import { useGurus } from '@/gurus/hooks';
import { LinksFolder } from '@/officiallinks/LinksFolder';
import { TEXT } from '@/officiallinks/logic';

// History (feat_history, off by default): the one History folder. It is built from the existing Sikh Gurus history: the
// card opens the Gurus timeline already in the app (no second Gurus history is made), and the History menu of
// SikhLive.com follows in six sections (Sikh Gurus, Early Gursikhs, the Bhakti movement and the Bhagats, the
// chronology, Sikh life and times, warriors and martyrs), each topic opening its own page with credit.
export default function History() {
  const th = useTheme();
  const gurus = useGurus();
  const top = gurus.length ? (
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
  return <LinksFolder list="history_links" title={TEXT.historyTitle} intro={TEXT.historyIntro} off={TEXT.historyOff} top={top} />;
}
