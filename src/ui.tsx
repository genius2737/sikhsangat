import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, Platform, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextStyle, useWindowDimensions, View, ViewProps, ViewStyle } from 'react-native';
import { Icon, IconName } from './art/Icon';
import { Href, router, useFocusEffect, usePathname } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDark } from './store';
import { ScrollTop } from './scrollTop';
import { useContent } from './content';
import { useDisplay } from './display/context';
import { flatColumns, tileColumns } from './display/logic';
import { useMiniPlayerSpace } from './listen/placement';
import { A11Y_FLAG, REDUCED_MOTION_FLAG, decorative, gurmukhiLang, iconTextColor, motionOff, pillLabel } from './a11y';
import { useReducedMotion } from './simran/hooks';
import { pressedState } from '@/a11y';
import { shortLabel } from './scrollRowLogic';

// ---------- Tokens ----------
// Every value lives in ./theme (DESIGN.md); re-exported here so screens keep importing from '@/ui'.
import { accentPalette, column, gridColumn, dark, edge, polishDark, polishLight, fonts, GURMUKHI_LINE, light, MIN_TOUCH, Palette, radius, raised, TEXT_MAX, tileArch, type, TypeVariant } from './theme';
import { joinClosingMarks, keepMark } from './reader/closing';
import { activeEntry, listColumns } from './layout';
export * from './theme';

