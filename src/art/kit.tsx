// Shared parts of the illustrations. One style (DESIGN.md, "fine line and soft gold wash"): a single fine line, flat soft
// gold fills, no gradients, colours from the theme only, so every piece works in light and dark.
import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { useTheme } from '@/ui';

export type ArtProps = { style?: StyleProp<ViewStyle>; label?: string };
export const STROKE = 1.4;

export function useArt() {
  const t = useTheme();
  return { line: t.artLine, fill: t.artFill, deep: t.artFill2, sky: t.artSky, paper: t.bg, card: t.card };
}

// Fills the width it is given and keeps the drawing's shape. Without a label it is decoration for a screen reader.
export function Art({ w, h, children, style, label }: ArtProps & { w: number; h: number; children: React.ReactNode }) {
  return (
    <View
      style={[{ width: '100%', aspectRatio: w / h }, style]}
      accessible={!!label}
      accessibilityRole={label ? 'image' : undefined}
      accessibilityLabel={label}
      accessibilityElementsHidden={!label}
      importantForAccessibility={label ? 'yes' : 'no-hide-descendants'}
    >
      <Svg width="100%" height="100%" viewBox={`0 0 ${w} ${h}`}>
        <G strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round">{children}</G>
      </Svg>
    </View>
  );
}

// ---------- path builders (exact symmetry: every curve is mirrored about x) ----------
export const domePath = (x: number, y: number, w: number, h: number) =>
  `M${x - w} ${y}C${x - w * 1.18} ${y - h * 0.5} ${x - w * 0.34} ${y - h * 0.7} ${x} ${y - h}C${x + w * 0.34} ${y - h * 0.7} ${x + w * 1.18} ${y - h * 0.5} ${x + w} ${y}Z`;
export const archPath = (x: number, y: number, a: number, side: number) =>
  `M${x - a} ${y}V${y - side}C${x - a} ${y - side - a * 0.7} ${x - a * 0.35} ${y - side - a * 0.8} ${x} ${y - side - a * 1.3}C${x + a * 0.35} ${y - side - a * 0.8} ${x + a} ${y - side - a * 0.7} ${x + a} ${y - side}V${y}`;

export function Dome({ x, y, w, h, fill }: { x: number; y: number; w: number; h: number; fill?: string }) {
  const a = useArt();
  return (
    <G>
      <Path d={domePath(x, y, w, h)} fill={fill ?? a.fill} stroke={a.line} />
      {/* two mirrored ribs */}
      <Path d={`M${x - w * 0.5} ${y}C${x - w * 0.6} ${y - h * 0.5} ${x - w * 0.15} ${y - h * 0.75} ${x} ${y - h}C${x + w * 0.15} ${y - h * 0.75} ${x + w * 0.6} ${y - h * 0.5} ${x + w * 0.5} ${y}`} fill="none" stroke={a.line} />
      <Path d={`M${x} ${y - h}v${-h * 0.35}`} stroke={a.line} />
      <Circle cx={x} cy={y - h - h * 0.18} r={Math.max(1.4, w * 0.09)} fill={a.deep} stroke={a.line} />
    </G>
  );
}

// A small open pavilion: dome on slim pillars.
export function Chhatri({ x, y, w }: { x: number; y: number; w: number }) {
  const a = useArt();
  const ph = w * 1.2;
  return (
    <G>
      <Path d={`M${x - w * 0.85} ${y}v${-ph}M${x} ${y}v${-ph}M${x + w * 0.85} ${y}v${-ph}`} stroke={a.line} />
      <Path d={`M${x - w * 1.15} ${y - ph}h${w * 2.3}`} stroke={a.line} />
      <Dome x={x} y={y - ph} w={w * 0.9} h={w * 1.15} />
    </G>
  );
}

// The skyline used by the headers: a central hall with a dome, an arcade on each side and a chhatri at each end.
export function Skyline({ x, y, s = 1, lit }: { x: number; y: number; s?: number; lit?: boolean }) {
  const a = useArt();
  const door = lit ? a.deep : a.sky;
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Path d="M-132 0V-26H-40V0ZM40 0V-26H132V0Z" fill={a.paper} stroke={a.line} />
      {[-118, -96, -74, -52, 52, 74, 96, 118].map((cx) => <Path key={cx} d={archPath(cx, 0, 7, 9)} fill={door} stroke={a.line} />)}
      <Chhatri x={-122} y={-26} w={9} />
      <Chhatri x={122} y={-26} w={9} />
      <Chhatri x={-58} y={-26} w={7} />
      <Chhatri x={58} y={-26} w={7} />
      <Path d="M-40 0V-48H40V0" fill={a.paper} stroke={a.line} />
      <Path d="M-44 -48H44M-36 -53H36" stroke={a.line} />
      <Path d={archPath(0, 0, 13, 20)} fill={door} stroke={a.line} />
      <Path d={archPath(-27, 0, 6, 13)} fill={door} stroke={a.line} />
      <Path d={archPath(27, 0, 6, 13)} fill={door} stroke={a.line} />
      <Dome x={0} y={-53} w={27} h={34} fill={a.deep} />
      <Dome x={-32} y={-53} w={7} h={10} />
      <Dome x={32} y={-53} w={7} h={10} />
    </G>
  );
}

// Still water: short mirrored strokes that thin out downward.
export function Water({ x, y, w }: { x: number; y: number; w: number }) {
  const a = useArt();
  const rows = [[0, w / 2], [7, w * 0.36], [14, w * 0.24], [21, w * 0.12]];
  return (
    <G>
      {rows.map(([dy, half], i) => (
        <Path key={dy} d={i === 0 ? `M${x - half} ${y}H${x + half}` : `M${x - half} ${y + dy}h${half * 0.55}M${x - half * 0.2} ${y + dy}h${half * 0.4}M${x + half * 0.45} ${y + dy}h${half * 0.55}`} stroke={a.line} />
      ))}
    </G>
  );
}

export function Lotus({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const a = useArt();
  const petal = 'M0 0C-9 -10 -9 -24 0 -34C9 -24 9 -10 0 0Z';
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      {[-68, 68, -38, 38].map((r) => <Path key={r} d={petal} transform={`rotate(${r})`} fill={a.fill} stroke={a.line} />)}
      <Path d={petal} fill={a.deep} stroke={a.line} />
      <Path d="M-30 3Q0 12 30 3" fill="none" stroke={a.line} />
    </G>
  );
}

export function Lamp({ x, y, s = 1, lit = true }: { x: number; y: number; s?: number; lit?: boolean }) {
  const a = useArt();
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      {lit ? (
        <G>
          <Path d="M0 -18C-11 -26 -8 -40 0 -54C8 -40 11 -26 0 -18Z" fill={a.deep} stroke={a.line} />
          <Path d="M0 -21C-4 -25 -3 -31 0 -37C3 -31 4 -25 0 -21Z" fill={a.card} stroke="none" />
        </G>
      ) : null}
      <Path d="M0 -12v-6" stroke={a.line} />
      <Path d="M-34 -12H34C31 4 16 12 0 12S-31 4 -34 -12Z" fill={a.fill} stroke={a.line} />
      <Path d="M-26 -3Q0 5 26 -3M-10 12L-14 19H14L10 12" fill="none" stroke={a.line} />
    </G>
  );
}

export const Stars = ({ at }: { at: [number, number][] }) => {
  const a = useArt();
  return <G>{at.map(([x, y]) => <Path key={`${x}.${y}`} d={`M${x} ${y - 3.5}v7M${x - 3.5} ${y}h7`} stroke={a.line} />)}</G>;
};
