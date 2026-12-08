import React, { createContext, useCallback, useContext } from 'react';
import { Pressable, ScrollView, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Href, router, useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Fraunces_400Regular_Italic,
  Fraunces_600SemiBold,
  Fraunces_700Bold,
} from '@expo-google-fonts/fraunces';
import { DMSans_400Regular, DMSans_500Medium, DMSans_700Bold } from '@expo-google-fonts/dm-sans';
import {
  NotoSansGurmukhi_400Regular,
  NotoSansGurmukhi_600SemiBold,
} from '@expo-google-fonts/noto-sans-gurmukhi';
// Hindi (Devanagari) text typed with the in-app keyboard (feat_keyboard), and its Hindi keys.
import { NotoSansDevanagari_400Regular } from '@expo-google-fonts/noto-sans-devanagari';
import { useDark } from './store';
import { useContent } from './content';
import { useMiniPlayerSpace } from './listen/placement';
import { A11Y_FLAG, REDUCED_MOTION_FLAG, decorative, gurmukhiLang, iconTextColor, motionOff, pillLabel } from './a11y';
import { useReducedMotion } from './simran/hooks';
import { pressedState } from '@/a11y';

// ---------- Colour tokens ----------
// Keys up to onPrimary are the original palette shape; keep them, other screens use them.
export const light = {
  bg: '#F5EFE4',
  card: '#FFFFFF',
  ink: '#12303F',
  sub: '#4F6470',
  line: '#E4DAC8',
  primary: '#12303F',
  accent: '#F2B134',
  onPrimary: '#FFFFFF',
  reader: '#FBF7EE',
  icon: '#C26A0A', // deep marigold, icons only (not body text)
  onAccent: '#12303F',
  mint: '#E3EEEB',
  sand: '#FCE9C4',
  navy: '#12303F', // hero blocks (Hukamnama card, Sakhi header, Simran)
  onNavy: '#F5EFE4',
  onNavySub: '#C3CED3',
  track: '#E4DAC8',
};
export const dark: typeof light = {
  bg: '#0C1718',
  card: '#13262A',
  ink: '#F2EBDD',
  sub: '#9DB0B1',
  line: '#22393D',
  primary: '#F2B134',
  accent: '#F2B134',
  onPrimary: '#0C1718',
  reader: '#0F1D1F',
  icon: '#F2B134',
  onAccent: '#12303F',
  mint: '#1B3532',
  sand: '#3A2F17',
  navy: '#12303F',
  onNavy: '#F2EBDD',
  onNavySub: '#B5C4C6',
  track: '#22393D',
};
export type Palette = typeof light;

// ---------- Admin accent (config.accent) ----------
// The same rules live in backend/admin.html (live preview); keep the two in sync.
export const DEFAULT_ACCENT = '#F2B134';
// The backend's built-in default before the design existed; it means "not set", so it keeps the design marigold.
const LEGACY_DEFAULT = '#B7791F';
const HEX = /^#[0-9a-fA-F]{6}$/;
const WHITE = '#FFFFFF';
const BLACK = '#000000';

// A valid #RRGGBB (upper case), or the default when the value is empty, malformed or the legacy default.
export function cleanAccent(v: unknown): string {
  const s = typeof v === 'string' ? v.trim().toUpperCase() : '';
  return HEX.test(s) && s !== LEGACY_DEFAULT ? s : DEFAULT_ACCENT;
}
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (c: number[]) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string) {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
// Move c toward `to` (white or black) by the smallest step that makes ok() true.
function nudge(c: string, to: string, ok: (c: string) => boolean) {
  if (ok(c)) return c;
  let lo = 0, hi = 1;
  for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (ok(mix(c, to, m))) hi = m; else lo = m; }
  return mix(c, to, hi);
}
// Readable text on a fill: navy (the design's choice) or white, whichever contrasts more, and the fill
// itself is nudged until that text reaches 4.5:1, so text on the accent is never unreadable.
export function textOn(fill: string, navy = light.navy) {
  const fg = contrast(fill, navy) >= contrast(fill, WHITE) ? navy : WHITE;
  return { fg, fill: nudge(fill, fg === WHITE ? BLACK : WHITE, (c) => contrast(c, fg) >= 4.5) };
}

