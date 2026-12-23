// Small pieces of the 30-day course screens (feat_harm_course). Text switches to the Gurmukhi face and a tall line height
// when it is Punjabi (docs/DESIGN-RULES.md: Gurmukhi line height at least 1.9).
import React from 'react';
import { Text } from 'react-native';
import { GURMUKHI_LINE, hasGurmukhi, typo, useTheme } from '@/ui';
import type { Experience } from '@/learn/logic';

export function Body({ children, x, bold, muted, size = 16, style }: { children: string; x?: Experience; bold?: boolean; muted?: boolean; size?: number; style?: object }) {
  const t = useTheme();
  const s = (x?.textScale ?? 1) * size;
  const base = typo(bold ? 'bodyStrong' : 'body', children);
  return <Text style={[base, { color: muted ? t.sub : t.ink, fontSize: s, lineHeight: hasGurmukhi(children) ? GURMUKHI_LINE(s) : Math.round(s * 1.5) }, style]}>{children}</Text>;
}

export function Head({ children, x, size = 25 }: { children: string; x?: Experience; size?: number }) {
  const t = useTheme();
  const s = Math.min(x?.textScale ?? 1, 1.3) * size;
  return <Text accessibilityRole="header" style={[typo('title', children), { color: t.ink, fontSize: s, lineHeight: hasGurmukhi(children) ? GURMUKHI_LINE(s) : Math.round(s * 1.35) }]}>{children}</Text>;
}
