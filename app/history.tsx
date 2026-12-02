import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Card, IconChip, type, useTheme } from '@/ui';
import { useGurus } from '@/gurus/hooks';
import { LinksFolder } from '@/officiallinks/LinksFolder';
import { TEXT } from '@/officiallinks/logic';
import { useContent } from '@/content';
import { FLAG } from '@/review/logic';
import type { IconName } from '@/ui';

// Our own pages (owner request v4, part 2), each behind its own switch and waiting for review (backend/review.js):
// they show here only once the server sends their switch as on (or review, in the preview build).
const OWN_PAGES: { flag: string; href: string; icon: IconName; label: string; detail: string }[] = [
  { flag: FLAG.about, href: '/about-sikhism', icon: 'information-circle-outline', label: 'About Sikhism', detail: 'A short introduction in English, ਪੰਜਾਬੀ and हिंदी' },
  { flag: FLAG.personalities, href: '/personalities', icon: 'person-outline', label: 'Sikh personalities and martyrs', detail: 'Short pages in our own words, with sources' },
  { flag: FLAG.historic, href: '/historic-gurdwaras', icon: 'business-outline', label: 'Historical Gurdwaras', detail: 'India and Pakistan: history, search and map' },
  { flag: FLAG.terms, href: '/terms', icon: 'book-outline', label: 'Sikh terms and meanings', detail: 'Searchable, in three languages' },
];

// Sikh History (feat_history, on by default): the one Sikh History folder, opened from Home and More. Seven sections,
// each with its count: The 10 Guru Sahib (first the Gurus timeline already in the app, with its own text, then the
// official pages), the Gurus' family and early Sikhs, early Gursikhs, the chronology by date, the Bhakti movement and
// the Bhagats, Sikh life (in the official History menu's own parts) and warriors and martyrs. Every topic is a link to
// its official page with credit (Read the page here); no text is copied. See docs/SIKH-HISTORY.md.
export default function History() {
  const th = useTheme();
  const gurus = useGurus();
  const { on } = useContent();
  const own = OWN_PAGES.filter((p) => on(p.flag));
  const ownCards = own.length ? own.map((p) => (
    <Card key={p.href} onPress={() => router.push(p.href as never)} accessibilityLabel={`${p.label}. ${p.detail}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 }}>
        <IconChip icon={p.icon} />
        <View style={{ flex: 1 }}>
          <Text style={[type.label, { color: th.ink, fontSize: 16 }]}>{p.label}</Text>
          <Text style={[type.small, { color: th.sub }]}>{p.detail}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={th.sub} />
      </View>
    </Card>
  )) : null;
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
  return <LinksFolder list="history_links" title={TEXT.historyTitle} intro={TEXT.historyIntro} off={TEXT.historyOff} top={ownCards} sectionTop={{ 'The 10 Guru Sahib': gurusCard }} />;
}