// The palette for a mode with the admin accent applied. The design default returns the palette unchanged.
export function accentPalette(base: Palette, isDark: boolean, value: unknown): Palette {
  const want = cleanAccent(value);
  if (want === DEFAULT_ACCENT) return base;
  // The accent is also text and icons on the navy hero blocks (and on the dark background), so it needs
  // 3:1 there; in light mode it must also stay visible on cream.
  const darkSurfaces = isDark ? [base.navy, base.card, base.bg] : [base.navy];
  const onDark = (c: string) => darkSurfaces.every((s) => contrast(c, s) >= 3);
  let a = nudge(want, WHITE, onDark);
  if (!isDark) a = nudge(a, BLACK, (c) => contrast(c, base.bg) >= 1.5);
  // Darkening the fill for white text must not undo the 3:1 above; if it would, use navy text.
  let on = textOn(a, base.navy);
  if (!onDark(on.fill)) on = { fg: base.navy, fill: nudge(a, WHITE, (c) => contrast(c, base.navy) >= 4.5) };
  a = on.fill;
  const sand = isDark ? mix(a, base.bg, 0.82) : mix(a, WHITE, 0.73);
  const p: Palette = { ...base, accent: a, onAccent: on.fg, sand };
  if (isDark) return { ...p, primary: a, onPrimary: textOn(a, base.onPrimary).fg, icon: a };
  // Light mode icons are a deeper shade of the accent, 3:1 on cream, white cards and sand chips.
  return { ...p, icon: nudge(a, BLACK, (c) => [base.bg, base.card, sand].every((s) => contrast(c, s) >= 3)) };
}

const themes = new Map<string, Palette>();
export function useTheme(): Palette {
  const isDark = useDark();
  const accent = useContent().content.config.accent;
  const key = `${isDark}:${accent}`;
  let p = themes.get(key);
  if (!p) { p = accentPalette(isDark ? dark : light, isDark, accent); themes.set(key, p); }
  return p;
}

// For screens with a navy top (Simran, Sakhis): light status bar while focused, restored on leave.
export function useLightStatusBar() {
  const dark = useDark();
  useFocusEffect(useCallback(() => {
    setStatusBarStyle('light');
    return () => setStatusBarStyle(dark ? 'light' : 'dark');
  }, [dark]));
}

// ---------- Typography ----------
// Pass to useFonts() in app/_layout.tsx. Custom families carry their own weight, so never add fontWeight.
export const appFonts = {
  Fraunces_400Regular_Italic,
  Fraunces_600SemiBold,
  Fraunces_700Bold,
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_700Bold,
  NotoSansGurmukhi_400Regular,
  NotoSansGurmukhi_600SemiBold,
  NotoSansDevanagari_400Regular,
};

export const fonts = {
  serif: 'Fraunces_600SemiBold',
  serifBold: 'Fraunces_700Bold',
  serifItalic: 'Fraunces_400Regular_Italic',
  body: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  bold: 'DMSans_700Bold',
  gurmukhi: 'NotoSansGurmukhi_400Regular',
  gurmukhiBold: 'NotoSansGurmukhi_600SemiBold',
  devanagari: 'NotoSansDevanagari_400Regular',
};

export const type = {
  display: { fontFamily: fonts.serifBold, fontSize: 30, lineHeight: 36 },
  title: { fontFamily: fonts.serif, fontSize: 22, lineHeight: 28 },
  heading: { fontFamily: fonts.serif, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22 },
  bodyStrong: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 18 },
  small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
  overline: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 16, letterSpacing: 1.2 },
  gurmukhi: { fontFamily: fonts.gurmukhi, fontSize: 20, lineHeight: 34 },
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof type;
const GURMUKHI = /[਀-੿]/;
export const hasGurmukhi = (s: unknown) => typeof s === 'string' && GURMUKHI.test(s);

// Typography helper: a variant's style, switching to Noto Sans Gurmukhi when the text is Gurmukhi.
export function typo(variant: TypeVariant, text?: unknown): TextStyle {
  const base = type[variant];
  if (!hasGurmukhi(text)) return base;
  const strong = variant === 'display' || variant === 'title' || variant === 'heading' || variant === 'bodyStrong';
  return { ...base, fontFamily: strong ? fonts.gurmukhiBold : fonts.gurmukhi, lineHeight: Math.round(base.fontSize * 1.6) };
}