const themes = new Map<string, Palette>();
export function useTheme(): Palette {
  const isDark = useDark();
  useDisplay(); // every themed screen redraws when a Display choice (such as reading width) changes
  const { accent, feat_design_polish } = useContent().content.config;
  const polish = feat_design_polish === 'on';
  const key = `${isDark}:${accent}:${polish}`;
  let p = themes.get(key);
  if (!p) { p = accentPalette(isDark ? (polish ? polishDark : dark) : (polish ? polishLight : light), isDark, accent); themes.set(key, p); }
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
// Neither Gurmukhi nor Devanagari: a Latin-only face (the italic serif of a greeting) may be laid over typo() for it.
export const latinText = (s: unknown) => !hasGurmukhi(s) && !(typeof s === 'string' && DEVANAGARI.test(s));

// Typography helper: a variant's style, switching to the face drawn for the script of the text.
// size (optional) sets the font size, for text scaled by the reader's text size; the line height follows it: at least 1.9
// for Gurmukhi, 1.7 for Devanagari, and latinLine (or the variant's own ratio) for English.
export function typo(variant: TypeVariant, text?: unknown, size?: number, latinLine?: number): TextStyle {
  if (Array.isArray(text)) text = text.filter((x) => typeof x === 'string').join(''); // a line given in pieces ({words}{'.'})
  const base = type[variant];
  const heading = variant === 'display' || variant === 'title' || variant === 'heading';
  const fontSize = size ?? base.fontSize;
  if (hasGurmukhi(text)) {
    const face = variant === 'bodyStrong' ? fonts.gurmukhiBold : fonts.gurmukhi;
    // A line with Hindi letters too (a name in both): the Gurmukhi face has none, so the browser is told where they are. A phone finds them itself.
    const family = Platform.OS === 'web' && typeof text === 'string' && DEVANAGARI.test(text) ? `${face}, ${fonts.devanagari}` : face;
    return { ...base, fontFamily: family, fontSize, lineHeight: GURMUKHI_LINE(fontSize) };
  }
  if (typeof text === 'string' && DEVANAGARI.test(text)) {
    return { ...base, fontFamily: heading ? fonts.devanagariSerif : fonts.devanagari, fontSize, lineHeight: Math.round(fontSize * 1.7) };
  }
  if (size == null) return base;
  const ratio = base.lineHeight && base.fontSize ? base.lineHeight / base.fontSize : 1.4;
  return { ...base, fontSize, lineHeight: latinLine ?? Math.round(fontSize * ratio) };
}

// Text on a navy surface reads in cream; Card tone="navy" sets this for its children.
const OnNavy = createContext(false);
// A dialog opened from the navy card stands on paper again: without this its plain buttons keep the pale words of the card.
export const OnPaper = ({ children }: { children: React.ReactNode }) => <OnNavy.Provider value={false}>{children}</OnNavy.Provider>;
function useInk() {
  const t = useTheme();
  const navy = useContext(OnNavy);
  return navy ? { ink: t.onNavy, sub: t.onNavySub } : { ink: t.ink, sub: t.sub };
}

// ---------- Layout ----------
// A screen reads in the `column` (640 px) so lines and cards do not stretch across a wide window; `wide` opts out for
// the few that draw something wider (the harmonium keys, the family tree). `grid` is a screen of tiles (Nitnem's tile
// grid): with the side menu on a wide screen it takes the wider `gridColumn`, so its tiles stand three across.
// onLayout: the screen's visible frame (for a screen that sizes its first view to fit, like Simran's counter).
export function Screen({ children, padded = true, top, bg, style, wide, grid, onLayout }: { children: React.ReactNode; padded?: boolean; top?: boolean; bg?: string; style?: StyleProp<ViewStyle>; wide?: boolean; grid?: boolean; onLayout?: (e: LayoutChangeEvent) => void }) {
  const t = useTheme();
  useDisplay(); // draws again when the window crosses the side-menu width, so the column follows
  const insets = useSafeAreaInsets();
  const extra = useMiniPlayerSpace();
  const scroll = useRef<ScrollView>(null);
  const toTop = useCallback(() => scroll.current?.scrollTo({ y: 0, animated: false }), []);
  return (
    <ScrollView
      ref={scroll}
      onLayout={onLayout}
      keyboardShouldPersistTaps="handled" // a button works at the first tap while the phone's keyboard is open
      style={{ flex: 1, backgroundColor: bg ?? t.bg }}
      contentContainerStyle={[wide ? undefined : grid ? gridColumn : column, padded ? { padding: 20, paddingTop: 8, paddingBottom: 48 + extra } : undefined, top ? { paddingTop: insets.top + 12 } : undefined, style]}
    >
      <ScrollTop.Provider value={toTop}>{children}</ScrollTop.Provider>
    </ScrollView>
  );
}

export type Tone = 'default' | 'navy' | 'mint' | 'sand';

export function Card({ children, style, onPress, tone = 'default', accessibilityLabel }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; tone?: Tone; accessibilityLabel?: string }) {
  const t = useTheme();
  // A raised paper card: thin line all round and a thicker bottom edge. Depth comes from the edge and the surface step,
  // never a shadow (docs/DESIGN-RULES.md). The navy block is its own step, so it takes no extra edge.
  const surface: ViewStyle =
    tone === 'navy' ? { backgroundColor: t.navy, borderColor: t.navy, borderRadius: radius.card }
    : tone === 'mint' ? raised(t, t.mint)
    : tone === 'sand' ? raised(t, t.sand)
    : raised(t);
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
  const own = StyleSheet.flatten(style) as TextStyle | undefined;
  return <Text style={[typo('body', children), { color: muted ? c.sub : c.ink }, own?.textAlign === 'center' ? null : { maxWidth: TEXT_MAX }, style]}>{children}</Text>;
}

// Any Gurmukhi text: Noto Sans Gurmukhi with room for matras above and below.
export function GText({ children, size = 20, bold, muted, style }: { children: React.ReactNode; size?: number; bold?: boolean; muted?: boolean; style?: StyleProp<TextStyle> }) {
  const c = useInk();
  const a11y = useA11yPass();
  return (
    <Text {...(gurmukhiLang(a11y) as object)} style={[{ fontFamily: bold ? fonts.gurmukhiBold : fonts.gurmukhi, fontSize: size, lineHeight: GURMUKHI_LINE(size), color: muted ? c.sub : c.ink }, style]}>
      {typeof children === 'string' ? keepMark(joinClosingMarks(children)) : children}
    </Text>
  );
}

