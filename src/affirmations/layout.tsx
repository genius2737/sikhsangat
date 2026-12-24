// Affirmations layout (feat_affirm_layout, off by default): the Affirmations screens set out in the app's own design
// system. Each group of choices sits on one raised paper card under its heading, the player's controls are grouped under
// small labels, and the words are on a quiet panel. Nothing is added or taken away: every control, notice, safety
// limit and help line is the same as with the switch off; only where things sit changes.
import React from 'react';
import { Text, View } from 'react-native';
import { SectionTitle, edge, radius, raised, space, type, typo, useTheme } from '@/ui';
import { useContent } from '@/content';
import type { colours } from './logic';

type Ink = ReturnType<typeof colours>;

/** True when the Affirmations layout switch is on. */
export function useAffLayout() {
  return useContent().on('affirm_layout');
}

/** A heading and its group. With the layout on, the group sits on one raised paper card; off, as before. */
export function AffSection({ title, action, onAction, children }: { title: string; action?: string; onAction?: () => void; children: React.ReactNode }) {
  const t = useTheme();
  const layout = useAffLayout();
  if (!layout) return <><SectionTitle title={title} action={action} onAction={onAction} />{children}</>;
  return (
    <>
      <SectionTitle title={title} action={action} onAction={onAction} />
      <View style={[raised(t), { paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.lg, marginBottom: space.sm }]}>{children}</View>
    </>
  );
}

/** A small label over one group of the player's controls (in the player's own colours). */
export function PlayerGroup({ label, ink, children }: { label: string; ink: Ink; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: space.lg }}>
      <Text accessibilityRole="header" style={[typo('small', label), { color: ink.sub, textAlign: 'center', marginBottom: space.sm }]}>{label}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: space.sm }}>{children}</View>
    </View>
  );
}

/** The quiet panel the player's words and its controls sit on: a thin line in the player's colours, no shadow. */
export function PlayerPanel({ ink, children, style }: { ink: Ink; children: React.ReactNode; style?: object }) {
  return (
    <View style={[{ borderWidth: edge.line, borderColor: ink.sub + '55', borderRadius: radius.card, padding: space.lg }, style]}>{children}</View>
  );
}
