// The Khanda (public-domain CC0 file, job 122) and our own Ik Onkar sign (job 121), not taken from any app or website. Shown with dignity only:
// the Home hero, section markers, the splash and empty states. Never on a button that is tapped again and again, never
// in a footer or list separator, never as a repeating pattern, never cropped or stretched (square viewBox, one size
// prop), never on a low-contrast or dark red background (pass `color` with enough contrast).
import React from 'react';
import { StyleProp, Text, TextStyle } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { fonts, useTheme } from '@/ui';

// Khanda: the public-domain (CC0) emblem from freesvg.org/sikh-emblem, originally published to Wikimedia by Fred the
// Oyster in 2014 (OWNER-DOCS/design/Khanda-CC0.svg). Drawn from its own paths, recoloured, never stretched: `size` is
// the height and the width follows the drawing's 186 x 220 shape. Credited on the Credits page (src/credits/records.ts).
const KHANDA_PATHS = [
  'M93,123.2c-22.8,0-41.3-18.5-41.3-41.3c0-22.8,18.5-41.3,41.3-41.3c22.8,0,41.3,18.5,41.3,41.3C134.3,104.7,115.8,123.2,93,123.2z M93,49.4C75,49.4,60.4,64,60.4,82S75,114.5,93,114.5s32.6-14.6,32.6-32.6S111,49.4,93,49.4z',
  'M108.5,39.4c-4.7-2.6-13.1-11-15.5-16.7c-2.3,5.7-10.8,14-15.5,16.7c1.5,2.7,10.5,22.1,10.3,42.2C87.6,104,78,127.3,78,128.8c6.9,2.1,14.9,10.1,15,12.4c0.1-2.4,8.1-10.3,15-12.4c0-1.6-9.6-24.8-9.8-47.2C97.9,61.5,106.9,42,108.5,39.4z',
  'M49.7,54.8c-8.4,3.1-26.3,17.8-22.3,45.8s21.6,40.6,24.1,45.6c0.4,0.7,8.5,11.3,7.9,15.6c4.9-4.9,14.3-12.3,15.6-13.6c4.5,2.7,36,16.6,36,19.8c0,3.3,0.3,1.3-0.5,2.1c-0.8,0.8-1.2,4.8,1.6,5.9c2.8,1,6.7-1.1,6.7-3s0.7-5.4-3.7-8.5c-4.3-3-37.6-21.2-39.3-22c-1.7-0.9-27.8-18.7-33.3-32S27.7,79,49.7,54.8z',
  'M136.3,54.8c8.4,3.1,26.3,17.8,22.3,45.8s-21.6,40.6-24.1,45.6c-0.4,0.7-8.5,11.3-7.9,15.6c-4.9-4.9-14.3-12.3-15.6-13.6c-4.5,2.7-36,16.6-36,19.8c0,3.3-0.3,1.3,0.5,2.1c0.8,0.8,1.2,4.8-1.6,5.9c-2.8,1-6.7-1.1-6.7-3s-0.7-5.4,3.7-8.5c4.3-3,37.6-21.2,39.3-22c1.7-0.9,27.8-18.7,33.3-32C149.1,97.2,158.3,79,136.3,54.8z',
];
export function Khanda({ size = 64, color, label = 'Khanda' }: { size?: number; color?: string; label?: string }) {
  const t = useTheme();
  const c = color ?? t.icon;
  return (
    <Svg width={(size * 186) / 220} height={size} viewBox="0 0 186 220" accessibilityRole="image" accessibilityLabel={label}>
      {KHANDA_PATHS.map((d) => <Path key={d.slice(0, 12)} d={d} fill={c} />)}
      <Rect x={90} y={135.2} width={6} height={40.8} fill={c} />
      <Circle cx={93} cy={180.8} r={5.6} fill={c} />
    </Svg>
  );
}

// Ik Onkar, the Gurmukhi sign ੴ set in the reading face. Text, so it scales with the system text size.
export function IkOnkar({ size = 40, color, style }: { size?: number; color?: string; style?: StyleProp<TextStyle> }) {
  const t = useTheme();
  return (
    <Text accessibilityLabel="Ik Onkar" style={[{ fontFamily: fonts.gurmukhi, fontSize: size, lineHeight: size * 1.9, color: color ?? t.icon, textAlign: 'center' }, style]}>
      {'ੴ'}
    </Text>
  );
}
