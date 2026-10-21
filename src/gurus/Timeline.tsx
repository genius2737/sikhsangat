import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { type, useTheme } from '@/ui';
import { Guru, TIMELINE, guruship, lifeYears, toFraction } from './logic';

const LABEL_MIN = 16; // px a band needs before its number fits above it

// Thin strip on the navy header: one band per guruship, 1469 to 1708. `active` highlights one Guru.
export function TimelineStrip({ gurus, active }: { gurus: Guru[]; active?: string }) {
  const t = useTheme();
  const [width, setWidth] = useState(0);
  const bands = gurus.map((g, i) => ({ g, i, p: guruship(g) })).filter((b) => b.p);
  const label = active
    ? `Timeline ${TIMELINE.start} to ${TIMELINE.end}, showing when ${gurus.find((g) => g.id === active)?.name ?? 'this Guru'} was Guru`
    : `Timeline of the ten Gurus from ${TIMELINE.start} to ${TIMELINE.end}`;
  return (
    <View accessible accessibilityLabel={label} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <View style={{ height: 16 }}>
        {width > 0 ? bands.map(({ g, i, p }) => {
          const left = toFraction(p!.start) * width;
          const w = toFraction(p!.end) * width - left;
          if (w < LABEL_MIN && g.id !== active) return null;
          return (
            <Text key={g.id} style={[type.overline, { position: 'absolute', left: left + w / 2 - 10, width: 20, textAlign: 'center', letterSpacing: 0, color: !active || g.id === active ? t.onNavy : t.onNavySub }]}>
              {i + 1}
            </Text>
          );
        }) : null}
      </View>
      <View style={{ height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: t.onNavySub, marginTop: 2 }}>
        {width > 0 ? bands.map(({ g, i, p }) => {
          const left = toFraction(p!.start) * width;
          const w = Math.max(2, toFraction(p!.end) * width - left);
          // Alternate marigold and cream so neighbours read apart; with a highlight, only that Guru is marigold.
          const color = active ? (g.id === active ? t.accent : t.onNavySub) : i % 2 === 0 ? t.accent : t.onNavy;
          return <View key={g.id} style={{ position: 'absolute', top: 0, bottom: 0, left, width: w, backgroundColor: color, borderRightWidth: 1, borderRightColor: t.navy }} />;
        }) : null}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
        <Text style={[type.small, { color: t.onNavySub }]}>{TIMELINE.start}</Text>
        <Text style={[type.small, { color: t.onNavySub }]}>{TIMELINE.end}</Text>
      </View>
    </View>
  );
}

// Tiny bar on each card: the Guru's lifetime, with the guruship drawn over it, on the same axis as the strip.
export function LifeBar({ guru }: { guru: Guru }) {
  const t = useTheme();
  const { born, died } = lifeYears(guru);
  const p = guruship(guru);
  if (born == null || died == null) return null;
  const pct = (y: number) => `${toFraction(y) * 100}%` as const;
  const span = (a: number, b: number) => ({ left: pct(a), width: `${Math.max(0.8, (toFraction(b) - toFraction(a)) * 100)}%` as const });
  return (
    <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ height: 4, borderRadius: 2, backgroundColor: t.track, marginTop: 12, overflow: 'hidden' }}>
      <View style={[{ position: 'absolute', top: 0, bottom: 0, backgroundColor: t.ink, opacity: 0.25 }, span(born, died)]} />
      {p ? <View style={[{ position: 'absolute', top: 0, bottom: 0, backgroundColor: t.accent }, span(p.start, p.end)]} /> : null}
    </View>
  );
}
