// The playable keyboard: three octaves, every finger at once, slide between keys.
// React Native lets only one view own a touch, so one view catches all fingers and keyAt() finds the key under each.
// With a screen reader on, every key is its own button instead (double tap plays it), since that is how
// VoiceOver and TalkBack users play. On the web every key is always named and can be played that way (webKeys.ts).
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GestureResponderEvent, LayoutChangeEvent, Platform, Pressable, ScrollView, Text, View, ViewStyle } from 'react-native';
import { fonts, light, MIN_TOUCH, radius, type, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { useScreenReader } from '@/learn/hooks';
import { bothNames } from './guided';
import { webKeyProps } from './webKeys';
import { keyFace, useKeyLabel, useKeyName } from './useSay';
import { isBlack, KEY_COUNT, keyAt, keyboardLayout, keyX, Labels, MIDDLE_SA, type KeyRect } from './logic';

// Ivory and navy keys with a soft gold light, the same in both themes: an instrument does not change colour at night.
export const KEY_COLORS = {
  white: light.card, whiteDown: light.track, black: light.navy, blackDown: light.sub,
  inkOnWhite: light.ink, inkOnBlack: light.onNavy, lit: light.accent, litInk: light.onAccent, sa: light.icon,
  edge: light.gold,
};

type Props = {
  whiteW: number;
  keyH: number;
  labels: Labels;
  shift: number;
  lit?: number[]; // keys the light points to (the next note or chord)
  focus?: number | null; // keep this key in view
  both?: boolean; // feat_harm_guided: the Western note under each name
  fingers?: Record<number, number>; // feat_harm_guided: finger number to show on a lit key (alankar drills only)
  highContrast?: boolean;
  textScale?: number;
  compact?: boolean; // landscape: no octave buttons (the strip still moves along the keys)
  strip?: boolean; // the strip under the keys; off when every key is already in view
  onDown: (key: number, tap?: boolean) => void; // tap: a screen reader's press, which cannot be held
  onUp: (key: number) => void;
};

export function Keyboard({ whiteW, keyH, labels, shift, lit = [], focus = null, both, fingers, highContrast, textScale = 1, compact, strip = true, onDown, onUp }: Props) {
  const ct = useChrome();
  const t = useTheme();
  const sr = useScreenReader();
  const layout = useMemo(() => keyboardLayout(whiteW, keyH), [whiteW, keyH]);
  const scroll = useRef<ScrollView>(null);
  const [viewW, setViewW] = useState(0);
  const [x, setX] = useState(() => Math.max(0, keyX(layout, MIDDLE_SA) - whiteW)); // open on the middle octave
  const [down, setDown] = useState<number[]>([]);
  const held = useRef(new Set<number>());
  const origin = useRef({ x: 0, y: 0 });
  const handlers = useRef({ onDown, onUp });
  handlers.current = { onDown, onUp };
  const maxX = Math.max(0, layout.width - viewW);

  const go = useCallback((nx: number, animated = true) => {
    const v = Math.max(0, Math.min(maxX, nx));
    setX(v);
    scroll.current?.scrollTo({ x: v, animated });
  }, [maxX]);
  useEffect(() => { go(x, false); }, [viewW]); // eslint-disable-line react-hooks/exhaustive-deps

  // Follow the light: if the next key is out of view, bring it to the middle.
  useEffect(() => {
    if (focus == null || !viewW) return;
    const r = layout.keys[focus];
    if (r && (r.x < x || r.x + r.w > x + viewW)) go(r.x + r.w / 2 - viewW / 2);
  }, [focus, viewW]); // eslint-disable-line react-hooks/exhaustive-deps

  // Every touch event lists all fingers still down, so the set of sounding keys is simply recomputed each time.
  const sync = useCallback((e: GestureResponderEvent, ending = false) => {
    const ne = e.nativeEvent;
    const list = ne.touches && ne.touches.length ? ne.touches : ending ? [] : [ne];
    const now = new Set<number>();
    for (const p of list) {
      const k = keyAt(layout, p.pageX - origin.current.x, p.pageY - origin.current.y);
      if (k != null) now.add(k);
    }
    let changed = false;
    for (const k of held.current) if (!now.has(k)) { handlers.current.onUp(k); changed = true; }
    for (const k of now) if (!held.current.has(k)) { handlers.current.onDown(k); changed = true; }
    held.current = now;
    if (changed) setDown([...now]);
  }, [layout]);
  const grant = useCallback((e: GestureResponderEvent) => {
    // The first finger tells where the keyboard is on the page: page position minus position inside the keys.
    const ne = e.nativeEvent;
    origin.current = { x: ne.pageX - ne.locationX, y: ne.pageY - ne.locationY };
    sync(e);
  }, [sync]);
  const end = useCallback((e: GestureResponderEvent) => sync(e, true), [sync]);
  const cancel = useCallback(() => {
    for (const k of held.current) handlers.current.onUp(k);
    held.current = new Set();
    setDown([]);
  }, []);
  useEffect(() => cancel, [cancel]);

  // Screen reader: a double tap plays the key for a moment.
  const tap = useCallback((k: number) => {
    handlers.current.onDown(k, true);
    setDown([k]);
    setTimeout(() => { handlers.current.onUp(k); setDown([]); }, 700);
  }, []);
  // Web, Enter or Space on a key: it sounds until it is let go.
  const hold = useCallback((k: number, on: boolean) => {
    if (on === held.current.has(k)) return;
    if (on) { held.current.add(k); handlers.current.onDown(k); } else { held.current.delete(k); handlers.current.onUp(k); }
    setDown([...held.current]);
  }, []);

  // Web, moving along the keys with the arrow keys: keep the key in view.
  const bring = useRef((_k: number) => {});
  bring.current = (k) => {
    const r = layout.keys[k];
    if (r && viewW && (r.x < x || r.x + r.w > x + viewW)) go(r.x + r.w / 2 - viewW / 2, false);
  };
  const reach = useCallback((k: number) => bring.current(k), []); // one function, so the keys are not drawn again

  const keys = (black: boolean) => layout.keys.filter((r) => r.black === black).map((r) => (
    <Key
      key={r.key} r={r} labels={labels} shift={shift} down={down.includes(r.key)} lit={lit.includes(r.key)} both={!!both && labels !== 'none'} finger={fingers?.[r.key] ?? null}
      highContrast={!!highContrast} textScale={textScale} sr={sr} onTap={tap} onHold={hold} onReach={reach}
    />
  ));

  return (
    <View>
      <ScrollView
        ref={scroll}
        horizontal
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        onLayout={(e: LayoutChangeEvent) => setViewW(e.nativeEvent.layout.width)}
        style={{ borderRadius: radius.chip, backgroundColor: KEY_COLORS.black }}
      >
        <View
          style={[{ width: layout.width, height: keyH }, NO_BROWSER_GESTURES]}
          {...(sr ? {} : {
            onStartShouldSetResponder: () => true,
            onMoveShouldSetResponder: () => true,
            onResponderTerminationRequest: () => false,
            onResponderGrant: grant,
            onResponderStart: sync,
            onResponderMove: sync,
            onResponderEnd: end,
            onResponderRelease: end,
            onResponderTerminate: cancel,
          })}
          {...(WEB ? { role: 'group' } : { accessible: !sr })}
          accessibilityLabel={sr ? undefined : ct('Harmonium keyboard, three octaves. Touch keys to play; several at once is fine.')}
        >
          {keys(false)}
          {keys(true)}
        </View>
      </ScrollView>
      {strip ? <Strip width={viewW} total={layout.width} x={x} onGo={go} whiteW={whiteW} lit={lit} /> : null}
      {compact ? null : <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
        {([['Low', 0], ['Middle', 12], ['High', 24]] as const).map(([label, k]) => {
          const at = keyX(layout, k);
          const here = x <= at + 1 && at < x + viewW - whiteW;
          return (
            <Pressable
              key={label}
              onPress={() => go(at - (viewW > layout.width / 3 ? 0 : whiteW / 2))}
              accessibilityRole="button"
              accessibilityState={{ selected: here }}
              accessibilityLabel={ct('Show the {name} octave', { name: ct(label).toLowerCase() })}
              style={({ pressed }) => ({ flex: 1, minHeight: MIN_TOUCH, borderRadius: radius.chip, alignItems: 'center', justifyContent: 'center', borderWidth: highContrast ? 2 : 1, borderColor: here ? t.ink : t.line, backgroundColor: here ? t.sand : t.card, opacity: pressed ? 0.8 : 1 })}
            >
              <Text style={[typo('label', ct(label), 14 * Math.min(textScale, 1.3)), { color: t.ink }]}>{ct(label)}</Text>
            </Pressable>
          );
        })}
      </View>}
    </View>
  );
}

// Web: the browser must not scroll, zoom or select text while fingers are on the keys.
const WEB = Platform.OS === 'web';
const NO_BROWSER_GESTURES = (WEB ? { touchAction: 'none', userSelect: 'none' } : {}) as ViewStyle;

const Key = memo(function Key({ r, labels, shift, down, lit, both, finger, highContrast, textScale, sr, onTap, onHold, onReach }: {
  r: KeyRect; labels: Labels; shift: number; down: boolean; lit: boolean; both: boolean; finger: number | null; highContrast: boolean; textScale: number; sr: boolean; onTap: (k: number) => void; onHold: (k: number, down: boolean) => void; onReach: (k: number) => void;
}) {
  const ct = useChrome();
  const keyName = useKeyName();
  const keyLabel = useKeyLabel();
  const l = keyLabel(r.key, both ? 'sargam' : labels, shift);
  const western = both ? bothNames(r.key, shift).western : '';
  const bg = lit ? KEY_COLORS.lit : r.black ? (down ? KEY_COLORS.blackDown : KEY_COLORS.black) : down ? KEY_COLORS.whiteDown : KEY_COLORS.white;
  const ink = lit ? KEY_COLORS.litInk : r.black ? KEY_COLORS.inkOnBlack : KEY_COLORS.inkOnWhite;
  const size = Math.round((r.black ? 12 : 14) * Math.min(textScale, 1.35));
  const isMiddleSa = r.key === MIDDLE_SA;
  const dot = <View style={{ width: 5, height: 5, borderRadius: radius.round, backgroundColor: ink }} />;
  const body = (
    <>
      {isMiddleSa ? <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 6, backgroundColor: KEY_COLORS.sa }} /> : null}
      {finger != null ? (
        <View style={{ position: 'absolute', top: 10, alignSelf: 'center', minWidth: 24, height: 24, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center', backgroundColor: KEY_COLORS.black }}>
          <Text allowFontScaling={false} style={{ fontFamily: fonts.bold, fontSize: 14, color: KEY_COLORS.inkOnBlack }}>{finger}</Text>
        </View>
      ) : null}
      {l.text ? (
        <View style={{ alignItems: 'center', gap: 2 }}>
          {l.octave === 'taar' || l.octave === 'ati-taar' ? <View style={{ flexDirection: 'row', gap: 2 }}>{dot}{l.octave === 'ati-taar' ? dot : null}</View> : null}
          {l.tivra ? <View style={{ width: 2, height: 7, backgroundColor: ink }} /> : null}
          {r.black && l.mark ? <Text allowFontScaling={false} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[keyFace(l.mark, 12), { color: ink }]}>{l.mark}</Text> : null}
          <Text
            allowFontScaling={false}
            style={[keyFace(l.text, size), { color: ink, textDecorationLine: l.komal ? 'underline' : 'none' }]}
          >
            {l.text}
          </Text>
          {l.octave === 'mandra' ? dot : null}
          {western ? <Text allowFontScaling={false} numberOfLines={1} style={{ fontFamily: fonts.body, fontSize: Math.round((r.black ? 10 : 11) * Math.min(textScale, 1.2)), color: ink }}>{western}</Text> : null}
        </View>
      ) : null}
    </>
  );
  const style = {
    position: 'absolute' as const, left: r.x, top: r.y, width: r.w, height: r.h, backgroundColor: bg,
    borderWidth: highContrast ? 2 : 1, borderColor: r.black ? KEY_COLORS.black : highContrast ? KEY_COLORS.inkOnWhite : KEY_COLORS.edge,
    borderBottomLeftRadius: radius.mark, borderBottomRightRadius: radius.mark, alignItems: 'center' as const, justifyContent: 'flex-end' as const,
    paddingBottom: r.black ? 8 : 12, zIndex: r.black ? 2 : 1,
  };
  if (sr) {
    return (
      <Pressable style={style} onPress={() => onTap(r.key)} accessibilityRole="button" accessibilityLabel={keyName(r.key, shift)} accessibilityState={{ selected: lit }} accessibilityHint={lit ? (finger != null ? ct('This is the next note. Finger {n}', { n: finger }) : ct('This is the next note')) : undefined}>
        {body}
      </Pressable>
    );
  }
  const web = WEB ? webKeyProps({ k: r.key, name: keyName(r.key, shift), hint: lit ? (finger != null ? ct('This is the next note. Finger {n}', { n: finger }) : ct('This is the next note')) : undefined, tabStop: isMiddleSa, first: 0, last: KEY_COUNT - 1, play: onTap, hold: onHold, reach: onReach }) : null;
  return <View pointerEvents="none" style={style} {...web}>{body}</View>;
});