// Text on a navy surface reads in cream; Card tone="navy" sets this for its children.
const OnNavy = createContext(false);
function useInk() {
  const t = useTheme();
  const navy = useContext(OnNavy);
  return navy ? { ink: t.onNavy, sub: t.onNavySub } : { ink: t.ink, sub: t.sub };
}

// ---------- Layout ----------
export function Screen({ children, padded = true, top, bg, style }: { children: React.ReactNode; padded?: boolean; top?: boolean; bg?: string; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const extra = useMiniPlayerSpace();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: bg ?? t.bg }}
      contentContainerStyle={[padded ? { padding: 20, paddingBottom: 48 + extra } : undefined, top ? { paddingTop: insets.top + 12 } : undefined, style]}
    >
      {children}
    </ScrollView>
  );
}

export type Tone = 'default' | 'navy' | 'mint' | 'sand';

export function Card({ children, style, onPress, tone = 'default', accessibilityLabel }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; tone?: Tone; accessibilityLabel?: string }) {
  const t = useTheme();
  const surface =
    tone === 'navy' ? { backgroundColor: t.navy, borderColor: t.navy }
    : tone === 'mint' ? { backgroundColor: t.mint, borderColor: t.mint }
    : tone === 'sand' ? { backgroundColor: t.sand, borderColor: t.sand }
    : { backgroundColor: t.card, borderColor: t.line };
  const inner = <OnNavy.Provider value={tone === 'navy'}>{children}</OnNavy.Provider>;
  if (!onPress) return <View style={[styles.card, surface, style]}>{inner}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.card, surface, style, pressed && styles.pressed]}
    >
      {inner}
    </Pressable>
  );
}

export function H({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  const c = useInk();
  return <Text accessibilityRole="header" style={[styles.h, typo('title', children), { color: c.ink }, style]}>{children}</Text>;
}

export function P({ children, muted, style }: { children: React.ReactNode; muted?: boolean; style?: object }) {
  const c = useInk();
  return <Text style={[typo('body', children), { color: muted ? c.sub : c.ink }, style]}>{children}</Text>;
}

// Any Gurmukhi text: Noto Sans Gurmukhi with room for matras above and below.
export function GText({ children, size = 20, bold, muted, style }: { children: React.ReactNode; size?: number; bold?: boolean; muted?: boolean; style?: StyleProp<TextStyle> }) {
  const c = useInk();
  const a11y = useA11yPass();
  return (
    <Text {...(gurmukhiLang(a11y) as object)} style={[{ fontFamily: bold ? fonts.gurmukhiBold : fonts.gurmukhi, fontSize: size, lineHeight: Math.round(size * 1.6), color: muted ? c.sub : c.ink }, style]}>
      {children}
    </Text>
  );
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const t = useTheme();
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[type.heading, { color: t.ink, flex: 1 }]}>{title}</Text>
      {action && onAction ? (
        <Pressable onPress={onAction} accessibilityRole="button" hitSlop={8} style={styles.sectionAction}>
          <Text style={[type.label, { color: t.ink }]}>{action}</Text>
          <Ionicons name="chevron-forward" size={16} color={t.icon} />
        </Pressable>
      ) : null}
    </View>
  );
}

export type IconName = keyof typeof Ionicons.glyphMap;

// Accessibility pass switch (feat_a11y_pass, off by default).
export function useA11yPass() {
  const { on } = useContent();
  return on(A11Y_FLAG);
}

// Reduced motion (feat_reduced_motion, off by default): true when the switch is on and the device asks for less motion.
export function useMotionOff() {
  const { on } = useContent();
  const system = useReducedMotion();
  return motionOff(on(REDUCED_MOTION_FLAG), system);
}

// Darker marigold for small text that used t.icon (feat_a11y_pass); the plain icon colour when the switch is off.
export function useIconText() {
  const t = useTheme();
  return iconTextColor(useA11yPass(), t.icon);
}

