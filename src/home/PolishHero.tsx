// Home hero and quick tiles (feat_design_polish, jobs 121 and 122). One navy hero: a licensed photograph of Darbar Sahib on
// top (nothing written over it), then the Khanda, the greeting, today's Hukamnama, and where you left off on a white card
// with its progress. Under it six tiles, three in a row.
import React from 'react';
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { Khanda } from '@/art/Symbols';
import { useChrome } from '@/chrome/useChrome';
import { Icon, type IconName } from '@/art/Icon';
import { useAcross } from '@/display/across';
import { LARGE_TEXT } from '@/display/logic';
import { useTextScale } from '@/display/lines';
import { Button, fonts, IconChip, latinText, MIN_TOUCH, ProgressBar, radius, raised, typo, useTheme } from '@/ui';

export type HeroProps = {
  greeting: string; date: string;
  hukamnama?: { onPress: () => void };
  resume?: { label: string; title: string; onPress: () => void; progress?: number };
};

export function PolishHero({ greeting, date, hukamnama, resume }: HeroProps) {
  const t = useTheme();
  const ct = useChrome();
  const wide = useWindowDimensions().width >= 600;
  const across = useAcross(); // a computer window: the photograph beside the words, so the tiles stay in sight
  return (
    <View style={[raised(t), styles.hero, across && { flexDirection: 'row' }, { backgroundColor: t.navy, borderColor: t.navy, borderBottomColor: t.navy }]}>
      <Image
        source={require('../../assets/images/darbar-sahib-01.jpg')}
        accessibilityLabel={ct('Sri Harmandir Sahib, Amritsar')}
        resizeMode="cover"
        style={[styles.photo, wide && { height: 250 }, across && styles.beside]}
      />
      <View style={[styles.body, across && { flex: 1, justifyContent: 'center', padding: 24 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Khanda size={44} color={t.accent} />
          <View style={{ flex: 1 }}>
            <Text accessibilityRole="header" style={[typo('title', greeting), { color: t.onNavy }, latinText(greeting) && { fontFamily: fonts.serifItalic }]}>{greeting}</Text>
            <Text style={[typo('small', date), { color: t.onNavySub }]}>{date}</Text>
          </View>
        </View>
        {hukamnama ? <Button title={ct("Today's Hukamnama")} tone="accent" icon="arrow-forward" onPress={hukamnama.onPress} /> : null}
        {resume ? (
          <Pressable
            onPress={resume.onPress}
            accessibilityRole="button"
            accessibilityLabel={`${resume.label} ${resume.title}`}
            style={({ pressed }) => [styles.resume, { backgroundColor: pressed ? t.sand : t.card, borderColor: t.line }]}
          >
            <Icon name="bookmark" size={20} color={t.icon} />
            <View style={{ flex: 1 }}>
              <Text style={[typo('small', resume.label), { color: t.sub }]}>{resume.label}</Text>
              <Text style={[typo('heading', resume.title), { color: t.ink }]}>{resume.title}</Text>
              {resume.progress && resume.progress > 0 && resume.progress < 1 ? <View style={{ marginTop: 6 }}><ProgressBar value={resume.progress} /></View> : null}
            </View>
            <Icon name="chevron-forward" size={18} color={t.sub} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export type QuickTile = { icon: IconName; label: string; href: string };

// Three tiles in a row on a phone (two with large text), all in one row on a wide screen.
export function QuickTiles({ tiles }: { tiles: QuickTile[] }) {
  const t = useTheme();
  const across = useAcross();
  const big = useTextScale() >= LARGE_TEXT;
  if (!tiles.length) return null;
  return (
    <View style={styles.tiles}>
      {tiles.map((q) => (
        <Pressable
          key={q.href}
          onPress={() => router.push(q.href as never)}
          accessibilityRole="button"
          accessibilityLabel={q.label}
          style={({ pressed }) => [styles.tile, big && { flexBasis: '45%' }, across && { flexBasis: '13%' }, { backgroundColor: pressed ? t.sand : t.card, borderColor: t.line, borderBottomColor: t.edge }]}
        >
          <IconChip icon={q.icon} size={42} />
          <Text style={[typo('label', q.label), { color: t.ink, textAlign: 'center' }]}>{q.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { overflow: 'hidden', marginTop: 12, padding: 0 },
  photo: { width: '100%', height: 120 },
  beside: { width: '52%', height: 'auto', minHeight: 290 },
  body: { padding: 14, gap: 10 },
  resume: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TOUCH + 12, paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.field, borderWidth: 1 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  tile: { flexGrow: 1, flexBasis: '30%', minHeight: 92, alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 5, borderRadius: radius.card, borderWidth: 1, borderBottomWidth: 4 },
});
