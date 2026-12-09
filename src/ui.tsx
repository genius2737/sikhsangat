import React, { createContext, useCallback, useContext } from 'react';
import { Pressable, ScrollView, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { Icon, IconName } from './art/Icon';
import { Href, router, useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDark } from './store';
import { useContent } from './content';
import { useMiniPlayerSpace } from './listen/placement';
import { A11Y_FLAG, REDUCED_MOTION_FLAG, decorative, gurmukhiLang, iconTextColor, motionOff, pillLabel } from './a11y';
import { useReducedMotion } from './simran/hooks';
import { pressedState } from '@/a11y';

// ---------- Tokens ----------
// Every value lives in ./theme (DESIGN.md); re-exported here so screens keep importing from '@/ui'.
import { accentPalette, dark, fonts, GURMUKHI_LINE, light, MIN_TOUCH, Palette, radius, type, TypeVariant } from './theme';
export * from './theme';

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
// Pass to useFonts() in app/_layout.tsx. The files and their licences are in assets/fonts.
export const appFonts = {
  TiroGurmukhi_400Regular: require('../assets/fonts/TiroGurmukhi_400Regular.ttf'),
  TiroGurmukhi_400Regular_Italic: require('../assets/fonts/TiroGurmukhi_400Regular_Italic.ttf'),
  TiroDevanagariHindi_400Regular: require('../assets/fonts/TiroDevanagariHindi_400Regular.ttf'),
  MuktaMahee_400Regular: require('../assets/fonts/MuktaMahee_400Regular.ttf'),
  MuktaMahee_500Medium: require('../assets/fonts/MuktaMahee_500Medium.ttf'),
  MuktaMahee_600SemiBold: require('../assets/fonts/MuktaMahee_600SemiBold.ttf'),
  MuktaMahee_700Bold: require('../assets/fonts/MuktaMahee_700Bold.ttf'),
  Mukta_400Regular: require('../assets/fonts/Mukta_400Regular.ttf'),
};

const GURMUKHI = /[\u0A00-\u0A7F]/;
const DEVANAGARI = /[\u0904-\u0939\u093E-\u094D]/; // letters and signs; the danda alone is used in Gurbani
export const hasGurmukhi = (s: unknown) => typeof s === 'string' && GURMUKHI.test(s);

// Typography helper: a variant's style, switching to the face drawn for the script of the text.
export function typo(variant: TypeVariant, text?: unknown): TextStyle {
  const base = type[variant];
  const heading = variant === 'display' || variant === 'title' || variant === 'heading';
  if (hasGurmukhi(text)) {
    const family = variant === 'bodyStrong' ? fonts.gurmukhiBold : fonts.gurmukhi;
    return { ...base, fontFamily: family, lineHeight: GURMUKHI_LINE(base.fontSize) };
  }
  if (typeof text === 'string' && DEVANAGARI.test(text)) {
    return { ...base, fontFamily: heading ? fonts.devanagariSerif : fonts.devanagari, lineHeight: Math.round(base.fontSize * 1.7) };
  }
  return base;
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
    <Text {...(gurmukhiLang(a11y) as object)} style={[{ fontFamily: bold ? fonts.gurmukhiBold : fonts.gurmukhi, fontSize: size, lineHeight: GURMUKHI_LINE(size), color: muted ? c.sub : c.ink }, style]}>
      {children}
    </Text>
  );
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const t = useTheme();
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[typo('heading', title), { color: t.ink, flex: 1 }]}>{title}</Text>
      {action && onAction ? (
        <Pressable onPress={onAction} accessibilityRole="button" hitSlop={8} style={styles.sectionAction}>
          <Text style={[type.label, { color: t.ink }]}>{action}</Text>
          <Icon name="chevron-forward" size={16} color={t.icon} />
        </Pressable>
      ) : null}
    </View>
  );
}

export type { IconName };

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

// An icon in a round gold wash. Use sparingly: a row rarely needs one behind its icon.
export function IconChip({ icon, tone = 'sand', size = 44 }: { icon: IconName; tone?: 'sand' | 'mint' | 'navy' | 'accent'; size?: number }) {
  const t = useTheme();
  const a11y = useA11yPass();
  const bg = tone === 'mint' ? t.mint : tone === 'navy' ? t.navy : tone === 'accent' ? t.accent : t.sand;
  const fg = tone === 'navy' ? t.accent : tone === 'accent' ? t.onAccent : t.icon;
  return (
    <View {...decorative(a11y)} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={Math.round(size * 0.55)} color={fg} />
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
      {icon ? <View {...decorative(a11y)}><Icon name={icon} size={18} color={look.fg} /></View> : null}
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
      style={({ pressed }) => [styles.pill, { backgroundColor: active ? t.primary : 'transparent', borderColor: active ? t.primary : t.line }, pressed && styles.pressed, disabled && styles.disabled]}
    >
      {icon ? <View {...decorative(a11y)}><Icon name={icon} size={16} color={active ? fg : t.icon} /></View> : null}
      {label ? <Text style={[type.label, { color: fg }]}>{label}</Text> : null}
    </Pressable>
  );
}

export function Row({ children, gap = 10, style }: { children: React.ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap }, style]}>{children}</View>;
}

// Grouped list: rows on the page between hairlines, not a box.
export function ListGroup({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  const items = React.Children.toArray(children).filter(Boolean);
  return (
    <View style={[styles.group, { borderColor: t.line }]}>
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
      {icon ? <View style={styles.itemIcon}><Icon name={icon} size={22} color={t.icon} /></View> : null}
      <View style={{ flex: 1 }}>
        <Text style={[typo('label', label), { color: t.ink, fontSize: 16 }]}>{label}</Text>
        {detail ? <Text style={[typo('small', detail), { color: t.sub }]}>{detail}</Text> : null}
      </View>
      {right ?? (press ? <Icon name="chevron-forward" size={18} color={t.sub} /> : null)}
    </>
  );
  if (!press) return <View style={styles.item}>{body}</View>;
  return (
    <Pressable onPress={press} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.item, pressed && { backgroundColor: t.sand }]}>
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
  card: { borderRadius: radius.card, borderWidth: 1, padding: 18, marginBottom: 12 },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.4 },
  h: { marginBottom: 12, marginTop: 4 },
  section: { flexDirection: 'row', alignItems: 'center', marginTop: 24, marginBottom: 6, minHeight: MIN_TOUCH },
  sectionAction: { flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: MIN_TOUCH, paddingLeft: 12 },
  tile: { width: '31%', minHeight: 112, borderRadius: radius.card, borderWidth: 1, alignItems: 'center', justifyContent: 'center', padding: 10 },
  btn: { minHeight: 48, paddingHorizontal: 22, borderRadius: radius.pill, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  pill: { minHeight: MIN_TOUCH, minWidth: MIN_TOUCH, paddingHorizontal: 16, borderRadius: radius.pill, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  group: { borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, marginBottom: 16 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 60, paddingHorizontal: 6, paddingVertical: 12 },
  itemIcon: { width: 28, alignItems: 'center' },
});