export function IconChip({ icon, tone = 'sand', size = 44 }: { icon: IconName; tone?: 'sand' | 'mint' | 'navy' | 'accent'; size?: number }) {
  const t = useTheme();
  const a11y = useA11yPass();
  const bg = tone === 'mint' ? t.mint : tone === 'navy' ? t.navy : tone === 'accent' ? t.accent : t.sand;
  const fg = tone === 'navy' ? t.accent : tone === 'accent' ? t.onAccent : t.icon;
  return (
    <View {...decorative(a11y)} style={{ width: size, height: size, borderRadius: size * 0.32, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={icon} size={Math.round(size * 0.5)} color={fg} />
    </View>
  );
}

export function Tile({ icon, label, href, onPress }: { icon: IconName; label: string; href?: Href; onPress?: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress ?? (() => href && router.push(href))}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.tile, { backgroundColor: t.card, borderColor: t.line }, pressed && styles.pressed]}
    >
      <IconChip icon={icon} />
      <Text numberOfLines={3} style={[type.label, { color: t.ink, marginTop: 10, textAlign: 'center' }]}>{label}</Text>
    </Pressable>
  );
}

export function Button({ title, onPress, tone = 'primary', icon, style, disabled, accessibilityLabel }: { title: string; onPress: () => void; tone?: 'primary' | 'ghost' | 'accent'; icon?: IconName; style?: StyleProp<ViewStyle>; disabled?: boolean; accessibilityLabel?: string }) {
  const t = useTheme();
  const navy = useContext(OnNavy);
  const a11y = useA11yPass();
  const look =
    tone === 'accent' ? { bg: t.accent, fg: t.onAccent, border: t.accent }
    : tone === 'ghost' ? { bg: 'transparent', fg: navy ? t.onNavy : t.ink, border: navy ? t.onNavySub : t.line }
    : { bg: t.primary, fg: t.onPrimary, border: t.primary };
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [styles.btn, { backgroundColor: look.bg, borderColor: look.border }, style, pressed && styles.pressed, disabled && styles.disabled]}
    >
      <Text style={[type.bodyStrong, { color: look.fg }]}>{title}</Text>
      {icon ? <Ionicons name={icon} size={18} color={look.fg} {...decorative(a11y)} /> : null}
    </Pressable>
  );
}

export function Pill({ label, active, onPress, icon, accessibilityLabel, disabled }: { label: string; active?: boolean; onPress: () => void; icon?: IconName; accessibilityLabel?: string; disabled?: boolean }) {
  const t = useTheme();
  const fg = active ? t.onPrimary : t.ink;
  const a11y = useA11yPass();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active, disabled: !!disabled }} {...pressedState(active)}
      accessibilityLabel={pillLabel(a11y, label, accessibilityLabel, icon)}
      style={({ pressed }) => [styles.pill, { backgroundColor: active ? t.primary : t.card, borderColor: active ? t.primary : t.line }, pressed && styles.pressed, disabled && styles.disabled]}
    >
      {icon ? <Ionicons name={icon} size={16} color={active ? fg : t.icon} {...decorative(a11y)} /> : null}
      {label ? <Text style={[type.label, { color: fg }]}>{label}</Text> : null}
    </Pressable>
  );
}

export function Row({ children, gap = 10, style }: { children: React.ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap }, style]}>{children}</View>;
}

// Grouped list (settings-style rows inside one card).
export function ListGroup({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  const items = React.Children.toArray(children).filter(Boolean);
  return (
    <View style={[styles.card, { backgroundColor: t.card, borderColor: t.line, padding: 0, overflow: 'hidden' }]}>
      {items.map((c, i) => (
        <View key={i} style={i > 0 ? { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.line } : undefined}>{c}</View>
      ))}
    </View>
  );
}

export function ListItem({ icon, label, detail, href, onPress, right }: { icon?: IconName; label: string; detail?: string; href?: Href; onPress?: () => void; right?: React.ReactNode }) {
  const t = useTheme();
  const press = onPress ?? (href ? () => router.push(href) : undefined);
  const body = (
    <>
      {icon ? <IconChip icon={icon} size={36} /> : null}
      <View style={{ flex: 1 }}>
        <Text style={[typo('label', label), { color: t.ink, fontSize: 16 }]}>{label}</Text>
        {detail ? <Text style={[type.small, { color: t.sub }]}>{detail}</Text> : null}
      </View>
      {right ?? (press ? <Ionicons name="chevron-forward" size={18} color={t.sub} /> : null)}
    </>
  );
  if (!press) return <View style={styles.item}>{body}</View>;
  return (
    <Pressable onPress={press} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.item, pressed && { backgroundColor: t.bg }]}>
      {body}
    </Pressable>
  );
}

