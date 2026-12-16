// Our own vector Khanda and Ik Onkar (job 121), drawn here, not taken from any app or website. Shown with dignity only:
// the Home hero, section markers, the splash and empty states. Never on a button that is tapped again and again, never
// in a footer or list separator, never as a repeating pattern, never cropped or stretched (square viewBox, one size
// prop), never on a low-contrast or dark red background (pass `color` with enough contrast).
import React from 'react';
import { StyleProp, Text, TextStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { fonts, useTheme } from '@/ui';

// Khanda: the double-edged sword, the chakkar around it and the two kirpans at its sides.
export function Khanda({ size = 64, color, label = 'Khanda' }: { size?: number; color?: string; label?: string }) {
  const t = useTheme();
  const c = color ?? t.icon;
  const kirpan = 'M27 82C8 64 8 34 26 10C21 34 25 58 38 76Z';
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityRole="image" accessibilityLabel={label}>
      <Circle cx={50} cy={50} r={19} fill="none" stroke={c} strokeWidth={4.5} />
      <Circle cx={50} cy={50} r={13.5} fill="none" stroke={c} strokeWidth={1.2} />
      <Path d={kirpan} fill={c} />
      <Path d={kirpan} fill={c} transform="translate(100 0) scale(-1 1)" />
      <Path d="M50 3C58 18 59 42 55 66L50 72L45 66C41 42 42 18 50 3Z" fill={c} />
      <Path d="M44 74h12v4H44zM47 78h6v14h-6z" fill={c} />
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