// `mark` is one small drawing by a heading, for a group whose tiles carry no icon of their own.
export function SectionTitle({ title, action, onAction, mark }: { title: string; action?: string; onAction?: () => void; mark?: IconName }) {
  const t = useTheme();
  const a11y = useA11yPass();
  return (
    <View style={[styles.section, action && onAction ? { minHeight: MIN_TOUCH } : null]}>
      {mark ? <View {...decorative(a11y)} style={{ marginRight: 8 }}><Icon name={mark} size={20} color={t.icon} /></View> : null}
      <Text accessibilityRole="header" style={[typo('heading', title), { color: t.ink, flex: 1 }]}>{title}</Text>
      {action && onAction ? (
        <Pressable onPress={onAction} accessibilityRole="button" hitSlop={8} style={styles.sectionAction}>
          <Text style={[typo('label', action), { color: t.ink }]}>{action}</Text>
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

// Design polish switch (feat_design_polish, off by default): the hero on Home, plain skeleton loading, a paper reading page.
export function usePolish() {
  return useContent().content.config['feat_design_polish'] === 'on';
}

// A quiet placeholder block for a loading state. No shimmer when the device asks for less motion.
// `label`: what a screen reader says, in the app language (the caller has the words).
export function Skeleton({ lines = 4, style, label = 'Loading' }: { lines?: number; style?: StyleProp<ViewStyle>; label?: string }) {
  const t = useTheme();
  return (
    <View accessible accessibilityLabel={label} accessibilityLiveRegion="polite" style={[{ gap: 14, paddingVertical: 12 }, style]}>
      {Array.from({ length: lines }, (_, i) => (
        <View key={i} style={{ height: i % 2 ? 14 : 22, width: i % 3 === 2 ? "62%" : "100%", borderRadius: radius.field, backgroundColor: t.track, opacity: 0.8 }} />
      ))}
    </View>
  );
}

// Reduced motion (feat_reduced_motion, off by default): true when the switch is on and the device asks for less motion.
export function useMotionOff() {
  const { on } = useContent();
  const system = useReducedMotion();
  const chosen = useDisplay().reduceMotion; // Settings > Display
  return chosen || motionOff(on(REDUCED_MOTION_FLAG), system);
}

// Darker marigold for small text that used t.icon (feat_a11y_pass); the plain icon colour when the switch is off.
export function useIconText() {
  const t = useTheme();
  return iconTextColor(useA11yPass(), t.icon);
}

// An icon in a round gold wash: the seat of an entry tile. Icon seats stay round.
export function IconChip({ icon, tone = 'sand', size = 44 }: { icon: IconName; tone?: 'sand' | 'mint' | 'navy' | 'accent'; size?: number }) {
  const t = useTheme();
  const a11y = useA11yPass();
  const bg = tone === 'mint' ? t.mint : tone === 'navy' ? t.navy : tone === 'accent' ? t.accent : t.sand;
  const fg = tone === 'navy' ? t.accent : tone === 'accent' ? t.onAccent : t.icon;
  return (
    <View {...decorative(a11y)} style={{ width: size, height: size, borderRadius: radius.round, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={Math.round(size * 0.55)} color={fg} />
    </View>
  );
}

// ---------- Entry tiles (job 70) ----------
// Every entry to a place in the app is one ArchTile in an ArchGrid. On a phone it is a flat button, the icon beside the name,
// two in a row (flatColumns). On a tablet or a computer: a gurdwara-arch top, a soft base, a round icon seat in the gold wash
// and the label under it. A flat button shows its detail only when it is a word or two ("31 shabads"); a screen reader always hears it.
const TILE_GAP = 8;
const scaled = (s: TextStyle, k: number): TextStyle => (k === 1 ? s : { ...s, fontSize: (s.fontSize ?? 16) * k, lineHeight: (s.lineHeight ?? 24) * k });
const SHORT_DETAIL = 14;
const ArchContext = createContext({ cols: 2, arch: radius.tile, narrow: false, flat: false });

// `scale`: how much more room the names need: a learner's text size (Learn), or a figure at the end of each row (SikhNet Play).
export function ArchGrid({ children, scale = 1 }: { children: React.ReactNode; scale?: number }) {
  const win = useWindowDimensions().width;
  const [measured, setMeasured] = useState(0);
  const avail = measured || Math.min(win - 40, column.maxWidth);
  const text = useDisplay().appText;
  const tiles = React.Children.toArray(children).filter(Boolean);
  if (!tiles.length) return null;
  const cols = flatColumns(avail, text * scale) || tileColumns(avail, text), flat = !!flatColumns(avail, text * scale);
  const arch = tileArch(avail / cols - TILE_GAP);
  return (
    <ArchContext.Provider value={{ cols, arch, narrow: avail / cols < 150, flat }}>
      <View onLayout={(e) => setMeasured(e.nativeEvent.layout.width)} style={{ flexDirection: 'row', flexWrap: 'wrap', margin: -TILE_GAP / 2, marginBottom: TILE_GAP / 2 }}>{tiles}</View>
    </ArchContext.Provider>
  );
}

// `gurmukhi` puts a Gurmukhi title (a bani's name) under the seat, with `label` as the plain-language line below it.
// `scale` follows a learner's text size (Learn).
export function ArchTile({ icon, label, gurmukhi, detail, short, mark, href, onPress, footer, accessibilityLabel, scale = 1 }: {
  icon?: IconName; label: string; gurmukhi?: string; detail?: string; short?: string; mark?: string; href?: Href; onPress?: () => void; footer?: React.ReactNode; accessibilityLabel?: string; scale?: number;
}) {
  const t = useTheme();
  const { cols, arch, narrow, flat } = useContext(ArchContext);
  // `short`: the detail in a word or two, for a narrow tile whose detail is too long for it.
  const more = detail && (!narrow || !label || detail.length <= SHORT_DETAIL) ? detail : short ?? '';
  const go = onPress ?? (href ? () => router.push(href) : undefined);
  if (flat) {
    // `mark`: the detail as one figure (31 for "31 shabads"), which stands at the end of the row and needs no line of its own.
    const under = mark ? '' : detail && detail.length <= SHORT_DETAIL ? detail : short ?? '';
    return (
      <View style={{ width: `${100 / cols}%`, padding: TILE_GAP / 2 }}>
        <Pressable onPress={go} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? (detail ? `${label}, ${detail}` : label)}
          style={({ pressed }) => ({ flexGrow: 1, minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.tileBase, borderWidth: 1, borderColor: t.line, borderBottomColor: t.edge, backgroundColor: pressed ? t.sand : t.card })}>
          {icon ? <Icon name={icon} size={22} color={t.icon} /> : null}
          <View style={{ flex: 1 }}>
            {gurmukhi && !icon ? <GText size={18 * scale}>{gurmukhi}</GText> : null}
            {label ? <Text style={[scaled(typo(gurmukhi && !icon ? 'small' : 'label', label), 0.92 * scale), { color: gurmukhi && !icon ? t.sub : t.ink }]}>{label}</Text> : null}
            {gurmukhi && icon ? <Text style={[scaled(typo('small', gurmukhi), 0.92 * scale), { color: t.sub }]}>{gurmukhi}</Text> : null}
            {under ? <Text style={[scaled(typo('small', under), 0.92 * scale), { color: t.sub }]}>{under}</Text> : null}
            {footer ? <View style={{ marginTop: 4 }}>{footer}</View> : null}
          </View>
          {mark ? <Text style={[typo('small', mark), { color: t.sub }]}>{mark}</Text> : null}
        </Pressable>
      </View>
    );
  }
  return (
    <View style={{ width: `${100 / cols}%`, padding: TILE_GAP / 2 }}>
      <Pressable
        onPress={go}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? (detail ? `${label}, ${detail}` : label)}
        style={({ pressed }) => [styles.tile, {
          borderTopLeftRadius: arch, borderTopRightRadius: arch, borderBottomLeftRadius: radius.tileBase, borderBottomRightRadius: radius.tileBase,
          borderColor: t.line, borderBottomColor: t.edge, backgroundColor: pressed ? t.sand : t.card,
        }, narrow && styles.tileNarrow, !icon && styles.tileWords]}
      >
        {icon ? <IconChip icon={icon} size={narrow ? 42 : 52} /> : null}
        {gurmukhi ? <GText size={22 * scale} style={{ marginTop: icon ? 8 : 0, textAlign: 'center' }}>{gurmukhi}</GText> : null}
        <Text style={[scaled(gurmukhi ? typo('small', label) : typo('label', label), scale), { color: gurmukhi ? t.sub : t.ink, marginTop: gurmukhi || !icon ? 0 : narrow ? 6 : 10, textAlign: 'center' }]}>{label}</Text>
        {more ? <Text style={[scaled(typo('small', more), scale), { color: t.sub, marginTop: 2, textAlign: 'center' }]}>{more}</Text> : null}
        {footer ? <View style={{ alignSelf: 'stretch', alignItems: 'center', marginTop: 8 }}>{footer}</View> : null}
      </Pressable>
    </View>
  );
}

// One place in the side menu: its icon and name in a row 48 px high, lit while its screen (or one under it) is showing.
// `navigate`, not `push`: choosing the screen already open does not stack a second copy of it.
export function MenuRow({ icon, label, detail, href, onPress, accessibilityLabel }: { icon?: IconName; label: string; detail?: string; href?: Href; onPress?: () => void; accessibilityLabel?: string }) {
  const t = useTheme();
  const path = usePathname();
  const to = typeof href === 'string' ? href : href && typeof href === 'object' && 'pathname' in href ? String(href.pathname) : null;
  const on = to ? activeEntry(path, [to]) !== null : false;
  const go = onPress ?? (href ? () => router.navigate(href) : undefined);
  return (
    <Pressable
      onPress={go}
      accessibilityRole="link"
      accessibilityLabel={accessibilityLabel ?? (detail ? `${label}, ${detail}` : label)}
      accessibilityState={{ selected: on }}
      aria-current={on ? 'page' : undefined}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TOUCH, paddingVertical: 8, paddingHorizontal: 12, borderRadius: radius.chip, backgroundColor: on || pressed ? t.sand : 'transparent' })}
    >
      {icon ? <Icon name={icon} size={20} color={on ? t.ink : t.icon} /> : null}
      <Text style={[typo('label', label), { flex: 1, color: t.ink }]}>{label}</Text>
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
  // Disabled: no fill and the quiet text colour (4.5:1), rather than fading the words.
  if (disabled) Object.assign(look, { bg: 'transparent', fg: navy ? t.onNavySub : t.sub, border: navy ? t.onNavySub : t.line });
  // An arrow that points back stands before its words, as the way it points; every other picture comes after them.
  const before = icon === 'arrow-back' || icon === 'chevron-back';
  const mark = icon ? <View {...decorative(a11y)}><Icon name={icon} size={18} color={look.fg} /></View> : null;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [styles.btn, { backgroundColor: look.bg, borderColor: look.border }, style, pressed && styles.pressed]}
    >
      {before ? mark : null}
      <Text style={[typo('bodyStrong', title), styles.words, { color: look.fg }]}>{title}</Text>
      {before ? null : mark}
    </Pressable>
  );
}