export function ProgressBar({ value, color, track }: { value: number; color?: string; track?: string }) {
  const t = useTheme();
  const pct = Math.max(0, Math.min(1, value || 0));
  return (
    <View style={{ height: 8, borderRadius: 4, backgroundColor: track ?? t.track, overflow: 'hidden' }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }}>
      <View style={{ width: `${pct * 100}%`, height: '100%', borderRadius: 4, backgroundColor: color ?? t.accent }} />
    </View>
  );
}

// "3 min read" at about 200 words a minute, never less than one.
export const readingTime = (text = '') => `${Math.max(1, Math.round(text.trim().split(/\s+/).length / 200))} min read`;

export const radius = { card: 20, chip: 14, pill: 999 };
export const MIN_TOUCH = 48; // touch targets: at least 48 px (owner v5, part 2.9; docs/DESIGN-RULES.md)
// Gurmukhi needs room above and below for its vowel signs: a line height of at least 1.9 times the font size
// (owner v5, part 2.9; docs/DESIGN-RULES.md).
export const GURMUKHI_LINE_RATIO = 1.9;
export const GURMUKHI_LINE = (size: number) => Math.ceil(size * GURMUKHI_LINE_RATIO);

// ---------- switches (audit M10) ----------
// The look of a switch, drawn with plain views so it is never a second, unnamed control inside a row.
export function SwitchKnob({ value, disabled, on, off, thumb }: { value: boolean; disabled?: boolean; on?: string; off?: string; thumb?: string }) {
  const t = useTheme();
  return (
    <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden
      style={{ width: 52, height: 32, borderRadius: 16, padding: 3, justifyContent: 'center', backgroundColor: value ? (on ?? t.accent) : (off ?? t.line), opacity: disabled ? 0.45 : 1 }}>
      <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: thumb ?? (value ? t.onAccent : t.card), alignSelf: value ? 'flex-end' : 'flex-start', borderWidth: value ? 0 : 1, borderColor: t.sub }} />
    </View>
  );
}

// A whole row that is one switch: tapping the words works too, the target is at least 56 px high, and a screen
// reader hears one named switch with its state.
export function SwitchRow({ label, detail, value, onChange, disabled, labelStyle, detailColor, knob, style }: {
  label: string; detail?: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean;
  labelStyle?: StyleProp<TextStyle>; detailColor?: string; knob?: { on?: string; off?: string; thumb?: string }; style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  return (
    <Pressable onPress={() => onChange(!value)} disabled={disabled} accessibilityRole="switch" accessibilityLabel={label} accessibilityHint={detail}
      accessibilityState={{ checked: value, disabled: !!disabled }} aria-checked={value} // the web reads aria-checked, not accessibilityState
      style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 6 }, pressed && styles.pressed, style]}>
      <View style={{ flex: 1 }}>
        <Text style={[type.body, { color: t.ink, fontSize: 16 }, labelStyle]}>{label}</Text>
        {detail ? <Text style={[type.small, { color: detailColor ?? t.sub }]}>{detail}</Text> : null}
      </View>
      <SwitchKnob value={value} disabled={disabled} {...knob} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, borderWidth: 1, padding: 16, marginBottom: 12 },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.4 },
  h: { marginBottom: 12, marginTop: 4 },
  section: { flexDirection: 'row', alignItems: 'center', marginTop: 12, marginBottom: 10, minHeight: MIN_TOUCH },
  sectionAction: { flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: MIN_TOUCH, paddingLeft: 12 },
  tile: { width: '31%', minHeight: 112, borderRadius: radius.card, borderWidth: 1, alignItems: 'center', justifyContent: 'center', padding: 10 },
  btn: { minHeight: 48, paddingHorizontal: 22, borderRadius: radius.pill, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  pill: { minHeight: MIN_TOUCH, minWidth: MIN_TOUCH, paddingHorizontal: 16, borderRadius: radius.pill, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 16, paddingVertical: 10 },
});
