// The calmer Gurus layout (feat_gurus_layout, off by default), built only from the design system: raised paper cards,
// round number seats in the gold wash, hairline dividers, theme colours and type. It draws no picture and no sacred
// symbol itself: a Guru is shown by his number and name, and the page may put his approved painting in the seat. All words come from the Guru rows (src/gurus/cards.ts).
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ListBlock, ListGroup, Card, MIN_TOUCH, fonts, latinText, radius, raised, space, type, typo, useTheme } from '@/ui';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { Icon } from '@/art/Icon';
import { InLangs } from '@/reading/Written';
import { teachingsList, type Guru } from './logic';
import { LifeBar, TimelineStrip } from './Timeline';
import { glanceFacts, heroLines, listLine, rowLabel, showsLifeBars } from './cards';

// The Guru's number in a round seat. Hidden from screen readers: every row and card says the number in its own label.
// The seat grows with the person's text size rather than cutting the number off.
export function GuruNumber({ n, size = 44, strong }: { n: number; size?: number; strong?: boolean }) {
  const t = useTheme();
  return (
    <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden aria-hidden
      style={{ minWidth: size, minHeight: size, paddingHorizontal: space.xs, borderRadius: radius.round, backgroundColor: strong ? t.accent : t.sand, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={[size < 40 ? type.label : type.heading, { color: strong ? t.onAccent : t.icon }]}>{n}</Text>
    </View>
  );
}

// The timeline in its own card, with a key for the small bars on the list (lifetime, and the years as Guru).
export function TimelineCard({ gurus, active, legend }: { gurus: Guru[]; active?: string; legend?: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  return (
    <Card style={{ marginBottom: space.lg }}>
      <Text style={[typo('overline', ct('Timeline')), { color: t.sub, marginBottom: space.sm }]}>{ct('Timeline')}</Text>
      <TimelineStrip gurus={gurus} active={active} />
      {legend && showsLifeBars(gurus) ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.lg, marginTop: space.md }}>
          <Key color={t.ink} faint label={ct('Lifetime')} />
          <Key color={t.accent} label={ct('Years as Guru')} />
        </View>
      ) : null}
    </Card>
  );
}

// One entry of the key: a short bar drawn as LifeBar draws it, and its words.
function Key({ color, faint, label }: { color: string; faint?: boolean; label: string }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
      <View style={{ width: 20, height: 4, borderRadius: radius.round, backgroundColor: t.track, overflow: 'hidden' }}>
        <View style={{ flex: 1, backgroundColor: color, opacity: faint ? 0.25 : 1 }} />
      </View>
      <Text style={[typo('small', label), { color: t.sub }]}>{label}</Text>
    </View>
  );
}

// All the Gurus in one raised card, a hairline between rows: number seat, name, years as Guru, essence and life bar.
// `number(g)` is the Guru's own place (1 to 10), kept when the owner hides or reorders rows. `seat` may stand something else
// where the number stands (app/gurus.tsx).
export function GuruListCard({ gurus, number, seat }: { gurus: Guru[]; number: (g: Guru) => number; seat?: (g: Guru, n: number, plain: React.ReactElement) => React.ReactNode }) {
  const t = useTheme();
  const ct = useChrome();
  if (!gurus.length) return null;
  return (
    <ListGroup top>
      {gurus.map((g) => {
        const n = number(g);
        const line = listLine(g, ct);
        return (
          <ListBlock key={g.id}><Pressable accessibilityRole="button" accessibilityLabel={rowLabel({ ...g, name: ct(g.name) }, n, ct)}
            onPress={() => router.push({ pathname: '/guru/[id]', params: { id: g.id } })}
            style={({ pressed }) => [styles.row, pressed && { backgroundColor: t.sand }]}>
            {seat ? seat(g, n, <GuruNumber n={n} />) : <GuruNumber n={n} />}
            <View style={{ flex: 1 }}>
              <Text style={[typo('heading', ct(g.name)), { color: t.ink }]}>{ct(g.name)}</Text>
              {line ? <Text style={[typo('small', line), { color: t.sub }]}>{line}</Text> : null}
              {g.essence ? <Text style={[typo('body', g.essence), { color: t.ink, marginTop: space.xs }]}>{g.essence}</Text> : null}
              <LifeBar guru={g} />
            </View>
            <Icon name="chevron-forward" size={18} color={t.sub} style={{ marginTop: space.md }} />
          </Pressable></ListBlock>
        );
      })}
    </ListGroup>
  );
}

