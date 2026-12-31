// The playing screens (a piece, free play, a lesson step, practice what I missed) share this. They open sideways:
// a small bar along the top (Back, the title, Settings), the settings and lesson panel under it (Settings hides it to
// give the keys all the room), and the key row across the whole width between the notches, each key at least
// 44 points wide. The layout maths is in landscape.ts; the orientation lock in orientation.ts (web: orientation.web.ts).
// Upright (a lesson step held upright, the web version before the phone is turned, or a failed lock): content that
// scrolls above and a keyboard docked along the bottom that never takes more than 40% of the height (uprightLayout).
// A lesson step (`follow`) never turns the phone or asks for it: it follows how the phone is held.
import React, { useCallback, useRef, useState } from 'react';
import { type LayoutChangeEvent, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, GURMUKHI_LINE, MIN_TOUCH, column, hasGurmukhi, radius, type, typo, useTheme } from '@/ui';
import { WIDE_MIN_WIDTH } from '@/layout';
import { Icon, type IconName } from '@/art/Icon';
import { OnboardListen } from '@/art';
import * as audio from './audio';
import { useFeel, useHarmonium, useInstrument } from './hooks';
import { Keyboard } from './Keyboard';
import { BAR_H, GUTTER, DOCK_H, dockFits, landscapeLayout, OCTAVE_ROW_H, STRIP_H, uprightLayout } from './landscape';
import { DrawnHarmonium } from './tutor/DrawnHarmonium';
import { tutorLine } from './coach';
import { useHarmSay } from './useSay';
import { useContent } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { SettingsButton } from '@/chrome/SettingsButton';
import { midiOf } from './logic';
import { keyWidth } from './guided';
import { useGuided } from './guidedStore';
import { useFollowPhone, useSideways } from './orientation';

// The height a screen really has, for the sideways layout: the window's height is too much while the line "How this works"
// (src/howto) stands above the page, and the harmonium would then be drawn over the last buttons of the panel.
export function useRoomHeight(windowHeight: number) {
  const [room, setRoom] = useState<number | null>(null);
  const onLayout = useCallback((e: LayoutChangeEvent) => setRoom(Math.floor(e.nativeEvent.layout.height)), []);
  return { room: room ? Math.min(room, windowHeight) : windowHeight, onLayout };
}

// Key presses to sound: remembers which pitch each key started, so a Sa change mid-note still stops the right one.
export function useKeySound() {
  const { state } = useHarmonium();
  const shift = useRef(state.settings.shift);
  shift.current = state.settings.shift;
  const level = useRef(state.settings.volume);
  const sounding = useRef(new Map<number, number>());
  const down = useCallback((k: number) => {
    const m = midiOf(k, shift.current);
    sounding.current.set(k, m);
    audio.noteOn(m, level.current);
  }, []);
  const up = useCallback((k: number) => {
    const m = sounding.current.get(k);
    if (m != null) audio.noteOff(m);
    sounding.current.delete(k);
  }, []);
  const setLevel = useCallback((v: number) => { level.current = v; }, []);
  return { down, up, setLevel, level };
}