// What a sideways row (src/ScrollRow.tsx) tells the chips in it.
export const RowContext = createContext<{ compact?: boolean; navy?: boolean; reveal?: (x: number, w: number) => void }>({});

// onLayout for a chip or tab: the chosen one asks its row to keep it in view.
export function useReveal(active: boolean | undefined) {
  const { reveal } = useContext(RowContext);
  const at = useRef<{ x: number; w: number } | null>(null);
  useEffect(() => { if (active && at.current) reveal?.(at.current.x, at.current.w); }, [active, reveal]);
  return (e: LayoutChangeEvent) => {
    at.current = { x: e.nativeEvent.layout.x, w: e.nativeEvent.layout.width };
    if (active) reveal?.(at.current.x, at.current.w);
  };
}

// `tail` is kept whole after a shortened label (what tells two like chips apart). In a compact row the chip is drawn
// smaller and a long label is cut to one short line; the whole label is its accessible name, its tooltip on the web and
// what a long press shows.
export function Pill({ label, active, onPress, icon, accessibilityLabel, disabled, tail = '' }: { label: string; active?: boolean; onPress: () => void; icon?: IconName; accessibilityLabel?: string; disabled?: boolean; tail?: string }) {
  const t = useTheme();
  const { compact, navy } = useContext(RowContext);
  const off = disabled && !active; // the quiet text colour (4.5:1) and a dashed edge, not faded words
  const fg = navy ? (active ? t.onAccent : off ? t.onNavySub : t.onNavy) : active ? t.onPrimary : off ? t.sub : t.ink;
  const fill = navy ? t.accent : t.primary;
  const look = { backgroundColor: active ? fill : 'transparent', borderColor: active ? fill : navy ? t.onNavySub : t.line, ...(off ? { borderStyle: 'dashed' as const } : null) };
  const a11y = useA11yPass();
  const onLayout = useReveal(active);
  const [held, setHeld] = useState(false);
  const whole = label + tail;
  const short = compact ? shortLabel(label) : label;
  const cut = short !== label;
  const tip = useCallback((node: any) => { if (Platform.OS === 'web' && node) node.title = cut ? whole : ''; }, [cut, whole]);
  const body = (
    <>
      {icon ? <View {...decorative(a11y)}><Icon name={icon} size={16} color={active ? fg : navy ? t.onNavy : disabled ? t.sub : t.icon} /></View> : null}
      {label ? <Text numberOfLines={compact ? 1 : undefined} style={[typo(compact ? 'small' : 'label', label), styles.words, { color: fg }]}>{(held ? label : short) + tail}</Text> : null}
    </>
  );
  return (
    <Pressable
      ref={tip}
      onLayout={onLayout}
      onPress={onPress}
      onLongPress={cut ? () => setHeld(true) : undefined}
      onPressOut={cut ? () => setHeld(false) : undefined}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active, disabled: !!disabled }} {...pressedState(active)}
      accessibilityLabel={pillLabel(a11y, label, accessibilityLabel ?? (cut ? whole : undefined), icon)}
      style={({ pressed }) => [compact ? styles.pillTarget : [styles.pill, look], pressed && styles.pressed]}
    >
      {compact ? <View style={[styles.chip, look]}>{body}</View> : body}
    </Pressable>
  );
}

