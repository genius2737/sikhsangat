// The app's own icons: plain lines on a 24 grid, one stroke width, round ends. Takes the same name, size, color and
// style as <Ionicons>, so a screen changes only the tag. Every name used in the app is in glyphs.ts.
import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type Ionicons from '@expo/vector-icons/Ionicons';
import { cutOn, glyphFor, IconName as Drawn } from './glyphs';

// Our own names, and the Ionicons names screens already pass (glyphs.test.mjs checks each one used has a drawing).
export type IconName = Drawn | keyof typeof Ionicons.glyphMap;

export function Icon({ name, size = 24, color, style, accessibilityLabel }: {
  name: IconName; size?: number; color?: string; style?: StyleProp<ViewStyle>; accessibilityLabel?: string;
}) {
  const g = glyphFor(name);
  const stroke = color ?? 'currentColor';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" style={[{ flexShrink: 0 }, style]} accessibilityLabel={accessibilityLabel}>
      {g.fill ? <Path d={g.fill} fill={stroke} stroke={stroke} strokeWidth={1.7} strokeLinejoin="round" strokeLinecap="round" /> : null}
      {g.line ? <Path d={g.line} fill="none" stroke={g.knockout ? cutOn(color) : stroke} strokeWidth={1.7} strokeLinejoin="round" strokeLinecap="round" /> : null}
    </Svg>
  );
}