export function PlayingScreen({ title: given, sideTitle, children, dock, page, lit, onDown, onUp, follow, fingers }: {
  title: string; children: React.ReactNode; lit?: number[]; onDown: (k: number, tap?: boolean) => void; onUp: (k: number) => void; // tap: a screen reader's press
  fingers?: Record<number, number>; // feat_harm_guided: finger numbers on lit keys (alankar drills)
  sideTitle?: string; // the longer name for the bar when sideways: there the page's own heading is often scrolled away
  dock?: React.ReactNode; // buttons that stay just above the keys while the words scroll (./StepBar.tsx)
  page?: string; // a new value puts the words back at their top (a step going from learn to try)
  follow?: boolean; // a lesson step: there is text to read, so follow the phone instead of turning it
}) {
  useInstrument();
  const ct = useChrome();
  // A lesson step passes "Step 3" in English; every other screen passes a title it has already put in the app language.
  const stepNo = /^Step (\d+)$/.exec(given);
  const title = stepNo ? ct('Step {n}', { n: stepNo[1] }) : given;
  const side = useSideways(!follow);
  useFollowPhone(!!follow);
  const t = useTheme();
  const { state } = useHarmonium();
  const { x, f } = useFeel();
  const guided = useGuided();
  const both = guided.on && guided.prefs.both, fit = guided.on && guided.prefs.fit;
  const { width, height } = useWindowDimensions();
  const { room, onLayout } = useRoomHeight(height);
  const insets = useSafeAreaInsets();
  const [panel, setPanel] = useState(true);
  // Tutor mode (feat_harmonium_tutor_landscape, off by default): a Tutor button on the sideways bar and one line above the keys.
  const { on } = useContent();
  const tutorAvailable = on('harmonium_tutor_landscape');
  // The drawn harmonium (feat_harm_drawn, off by default): wood, bellows and stops around the same keys, in the same room.
  const drawn = on('harm_drawn');
  const [tutor, setTutor] = useState(false);
  const [lastKey, setLastKey] = useState<number | null>(null);
  const pressed = (k: number, tap?: boolean) => { if (tutor) setLastKey(k); onDown(k, tap); };
  const wide = width > height;
  const focus = lit && lit.length ? lit[0] : null;
  const s = Math.min(x.textScale, 1.3);

  if (!wide) {
    const up = uprightLayout({ height, want: f.keyH, bottomInset: insets.bottom });
    const kw = keyWidth(f.whiteW, width - 16 - 2 * Math.max(insets.left, insets.right), fit); // Fit all keys: when all 22 can fit
    return (
      <View onLayout={onLayout} style={{ flex: 1, backgroundColor: t.bg }}>
        <Stack.Screen options={{ title, headerShown: true }} />
        <ScrollView key={page} style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingLeft: 16 + insets.left, paddingRight: 16 + insets.right }}>
          {children}
        </ScrollView>
        {dock ? <View style={{ paddingLeft: 16 + insets.left, paddingRight: 16 + insets.right, paddingVertical: 8, borderTopWidth: 1, borderColor: t.line }}>{dock}</View> : null}
        <View style={{ paddingHorizontal: 8 + Math.max(insets.left, insets.right), paddingTop: 8, paddingBottom: 8 + insets.bottom, borderTopWidth: 1, borderColor: t.line, backgroundColor: t.bg }}>
          {drawn ? (
            <DrawnHarmonium
              height={up.keyH + STRIP_H + (up.octaves ? OCTAVE_ROW_H : 0)} minWhite={f.whiteW} fit={fit} orientation="upright" labels={state.settings.labels} shift={state.settings.shift}
              lit={lit} focus={focus} both={both} fingers={fingers} highContrast={f.highContrast} textScale={x.textScale}
              onDown={onDown} onUp={onUp}
            />
          ) : (
            <Keyboard
              whiteW={kw.whiteW} keyH={up.keyH} compact={!up.octaves || kw.fits} strip={!kw.fits} labels={state.settings.labels} shift={state.settings.shift}
              lit={lit} focus={focus} both={both} fingers={fingers} highContrast={f.highContrast} textScale={x.textScale}
              onDown={onDown} onUp={onUp}
            />
          )}
        </View>
        {side.overlay ? <TurnOverlay onTurn={side.turn} onUpright={side.dismiss} textScale={s} /> : null}
      </View>
    );
  }

  // The tutor's line stands between the panel and the keys, so its height comes off the room for both.
  const L = landscapeLayout({ width, height: room - (tutorAvailable && tutor ? MIN_TOUCH : 0), insets, minWhite: f.whiteW, panel, fit });
  // Sideways, the buttons come out of the panel's own height when it has room for them; on a phone they lead the panel instead.
  const dockBelow = !!dock && dockFits(L.panelH);
  const barTitle = sideTitle ?? title;
  const barBtn = (icon: IconName, label: string, a11y: string, onPress: () => void, expanded?: boolean) => (
    <Pressable
      onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y}
      accessibilityState={expanded == null ? undefined : { expanded }} hitSlop={4}
      style={({ pressed }) => ({ minWidth: MIN_TOUCH, height: MIN_TOUCH, paddingHorizontal: label ? 12 : 0, borderRadius: radius.control, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: f.highContrast ? 2 : 1, borderColor: expanded ? t.ink : t.line, backgroundColor: expanded ? t.sand : t.card, opacity: pressed ? 0.8 : 1 })}
    >
      <Icon name={icon} size={20} color={t.ink} />
      {label ? <Text style={[typo('label', label, 14 * s), { color: t.ink }]}>{label}</Text> : null}
    </Pressable>
  );
  return (
    <View onLayout={onLayout} style={{ flex: 1, backgroundColor: t.bg }}>
      <Stack.Screen options={{ title, headerShown: false }} />
      <View style={{ height: BAR_H + insets.top, paddingTop: insets.top, paddingLeft: GUTTER + insets.left, paddingRight: GUTTER + insets.right, paddingBottom: BAR_H - MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        {barBtn('arrow-back', '', ct('Back'), goBack)}
        <Text accessibilityRole="header" numberOfLines={1} style={[typo('heading', barTitle), { flex: 1, color: t.ink, fontSize: 17 * s, lineHeight: hasGurmukhi(barTitle) ? GURMUKHI_LINE(17 * s) : type.heading.lineHeight }]}>{barTitle}</Text>
        {tutorAvailable ? barBtn('school-outline', ct('Tutor'), tutor ? ct('Turn tutor off') : ct('Turn tutor on'), () => { setTutor((v) => !v); setLastKey(null); }, tutor) : null}
        {barBtn('options-outline', ct('Settings'), panel ? ct('Hide settings and lesson') : ct('Show settings and lesson'), () => setPanel((p) => !p), panel)}
        <SettingsButton />
      </View>
      {panel ? (
        <ScrollView key={page} style={{ height: L.panelH - (dockBelow ? DOCK_H : 0), flexGrow: 0 }} contentContainerStyle={[width >= WIDE_MIN_WIDTH ? column : undefined, { paddingVertical: 4, paddingLeft: 16 + insets.left, paddingRight: 16 + insets.right }]}>
          {dock && !dockBelow ? <View style={{ paddingBottom: 10 }}>{dock}</View> : null}
          {children}
        </ScrollView>
      ) : null}
      {panel && dockBelow ? <View style={{ height: DOCK_H, justifyContent: 'center', paddingLeft: 16 + insets.left, paddingRight: 16 + insets.right }}>{dock}</View> : null}
      {tutorAvailable && tutor ? <TutorLine want={focus} got={lastKey} textScale={s} /> : null}
      <View style={{ flex: 1, justifyContent: 'flex-end', paddingTop: GUTTER, paddingLeft: drawn ? GUTTER + insets.left : L.padLeft, paddingRight: drawn ? GUTTER + insets.right : L.padRight, paddingBottom: GUTTER + insets.bottom, borderTopWidth: panel ? 1 : 0, borderColor: t.line }}>
        {drawn ? (
          <DrawnHarmonium
            height={L.keyH + (L.fitsAll ? 0 : STRIP_H)} minWhite={f.whiteW} fit={fit} orientation="sideways" labels={state.settings.labels} shift={state.settings.shift}
            lit={lit} focus={focus} both={both} fingers={fingers} highContrast={f.highContrast} textScale={x.textScale}
            onDown={pressed} onUp={onUp}
          />
        ) : (
          <Keyboard
            whiteW={L.whiteW} keyH={L.keyH} labels={state.settings.labels} shift={state.settings.shift}
            lit={lit} focus={focus} both={both} fingers={fingers} highContrast={f.highContrast} textScale={x.textScale} compact strip={!L.fitsAll}
            onDown={pressed} onUp={onUp}
          />
        )}
      </View>
    </View>
  );
}

// One plain line above the keys: the key to press next, or what the last key was. Screen readers read it when it changes.
function TutorLine({ want, got, textScale }: { want: number | null; got: number | null; textScale: number }) {
  const t = useTheme();
  const v = tutorLine(want, got);
  const line = useHarmSay()(v.say);
  return (
    <View accessibilityLiveRegion="polite" style={{ minHeight: MIN_TOUCH, justifyContent: 'center', paddingHorizontal: 16, backgroundColor: v.ok ? t.sand : t.card, borderTopWidth: 1, borderColor: t.line }}>
      <Text style={[typo('label', line, 15 * textScale), { color: t.ink }]}>{line}</Text>
    </View>
  );
}

// A link opened straight onto a playing screen has nothing to go back to, so it goes to the Harmonium home.
function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/harmonium');
}

