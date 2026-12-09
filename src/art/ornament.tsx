// Manuscript ornament: a section divider, an arch crown for a page top and a leaf border.
import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { useTheme } from '@/ui';
import { Art, ArtProps } from './kit';

// A hairline that opens around a small lotus bud. Use between parts of a page instead of another box.
export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 20 }, style]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <View style={{ flex: 1, height: 1, backgroundColor: t.line }} />
      <Svg width={44} height={16} viewBox="0 0 44 16">
        <G fill="none" stroke={t.gold} strokeWidth={1.2} strokeLinejoin="round">
          <Path d="M22 2C18 6 18 10 22 14C26 10 26 6 22 2Z" fill={t.gold} />
          <Path d="M22 14C17 13 13 10 12 6C17 6 20 9 22 14ZM22 14C27 13 31 10 32 6C27 6 24 9 22 14Z" />
          <Circle cx={4} cy={8} r={1.4} fill={t.gold} />
          <Circle cx={40} cy={8} r={1.4} fill={t.gold} />
        </G>
      </Svg>
      <View style={{ flex: 1, height: 1, backgroundColor: t.line }} />
    </View>
  );
}

// The cusped arch over the top of a page or sheet.
export function ArchCrown(p: ArtProps) {
  const t = useTheme();
  const half = 'M4 56C4 40 22 40 28 36C30 26 48 24 62 24C68 14 92 14 106 14C114 8 138 8 160 2';
  return (
    <Art w={320} h={60} {...p}>
      <Path d={half} fill="none" stroke={t.gold} />
      <Path d={half} transform="translate(320 0) scale(-1 1)" fill="none" stroke={t.gold} />
      <Circle cx={160} cy={10} r={2.5} fill={t.gold} />
    </Art>
  );
}

// A running leaf scroll, as ruled at the edge of a manuscript page.
export function LeafBorder(p: ArtProps) {
  const t = useTheme();
  return (
    <Art w={320} h={18} {...p}>
      <Path d="M0 1H320M0 17H320" stroke={t.line} />
      {Array.from({ length: 10 }, (_, i) => i * 32).map((x) => (
        <G key={x} transform={`translate(${x} 9)`}>
          <Path d="M0 0C8 -7 8 -7 16 0S24 7 32 0" fill="none" stroke={t.gold} />
          <Path d="M8 -5q5-3 7 1q-4 2-7-1ZM24 5q5 3 7-1q-4-2-7 1Z" fill={t.gold} stroke="none" />
        </G>
      ))}
    </Art>
  );
}