export function Row({ children, gap = 10, style }: { children: React.ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap }, style]}>{children}</View>;
}

// A row that draws a ListItem inside something else: ListBlock, or a component marked `padsItself`. Without the mark ListGroup
// adds its 14 px to the ListItem's own 14, and the row stands 14 px in from the rows around it.
const padsItself = (c: React.ReactNode) => React.isValidElement(c) && (c.type === ListItem || !!(c.type as { padsItself?: boolean }).padsItself);
export function ListBlock(props: ViewProps) { return <View {...props} />; }
ListBlock.padsItself = true;

// Grouped list: one raised paper card, its rows kept apart by thin dividers (not a box each).
// In the wide `gridColumn` of a computer window the rows stand two or three across (src/layout.ts listColumns), read
// left to right, with the same dividers between them; in a reading column and on a phone it is the one column it was.
// The card cuts off what is drawn outside it, so the keyboard ring of a row is drawn inside the row (src/a11y.ts).
const ROWS = { dataSet: { rows: '1' } } as object;
// `top`: rows of several lines (a headline, a Guru's card) start at the top of their cell, so a line of them reads straight across.
export function ListGroup({ children, top }: { children: React.ReactNode; top?: boolean }) {
  const t = useTheme();
  const items = React.Children.toArray(children).filter(Boolean);
  const { cols, onLayout } = useListColumns(items.length);
  const line = { borderColor: t.line };
  return (
    <View {...ROWS} onLayout={onLayout} style={[styles.group, raised(t), cols > 1 && styles.across]}>
      {items.map((c, i) => (
        // A ListItem pads itself; any other row (a switch row, say) gets the same inset from the card edge.
        <View key={i} style={[line, i >= cols && { borderTopWidth: StyleSheet.hairlineWidth }, cols > 1 && { width: `${100 / cols}%`, justifyContent: top ? 'flex-start' : 'center' }, i % cols > 0 && { borderLeftWidth: StyleSheet.hairlineWidth }, padsItself(c) ? undefined : { paddingHorizontal: 14 }]}>{c}</View>
      ))}
      {items.length % cols ? <View style={[line, { flexGrow: 1, borderTopWidth: StyleSheet.hairlineWidth, borderLeftWidth: StyleSheet.hairlineWidth }]} /> : null}
    </View>
  );
}

