// Home hero and quick tiles (feat_design_polish, job 121). One strong card: a licensed photograph of Darbar Sahib on
// top (nothing written over it), then the greeting, today's Hukamnama and where you left off. Under it four large tiles.
import React from 'react';
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { Khanda } from '@/art/Symbols';
import { Icon, type IconName } from '@/art/Icon';
import { Button, fonts, IconChip, MIN_TOUCH, radius, raised, type, useTheme } from '@/ui';

export type HeroProps = {
  greeting: string; date: string;
  hukamnama?: { onPress: () => void };
  resume?: { label: string; title: string; onPress: () => void };
};

export function PolishHero({ greeting, date, hukamnama, resume }: HeroProps) {
  const t = useTheme();
  const wide = useWindowDimensions().width >= 600;
  return (
    <View style={[raised(t), styles.hero]}>
      <Image
        source={require('../../assets/images/darbar-sahib-01.jpg')}
        accessibilityLabel="Sri Harmandir Sahib, Amritsar"
        resizeMode="cover"
        style={[styles.photo, wide && { height: 250 }]}
      />
      <View style={styles.body}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Khanda size={36} />
          <View style={{ flex: 1 }}>
            <Text accessibilityRole="header" style={[type.title, { color: t.ink, fontFamily: fonts.serifItalic }]}>{greeting}</Text>
            <Text style={[type.small, { color: t.sub }]}>{date}</Text>
          </View>
        </View>
        {hukamnama ? <Button title="Today's Hukamnama" tone="accent" icon="arrow-forward" onPress={hukamnama.onPress} /> : null}
        {resume ? (
          <Pressable
            onPress={resume.onPress}
            accessibilityRole="button"
            accessibilityLabel={`${resume.label} ${resume.title}`}
            style={({ pressed }) => [styles.resume, { backgroundColor: pressed ? t.sand : t.sunk, borderColor: t.line }]}
          >
            <Icon name="bookmark" size={20} color={t.icon} />
            <View style={{ flex: 1 }}>
              <Text style={[type.small, { color: t.sub }]}>{resume.label}</Text>
              <Text style={[type.heading, { color: t.ink }]}>{resume.title}</Text>
            </View>
            <Icon name="chevron-forward" size={18} color={t.sub} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export type QuickTile = { icon: IconName; label: string; href: string };

// Four large tiles in a 2 x 2 block on a phone and one row of four on a wide screen.
export function QuickTiles({ tiles }: { tiles: QuickTile[] }) {
  const t = useTheme();
  if (!tiles.length) return null;
  return (
    <View style={styles.tiles}>
      {tiles.map((q) => (
        <Pressable
          key={q.href}
          onPress={() => router.push(q.href as never)}
          accessibilityRole="button"
          accessibilityLabel={q.label}
          style={({ pressed }) => [styles.tile, { backgroundColor: pressed ? t.sand : t.card, borderColor: t.line, borderBottomColor: t.edge }]}
        >
          <IconChip icon={q.icon} size={48} />
          <Text style={[type.label, { color: t.ink, textAlign: 'center' }]}>{q.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { overflow: 'hidden', marginTop: 16, padding: 0 },
  photo: { width: '100%', height: 150 },
  body: { padding: 16, gap: 14 },
  resume: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TOUCH + 12, paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.field, borderWidth: 1 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 20 },
  tile: { flexGrow: 1, flexBasis: '45%', minHeight: 104, alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, paddingHorizontal: 8, borderRadius: radius.card, borderWidth: 1, borderBottomWidth: 4 },
});
