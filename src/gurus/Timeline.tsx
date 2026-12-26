import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { type, useTheme, radius } from '@/ui';
import { Guru, TIMELINE, guruNumber, guruship, lifeYears, toFraction, labelBox, labelLayout } from './logic';
import { useChrome } from '@/chrome/useChrome';
import { useTextScale } from '@/display/lines';

// Thin strip under the page title: one band per guruship, 1469 to 1708. `active` highlights one Guru.
export function TimelineStrip({ gurus, active }: { gurus: Guru[]; active?: string }) {
  const t = useTheme();
  const ct = useChrome();
  const { box, rowH } = labelBox(useTextScale()); // the app's own text size too, or the 10 breaks in two
  const [width, setWidth] = useState(0);
  const bands = gurus.map((g, i) => ({ g, i, p: guruship(g) })).filter((b) => b.p);
  const centres = bands.map(({ p }) => (toFraction(p!.start) + toFraction(p!.end)) * width / 2);
  const spots = labelLayout(centres, width, box);
  const rowCount = 1 + Math.max(0, ...spots.map((s) => s.row));
  const label = active
    ? ct('Timeline {from} to {to}, showing when {name} was Guru', { from: TIMELINE.start, to: TIMELINE.end, name: ct(gurus.find((g) => g.id === active)?.name ?? 'this Guru') })
    : ct('Timeline of the ten Gurus from {from} to {to}', { from: TIMELINE.start, to: TIMELINE.end });
  return (
    <View accessible accessibilityLabel={label} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <View style={{ height: width > 0 ? rowCount * rowH : rowH }}>
        {width > 0 ? bands.map(({ g }, k) => {
          return (
            <Text key={g.id} style={[type.overline, { position: 'absolute', top: spots[k].row * rowH, left: spots[k].left, width: box, textAlign: 'center', letterSpacing: 0, color: !active || g.id === active ? t.ink : t.sub }]}>
              {guruNumber(g, gurus)}
            </Text>
          );
        }) : null}
      </View>
      <View style={{ height: 8, borderRadius: radius.round, overflow: 'hidden', backgroundColor: t.track, marginTop: 2 }}>
        {width > 0 ? bands.map(({ g, i, p }) => {
          const left = toFraction(p!.start) * width;
          const w = Math.max(2, toFraction(p!.end) * width - left);
          // Alternate the two golds so neighbours read apart; with a highlight, only that Guru is coloured.
          const color = active ? (g.id === active ? t.icon : t.track) : i % 2 === 0 ? t.gold : t.accent;
          return <View key={g.id} style={{ position: 'absolute', top: 0, bottom: 0, left, width: w, backgroundColor: color, borderRightWidth: 1, borderRightColor: t.bg }} />;
        }) : null}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
        <Text style={[type.small, { color: t.sub }]}>{TIMELINE.start}</Text>
        <Text style={[type.small, { color: t.sub }]}>{TIMELINE.end}</Text>
      </View>
    </View>
  );
}

// Tiny bar on each row: the Guru's lifetime, with the guruship drawn over it, on the same axis as the strip.
export function LifeBar({ guru }: { guru: Guru }) {
  const t = useTheme();
  const { born, died } = lifeYears(guru);
  const p = guruship(guru);
  if (born == null || died == null) return null;
  const pct = (y: number) => `${toFraction(y) * 100}%` as const;
  const span = (a: number, b: number) => ({ left: pct(a), width: `${Math.max(0.8, (toFraction(b) - toFraction(a)) * 100)}%` as const });
  return (
    <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ height: 4, borderRadius: radius.round, backgroundColor: t.track, marginTop: 12, overflow: 'hidden' }}>
      <View style={[{ position: 'absolute', top: 0, bottom: 0, backgroundColor: t.ink, opacity: 0.25 }, span(born, died)]} />
      {p ? <View style={[{ position: 'absolute', top: 0, bottom: 0, backgroundColor: t.accent }, span(p.start, p.end)]} /> : null}
    </View>
  );
}