export function useListColumns(count: number) {
  const { appText } = useDisplay();
  const [width, setWidth] = useState(0);
  const cols = Math.max(1, Math.min(count, listColumns(width, appText)));
  return { cols, onLayout: (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width) };
}

// Rows or cards that are not in one ListGroup (each its own card, or a row with its own line): one under the other on a
// phone, two or three across in the wide `gridColumn`, the cards of a line equally tall.
export function Cols({ children, gap = 12, rowGap }: { children: React.ReactNode; gap?: number; rowGap?: number }) {
  const items = React.Children.toArray(children).filter(Boolean);
  const { cols, onLayout } = useListColumns(items.length);
  return (
    <View onLayout={onLayout} style={[{ rowGap }, cols > 1 && [styles.across, { marginHorizontal: -gap / 2 }]]}>
      {items.map((c, i) => cols === 1 ? <React.Fragment key={i}>{c}</React.Fragment> : (
        <View key={i} style={{ width: `${100 / cols}%`, paddingHorizontal: gap / 2 }}>
          {React.isValidElement<{ style?: StyleProp<ViewStyle> }>(c) && c.type === Card ? React.cloneElement(c, { style: [c.props.style, { flexGrow: 1 }] }) : c}
        </View>
      ))}
    </View>
  );
}