// The whole keyboard in miniature: drag (or use the screen reader's swipe up and down) to move along it.
function Strip({ width, total, x, onGo, whiteW, lit }: { width: number; total: number; x: number; onGo: (x: number, animated?: boolean) => void; whiteW: number; lit: number[] }) {
  const ct = useChrome();
  const t = useTheme();
  const scale = width && total ? width / total : 0;
  const start = useRef({ page: 0, x: 0 });
  const litX = useMemo(() => {
    const l = keyboardLayout(whiteW, 10);
    return lit.map((k) => l.keys[k]?.x ?? 0);
  }, [lit, whiteW]);
  if (!scale) return <View style={{ height: MIN_TOUCH }} />;
  const step = whiteW * 7;
  return (
    <View
      style={{ height: MIN_TOUCH, marginTop: 8, borderRadius: radius.chip, backgroundColor: t.sand, justifyContent: 'center', overflow: 'hidden' }}
      onStartShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(e) => {
        // A tap centres the window there; then dragging moves it.
        const nx = e.nativeEvent.locationX / scale - width / scale / 2;
        start.current = { page: e.nativeEvent.pageX, x: nx };
        onGo(nx, false);
      }}
      onResponderMove={(e) => onGo(start.current.x + (e.nativeEvent.pageX - start.current.page) / scale, false)}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={ct('Move along the keyboard')}
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((x / Math.max(1, total - width)) * 100)}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => onGo(x + (e.nativeEvent.actionName === 'increment' ? step : -step))}
    >
      <View pointerEvents="none" style={{ flexDirection: 'row', height: 18, marginHorizontal: 0 }}>
        {Array.from({ length: KEY_COUNT }, (_, k) => k).filter((k) => !isBlack(k)).map((k) => (
          <View key={k} style={{ width: whiteW * scale, height: 18, borderRightWidth: 1, borderColor: t.line, backgroundColor: k % 12 === 0 ? t.accent : t.card }} />
        ))}
      </View>
      {litX.map((lx, i) => <View key={i} pointerEvents="none" style={{ position: 'absolute', left: lx * scale, top: 4, width: 6, height: 6, borderRadius: radius.round, backgroundColor: t.ink }} />)}
      <View pointerEvents="none" style={{ position: 'absolute', left: x * scale, top: 2, width: width * scale, bottom: 2, borderRadius: radius.chip, borderWidth: 2, borderColor: t.ink }} />
    </View>
  );
}