// The top of a Guru's page: number seat and "The fifth Guru", the years of life, the name, the essence, then the facts
// at a glance in cells that wrap two or three across (one across with large text).
export function GuruHero({ guru, index }: { guru: Guru; index: number }) {
  const t = useTheme();
  const ct = useChrome();
  const { overline: english, years } = heroLines(guru, index);
  const overline = english ? ct(english) : '';
  const facts = glanceFacts(guru, index, ct, useChromeLang());
  return (
    <Card style={{ marginBottom: space.lg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        {index >= 0 ? <GuruNumber n={index + 1} size={48} strong /> : null}
        <View style={{ flex: 1 }}>
          {overline ? <Text style={[typo('overline', overline), { color: t.sub }]}>{overline}</Text> : null}
          {years ? <Text style={[typo('body', years), { color: t.sub }]}>{years}</Text> : null}
        </View>
      </View>
      <Text accessibilityRole="header" style={[typo('display', ct(guru.name)), { color: t.ink, marginTop: space.md }]}>{ct(guru.name)}</Text>
      <View style={{ marginTop: space.sm }}>
        <InLangs quiet gap={space.xs} texts={guru.texts.essence}>{(x) => <Text style={[typo('heading', x), latinText(x) ? { fontFamily: fonts.serifItalic } : null, { color: t.sub }]}>{x}</Text>}</InLangs>
      </View>
      {facts.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.lg }}>
          {facts.map((f) => (
            <View key={f.key} accessible accessibilityLabel={`${ct(f.label)}: ${f.value}`}
              style={{ flexGrow: 1, flexBasis: 140, padding: space.md, borderRadius: radius.field, backgroundColor: t.sunk }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
                <Icon name={f.icon} size={16} color={t.icon} />
                <Text style={[typo('small', ct(f.label)), { color: t.sub }]}>{ct(f.label)}</Text>
              </View>
              <Text style={[typo('bodyStrong', f.value), { color: t.ink, marginTop: space.xs }]}>{f.value}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </Card>
  );
}

// Key teachings in one card, a hairline between them and a small gold dot at each (a plain dot, not a symbol).
export function TeachingsCard({ texts }: { texts: Guru['texts']['teachings'] }) {
  const t = useTheme();
  const ct = useChrome();
  if (!texts.en && !texts.pa && !texts.hi) return null;
  return (
    <View style={{ marginTop: space.xl }}>
      <Text accessibilityRole="header" style={[typo('title', ct('Key teachings')), { color: t.ink, marginBottom: space.sm }]}>{ct('Key teachings')}</Text>
      <InLangs texts={texts}>{(text) => (
      <View style={[raised(t), { paddingHorizontal: space.lg }]}>
        {teachingsList(text).map((line, i) => (
          <View key={i} style={[{ flexDirection: 'row', gap: space.md, paddingVertical: space.md }, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.line }]}>
            <View style={{ width: 6, height: 6, borderRadius: radius.round, backgroundColor: t.gold, marginTop: 12 }} />
            <Text style={[typo('reading', line), { color: t.ink, flex: 1 }]}>{line}</Text>
          </View>
        ))}
      </View>
      )}</InLangs>
    </View>
  );
}

// Previous and next Guru as two raised cards side by side; an empty side keeps its room so the other stays put.
export function NeighbourCards({ prev, next, number }: { prev: Guru | null; next: Guru | null; number: (g: Guru) => number }) {
  if (!prev && !next) return null;
  return (
    <View style={{ flexDirection: 'row', gap: space.md, marginTop: space.xl }}>
      <Neighbour guru={prev} dir="prev" number={number} />
      <Neighbour guru={next} dir="next" number={number} />
    </View>
  );
}

function Neighbour({ guru, dir, number }: { guru: Guru | null; dir: 'prev' | 'next'; number: (g: Guru) => number }) {
  const t = useTheme();
  if (!guru) return <View style={{ flex: 1 }} />;
  const next = dir === 'next';
  const ct = useChrome();
  const word = ct(next ? 'Next Guru' : 'Previous Guru');
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${word}: ${ct(guru.name)}`}
      onPress={() => router.replace({ pathname: '/guru/[id]', params: { id: guru.id } })}
      style={({ pressed }) => [raised(t, pressed ? t.sand : t.card), { flex: 1, minHeight: MIN_TOUCH, padding: space.md, alignItems: next ? 'flex-end' : 'flex-start' }]}>
      <View style={{ flexDirection: next ? 'row-reverse' : 'row', alignItems: 'center', gap: space.xs }}>
        <Icon name={next ? 'arrow-forward' : 'arrow-back'} size={16} color={t.icon} />
        <Text style={[typo('small', word), { color: t.sub }]}>{word}</Text>
      </View>
      <View style={{ flexDirection: next ? 'row-reverse' : 'row', alignItems: 'center', gap: space.sm, marginTop: space.sm }}>
        <GuruNumber n={number(guru)} size={32} />
        <Text style={[typo('label', ct(guru.name)), { color: t.ink, flexShrink: 1, textAlign: next ? 'right' : 'left' }]}>{ct(guru.name)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md, minHeight: MIN_TOUCH + 24, paddingVertical: space.lg, paddingHorizontal: space.lg },
});