export function ListItem({ icon, label, detail, href, onPress, right, a11y }: { icon?: IconName; label: string; detail?: string; href?: Href; onPress?: () => void; right?: React.ReactNode; a11y?: string }) {
  const t = useTheme();
  const press = onPress ?? (href ? () => router.push(href) : undefined);
  const body = (
    <>
      {icon ? <View style={styles.itemIcon}><Icon name={icon} size={22} color={t.icon} /></View> : null}
      <View style={{ flex: 1 }}>
        <Text style={[typo('label', label, 16), { color: t.ink }]}>{label}</Text>
        {detail ? <Text style={[typo('small', detail), { color: t.sub }]}>{detail}</Text> : null}
      </View>
      {right ?? (press ? <Icon name="chevron-forward" size={18} color={t.sub} /> : null)}
    </>
  );
  if (!press) return <View style={styles.item}>{body}</View>;
  return (
    <Pressable onPress={press} accessibilityRole="button" accessibilityLabel={a11y ?? label} style={({ pressed }) => [styles.item, pressed && { backgroundColor: t.sand }]}>
      {body}
    </Pressable>
  );
}

export function ProgressBar({ value, color, track }: { value: number; color?: string; track?: string }) {
  const t = useTheme();
  const pct = Math.max(0, Math.min(1, value || 0));
  return (
    <View style={{ height: 8, borderRadius: radius.round, backgroundColor: track ?? t.track, overflow: 'hidden' }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }}>
      <View style={{ width: `${pct * 100}%`, height: '100%', borderRadius: radius.round, backgroundColor: color ?? t.accent }} />
    </View>
  );
}