// Web only, while the phone is upright: asks the person to turn it. Covers the keys on purpose (they are cramped
// upright) but always offers a way on: full screen where the browser can lock, play upright, or go back.
function TurnOverlay({ onTurn, onUpright, textScale }: { onTurn?: () => void; onUpright: () => void; textScale: number }) {
  const ct = useChrome();
  const t = useTheme();
  return (
    <View accessibilityViewIsModal style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 14 }}>
      <OnboardListen style={{ maxWidth: 220 }} />
      <Icon name="phone-landscape-outline" size={40} color={t.icon} />
      <Text accessibilityRole="header" style={[typo('title', ct('Turn your phone sideways'), 24 * textScale), { color: t.ink, textAlign: 'center' }]}>{ct('Turn your phone sideways')}</Text>
      <Text style={[typo('body', ct('The harmonium plays sideways, so every key is wide enough to press. If it does not turn, check that rotation is not locked on your phone.'), 16 * textScale, 23 * textScale), { color: t.sub, textAlign: 'center', maxWidth: 420 }]}>
        {ct('The harmonium plays sideways, so every key is wide enough to press. If it does not turn, check that rotation is not locked on your phone.')}
      </Text>
      <View style={{ gap: 10, maxWidth: 420, width: '100%', marginTop: 6 }}>
        {onTurn ? <Button title={ct('Full screen, sideways')} icon="expand-outline" onPress={onTurn} /> : null}
        <Button title={ct('Play upright anyway')} tone="ghost" onPress={onUpright} />
        <Button title={ct('Back')} tone="ghost" icon="arrow-back" onPress={goBack} />
      </View>
    </View>
  );
}