// "3 min read" at about 200 words a minute, never less than one.
export const readingMinutes = (text = '') => Math.max(1, Math.round(text.trim().split(/\s+/).length / 200));
// `tr` is ct of useChrome(), so the words follow the app language.
export const readingTime = (text = '', tr: (en: string, v?: Record<string, string | number>) => string = (en, v) => en.replace('{n}', String(v?.n))) => tr('{n} min read', { n: readingMinutes(text) });

// ---------- switches (audit M10) ----------
// The look of a switch, drawn with plain views so it is never a second, unnamed control inside a row.
export function SwitchKnob({ value, disabled, on, off, thumb }: { value: boolean; disabled?: boolean; on?: string; off?: string; thumb?: string }) {
  const t = useTheme();
  return (
    <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden
      style={{ width: 52, height: 32, borderRadius: radius.round, padding: 3, justifyContent: 'center', backgroundColor: value ? (on ?? t.accent) : (off ?? t.line), opacity: disabled ? 0.45 : 1 }}>
      <View style={{ width: 26, height: 26, borderRadius: radius.round, backgroundColor: thumb ?? (value ? t.onAccent : t.card), alignSelf: value ? 'flex-end' : 'flex-start', borderWidth: value ? 0 : 1, borderColor: t.sub }} />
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
        <Text style={[typo('body', label), { color: t.ink, fontSize: 16 }, labelStyle]}>{label}</Text>
        {detail ? <Text style={[typo('small', detail), { color: detailColor ?? t.sub }]}>{detail}</Text> : null}
      </View>
      <SwitchKnob value={value} disabled={disabled} {...knob} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { padding: 18, marginBottom: 12 },
  pressed: { opacity: 0.85 },
  h: { marginBottom: 12, marginTop: 4 },
  section: { flexDirection: 'row', alignItems: 'center', marginTop: 14, marginBottom: 6 },
  sectionAction: { flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: MIN_TOUCH, paddingLeft: 12 },
  tile: { flex: 1, minHeight: 132, borderWidth: edge.line, borderBottomWidth: edge.width, alignItems: 'center', justifyContent: 'flex-start', paddingTop: 22, paddingBottom: 14, paddingHorizontal: 12 },
  tileNarrow: { minHeight: 104, paddingTop: 14, paddingBottom: 8, paddingHorizontal: 5 },
  // A tile of words only: they sit in the middle, clear of the arch.
  tileWords: { minHeight: 112, justifyContent: 'center', paddingTop: 20 },
  // Words beside an icon in a button or a chip: they wrap inside it at large text and never run past its edge (critique M61).
  words: { flexShrink: 1, textAlign: 'center' },
  btn: { minHeight: 48, maxWidth: '100%', paddingHorizontal: 22, borderRadius: radius.control, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  pill: { minHeight: MIN_TOUCH, minWidth: MIN_TOUCH, maxWidth: '100%', paddingHorizontal: 16, borderRadius: radius.chip, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  pillTarget: { minHeight: MIN_TOUCH, minWidth: MIN_TOUCH, justifyContent: 'center' },
  chip: { minHeight: 36, paddingHorizontal: 11, borderRadius: radius.chip, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  group: { overflow: 'hidden', marginBottom: 16 },
  across: { flexDirection: 'row', flexWrap: 'wrap' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 60, paddingHorizontal: 14, paddingVertical: 12 },
  itemIcon: { width: 28, alignItems: 'center' },
});
