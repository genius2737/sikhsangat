// The drawn harmonium (feat_harm_drawn): a whole instrument drawn in code (no picture files), to play on.
// From the back to the player: black cloth bellows that open while keys sound, a wooden board with a row of brass
// stops (the two end knobs are drone stops), ivory and ebony keys, and the front rail; wooden cheeks close the ends.
// Measurements come from ./frame.ts, so it fits any box held upright or sideways.
//
// Playing is the same as src/harmonium/Keyboard.tsx: one view catches every finger and keyAt() finds the key under
// each, so chords and slides work. The next key glows gold (gently pulsing unless motion is reduced) with its finger
// number when one is given. When not every key fits, the left and right cheeks each carry a button that moves the keys
// lower or higher, and the window follows the glowing key by itself. With a screen reader each key is its own button.
// The stops and bellows are part of the drawing only: they are not buttons and screen readers skip them.
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, GestureResponderEvent, LayoutChangeEvent, Platform, Pressable, Text, useWindowDimensions, View, ViewStyle } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { fonts, INSTRUMENT as C, MIN_TOUCH, radius, useMotionOff } from '@/ui';
import { Icon } from '@/art/Icon';
import { useChrome } from '@/chrome/useChrome';
import { useScreenReader } from '@/learn/hooks';
import { bothNames } from '../guided';
import { webKeyProps } from '../webKeys';
import { keyFace, useKeyLabel, useKeyName } from '../useSay';
import { KEY_COUNT, keyAt, keyboardLayout, MIDDLE_SA, type KeyboardLayout, type KeyRect, type Labels } from '../logic';
import { bellowsFolds, canStep, follow, glowRings, grainPaths, harmoniumFrame, snapStart, step, type Frame, type Orientation } from './frame';

export type DrawnHarmoniumProps = {
  height: number; // the whole instrument, bellows to front rail
  minWhite: number; // the learner's own white key width (useFeel().f.whiteW); never made narrower
  fit?: boolean; // feat_harm_guided "fit all keys": narrower keys so all 22 show when they can
  orientation?: Orientation; // default: sideways when the window is wider than tall
  labels: Labels;
  shift: number;
  lit?: number[]; // the next key or chord: it glows
  focus?: number | null; // keep this key in view
  both?: boolean; // the Western note under each sargam name
  fingers?: Record<number, number>; // finger number on a lit key
  highContrast?: boolean;
  textScale?: number;
  onDown: (key: number) => void;
  onUp: (key: number) => void;
};

export function DrawnHarmonium({ height, minWhite, fit, orientation, labels, shift, lit = [], focus = null, both, fingers, highContrast, textScale = 1, onDown, onUp }: DrawnHarmoniumProps) {
  const ct = useChrome();
  const win = useWindowDimensions();
  const sr = useScreenReader();
  const [w, setW] = useState(0);
  const F = useMemo(
    () => harmoniumFrame({ width: w, height, minWhite, fit, orientation: orientation ?? (win.width > win.height ? 'sideways' : 'upright') }),
    [w, height, minWhite, fit, orientation, win.width, win.height],
  );
  const layout = useMemo(() => keyboardLayout(F.whiteW, F.keysH), [F.whiteW, F.keysH]);
  const [x, setX] = useState(0);
  const xRef = useRef(0);
  const move = useCallback((nx: number) => { xRef.current = nx; setX(nx); }, []);

  // Open on the middle octave; after any change of size keep to whole keys inside the row.
  const opened = useRef(false);
  useEffect(() => {
    if (!w) return;
    if (!opened.current) { opened.current = true; move(snapStart(layout.keys[MIDDLE_SA].x - F.whiteW, F.whiteW, F.keysW)); return; }
    move(snapStart(xRef.current, F.whiteW, F.keysW));
  }, [w, F.whiteW, F.keysW]); // eslint-disable-line react-hooks/exhaustive-deps

  // Follow the light: the next key comes into view by itself.
  useEffect(() => {
    if (focus == null || !w) return;
    const r = layout.keys[focus];
    if (r) move(follow(xRef.current, r.x, r.w, F.whiteW, F.keysW));
  }, [focus, w, F.whiteW, F.keysW]); // eslint-disable-line react-hooks/exhaustive-deps

  const touch = useMultiTouch(layout, xRef, onDown, onUp);
  // Web, moving along the keys with the arrow keys: keep the key in view.
  const bring = useRef((_k: number) => {});
  bring.current = (k) => { const r = layout.keys[k]; if (r) move(follow(xRef.current, r.x, r.w, F.whiteW, F.keysW)); };
  const reach = useCallback((k: number) => bring.current(k), []); // one function, so the keys are not drawn again
  const moveBy = (dir: -1 | 1) => move(step(xRef.current, dir, F.whiteW, F.keysW));

  return (
    <View onLayout={(e: LayoutChangeEvent) => setW(Math.round(e.nativeEvent.layout.width))} style={{ alignSelf: 'stretch', height: F.height }}>
      {w > 0 ? (
        <>
          <Body F={F} open={touch.down.length > 0 ? 1 : 0.3} />
          <View
            style={[{ position: 'absolute', left: F.keysX, top: F.bellowsH + F.boardH, width: F.keysW, height: F.keysH, overflow: 'hidden', backgroundColor: C.ebony }, NO_BROWSER_GESTURES]}
            {...(sr ? {} : touch.handlers)}
            {...(WEB ? { role: 'group' } : { accessible: !sr })}
            accessibilityLabel={sr ? undefined : ct('Harmonium keyboard, three octaves. Touch keys to play; several at once is fine. The next key glows.')}
          >
            <View pointerEvents={sr ? 'box-none' : 'none'} style={{ width: layout.width, height: F.keysH, transform: [{ translateX: -x }] }}>
              {/* The light of a white key lies under the black keys beside it, as on the instrument. */}
              {[false, true].map((black) => (
                <React.Fragment key={String(black)}>
                  <Keys layout={layout} black={black} down={touch.down} lit={lit} highContrast={!!highContrast} />
                  {lit.map((k) => layout.keys[k]?.black === black ? <Glow key={k} r={layout.keys[k]} /> : null)}
                </React.Fragment>
              ))}
              {layout.keys.map((r) => (
                <KeyFace
                  key={r.key} r={r} labels={labels} shift={shift} lit={lit.includes(r.key)} both={!!both && labels !== 'none'}
                  finger={fingers?.[r.key] ?? null} textScale={textScale} sr={sr} onTap={touch.tap} onHold={touch.hold} onReach={reach}
                />
              ))}
            </View>
          </View>
          {F.fitsAll ? null : (
            <>
              <CheekButton side="left" F={F} disabled={!canStep(x, -1, F.whiteW, F.keysW)} onPress={() => moveBy(-1)} />
              <CheekButton side="right" F={F} disabled={!canStep(x, 1, F.whiteW, F.keysW)} onPress={() => moveBy(1)} />
            </>
          )}
        </>
      ) : null}
    </View>
  );
}

// Every touch event lists all fingers still down, so the set of sounding keys is simply worked out again each time.
function useMultiTouch(layout: KeyboardLayout, xRef: React.MutableRefObject<number>, onDown: (k: number, tap?: boolean) => void, onUp: (k: number) => void) {
  const [down, setDown] = useState<number[]>([]);
  const held = useRef(new Set<number>());
  const origin = useRef({ x: 0, y: 0 });
  const fns = useRef({ onDown, onUp });
  fns.current = { onDown, onUp };
  const sync = useCallback((e: GestureResponderEvent, ending = false) => {
    const ne = e.nativeEvent;
    const list = ne.touches && ne.touches.length ? ne.touches : ending ? [] : [ne];
    const now = new Set<number>();
    for (const p of list) {
      const k = keyAt(layout, p.pageX - origin.current.x + xRef.current, p.pageY - origin.current.y);
      if (k != null) now.add(k);
    }
    let changed = false;
    for (const k of held.current) if (!now.has(k)) { fns.current.onUp(k); changed = true; }
    for (const k of now) if (!held.current.has(k)) { fns.current.onDown(k); changed = true; }
    held.current = now;
    if (changed) setDown([...now]);
  }, [layout, xRef]);
  const grant = useCallback((e: GestureResponderEvent) => {
    // The first finger tells where the window of keys is on the page: page position minus position inside it.
    const ne = e.nativeEvent;
    origin.current = { x: ne.pageX - ne.locationX, y: ne.pageY - ne.locationY };
    sync(e);
  }, [sync]);
  const end = useCallback((e: GestureResponderEvent) => sync(e, true), [sync]);
  const cancel = useCallback(() => {
    for (const k of held.current) fns.current.onUp(k);
    held.current = new Set();
    setDown([]);
  }, []);
  useEffect(() => cancel, [cancel]);
  // Screen reader: a double tap plays the key for a moment.
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const tap = useCallback((k: number) => {
    if (timer.current) { clearTimeout(timer.current); for (const h of held.current) fns.current.onUp(h); }
    fns.current.onDown(k, true);
    held.current = new Set([k]);
    setDown([k]);
    timer.current = setTimeout(() => { timer.current = null; fns.current.onUp(k); held.current = new Set(); setDown([]); }, 700);
  }, []);
  // Web, Enter or Space on a key: it sounds until it is let go.
  const hold = useCallback((k: number, on: boolean) => {
    if (on === held.current.has(k)) return;
    if (on) { held.current.add(k); fns.current.onDown(k); } else { held.current.delete(k); fns.current.onUp(k); }
    setDown([...held.current]);
  }, []);
  const handlers = useMemo(() => ({
    onStartShouldSetResponder: () => true,
    onMoveShouldSetResponder: () => true,
    onResponderTerminationRequest: () => false,
    onResponderGrant: grant,
    onResponderStart: sync,
    onResponderMove: sync,
    onResponderEnd: end,
    onResponderRelease: end,
    onResponderTerminate: cancel,
  }), [grant, sync, end, cancel]);
  return { down, handlers, tap, hold };
}

// Web: the browser must not scroll, zoom or select text while fingers are on the keys.
const WEB = Platform.OS === 'web';
const NO_BROWSER_GESTURES = (WEB ? { touchAction: 'none', userSelect: 'none' } : {}) as ViewStyle;

// The case, bellows, stops board, cheeks and front rail: one drawing behind the keys.
const Body = memo(function Body({ F, open }: { F: Frame; open: number }) {
  const W = F.width, top = F.bellowsH, boardBottom = F.bellowsH + F.boardH, keysBottom = boardBottom + F.keysH;
  const folds = bellowsFolds(F.bellowsH, open);
  const boardGrain = useMemo(() => grainPaths(W, F.boardH, 11, Math.max(3, Math.round(F.boardH / 6))), [W, F.boardH]);
  const cheekGrain = useMemo(() => grainPaths(F.keysH + F.railH, F.cheekW, 23, Math.max(2, Math.round(F.cheekW / 8))), [F.keysH, F.railH, F.cheekW]);
  const railGrain = useMemo(() => grainPaths(W, F.railH, 5, 2), [W, F.railH]);
  const inset = Math.min(10, Math.round(W * 0.02)); // the bellows sit a little inside the case
  const r = radius.mark;
  return (
    <Svg width={W} height={F.height} style={{ position: 'absolute', left: 0, top: 0 }} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {/* bellows: black cloth with leather corners, folds spreading as they open */}
      <Rect x={inset} y={0} width={W - inset * 2} height={top + r} rx={r} fill={C.cloth} />
      {folds.map((y, i) => <Path key={i} d={`M${inset + 2} ${y}H${W - inset - 2}`} stroke={C.clothFold} strokeWidth={1.2} />)}
      {folds.map((y, i) => <Path key={`h${i}`} d={`M${inset + 2} ${y + 1.2}H${W - inset - 2}`} stroke={C.cloth} strokeWidth={0.6} opacity={0.8} />)}
      <Path d={`M${inset} ${top}V${Math.max(0, top - Math.min(12, top))}L${inset + Math.min(12, top)} ${top}Z`} fill={C.clothEdge} />
      <Path d={`M${W - inset} ${top}V${Math.max(0, top - Math.min(12, top))}L${W - inset - Math.min(12, top)} ${top}Z`} fill={C.clothEdge} />
      {/* the case */}
      <Rect x={0} y={top} width={W} height={F.height - top} rx={r} fill={C.wood} />
      {/* stops board, with its grain and a dark reed grille slot along the front */}
      <G transform={`translate(0 ${top})`}>
        <Rect x={0} y={0} width={W} height={F.boardH} rx={r} fill={C.woodLight} />
        {boardGrain.map((d, i) => <Path key={i} d={d} fill="none" stroke={C.grain} strokeWidth={0.7} opacity={0.45} />)}
        <Path d={`M0 0.5H${W}`} stroke={C.railEdge} strokeWidth={1} />
      </G>
      <Rect x={F.keysX - 2} y={boardBottom - 3} width={F.keysW + 4} height={3} fill={C.grille} />
      {F.stops.map((s, i) => (
        <G key={i}>
          <Circle cx={s.cx} cy={s.cy + 1.5} r={s.r} fill={C.woodDeep} opacity={0.6} />
          <Circle cx={s.cx} cy={s.cy} r={s.r} fill={s.drone ? C.brassDeep : C.brass} stroke={C.brassDeep} strokeWidth={1} />
          <Circle cx={s.cx} cy={s.cy} r={s.r * 0.55} fill="none" stroke={s.drone ? C.brass : C.brassDeep} strokeWidth={0.8} />
          <Circle cx={s.cx - s.r * 0.3} cy={s.cy - s.r * 0.3} r={Math.max(1, s.r * 0.22)} fill={C.brassLight} />
        </G>
      ))}
      {/* cheeks: darker end blocks with grain running down */}
      <Rect x={0} y={boardBottom} width={F.keysX} height={F.keysH + F.railH} fill={C.woodDeep} />
      <Rect x={F.keysX + F.keysW} y={boardBottom} width={W - F.keysX - F.keysW} height={F.keysH + F.railH} fill={C.woodDeep} />
      <G transform={`translate(${F.keysX} ${boardBottom}) rotate(90)`}>
        {cheekGrain.map((d, i) => <Path key={i} d={d} fill="none" stroke={C.grain} strokeWidth={0.7} opacity={0.6} />)}
      </G>
      <G transform={`translate(${W} ${boardBottom}) rotate(90)`}>
        {cheekGrain.map((d, i) => <Path key={i} d={d} fill="none" stroke={C.grain} strokeWidth={0.7} opacity={0.6} />)}
      </G>
      <Path d={`M${F.keysX - 0.5} ${boardBottom}V${keysBottom}M${F.keysX + F.keysW + 0.5} ${boardBottom}V${keysBottom}`} stroke={C.railEdge} strokeWidth={1} />
      {/* front rail: a lighter edge where the light catches it */}
      <G transform={`translate(0 ${keysBottom})`}>
        <Rect x={0} y={0} width={W} height={F.railH} rx={r} fill={C.rail} />
        {railGrain.map((d, i) => <Path key={i} d={d} fill="none" stroke={C.grain} strokeWidth={0.6} opacity={0.5} />)}
        <Path d={`M0 0.5H${W}`} stroke={C.railEdge} strokeWidth={1} />
      </G>
    </Svg>
  );
});

// The keys: ivory with a front lip and fine edges, ebony with a lighter top. A pressed key sinks a little.
const Keys = memo(function Keys({ layout, black, down, lit, highContrast }: { layout: KeyboardLayout; black: boolean; down: number[]; lit: number[]; highContrast: boolean }) {
  const H = layout.height;
  const edge = highContrast ? C.inkOnIvory : C.ivoryEdge;
  const one = (k: KeyRect) => {
    const isDown = down.includes(k.key), isLit = lit.includes(k.key), sink = isDown ? 2 : 0;
    if (!k.black) {
      const lip = Math.max(5, Math.round(H * 0.05));
      return (
        <G key={k.key}>
          <Rect x={k.x + 0.5} y={sink} width={k.w - 1} height={k.h - sink - 0.5} rx={radius.mark / 2} fill={isLit ? C.glow : isDown ? C.ivoryDown : C.ivory} stroke={edge} strokeWidth={highContrast ? 2 : 1} />
          <Rect x={k.x + 1.5} y={k.h - lip - 0.5} width={k.w - 3} height={lip} fill={isLit ? C.brass : C.ivoryShade} opacity={isDown ? 0.6 : 1} />
          {k.key === MIDDLE_SA ? <Rect x={k.x + 1} y={sink} width={k.w - 2} height={5} fill={C.saMark} /> : null}
        </G>
      );
    }
    const top = Math.max(4, Math.round(k.h * 0.08));
    return (
      <G key={k.key}>
        <Rect x={k.x + 1.5} y={0} width={k.w - 1} height={k.h + 2} rx={radius.mark / 2} fill={C.ebony} opacity={0.5} />
        <Rect x={k.x} y={sink} width={k.w} height={k.h - sink} rx={radius.mark / 2} fill={isLit ? C.glow : isDown ? C.ebonyDown : C.ebony} stroke={highContrast ? C.inkOnEbony : C.ebony} strokeWidth={highContrast ? 2 : 1} />
        <Rect x={k.x + 3} y={k.h - top - 3} width={k.w - 6} height={top} rx={radius.mark / 2} fill={isLit ? C.brassLight : C.ebonyTop} />
        <Path d={`M${k.x + 3} ${sink + 3}V${k.h - top - 6}`} stroke={isLit ? C.brassLight : C.ebonyTop} strokeWidth={1.5} />
      </G>
    );
  };
  return (
    <Svg width={layout.width} height={H} style={{ position: 'absolute', left: 0, top: 0 }} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {layout.keys.filter((k) => k.black === black).map(one)}
    </Svg>
  );
});

// The name on a key (sargam or Western, marks for komal, tivra and octave), its finger number when lit, and the
// screen reader's button. Laid over the drawing in the same place as the key.
const KeyFace = memo(function KeyFace({ r, labels, shift, lit, both, finger, textScale, sr, onTap, onHold, onReach }: {
  r: KeyRect; labels: Labels; shift: number; lit: boolean; both: boolean; finger: number | null; textScale: number; sr: boolean; onTap: (k: number) => void; onHold: (k: number, down: boolean) => void; onReach: (k: number) => void;
}) {
  const ct = useChrome();
  const keyName = useKeyName();
  const keyLabel = useKeyLabel();
  const l = keyLabel(r.key, both ? 'sargam' : labels, shift);
  const western = both ? bothNames(r.key, shift).western : '';
  const ink = lit ? C.glowInk : r.black ? C.inkOnEbony : C.inkOnIvory;
  const size = Math.round((r.black ? 12 : 14) * Math.min(textScale, 1.35));
  const dot = <View style={{ width: 5, height: 5, borderRadius: radius.round, backgroundColor: ink }} />;
  const body = (
    <>
      {lit && finger != null ? (
        <View style={{ position: 'absolute', top: r.key === MIDDLE_SA ? 12 : 8, alignSelf: 'center', minWidth: 24, height: 24, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center', backgroundColor: C.glowInk }}>
          <Text allowFontScaling={false} style={{ fontFamily: fonts.bold, fontSize: 14, color: C.inkOnEbony }}>{finger}</Text>
        </View>
      ) : null}
      {l.text ? (
        <View style={{ alignItems: 'center', gap: 2 }}>
          {l.octave === 'taar' || l.octave === 'ati-taar' ? <View style={{ flexDirection: 'row', gap: 2 }}>{dot}{l.octave === 'ati-taar' ? dot : null}</View> : null}
          {l.tivra ? <View style={{ width: 2, height: 7, backgroundColor: ink }} /> : null}
          {r.black && l.mark ? <Text allowFontScaling={false} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[keyFace(l.mark, 12), { color: ink }]}>{l.mark}</Text> : null}
          <Text allowFontScaling={false} style={[keyFace(l.text, size), { color: ink, textDecorationLine: l.komal ? 'underline' : 'none' }]}>{l.text}</Text>
          {l.octave === 'mandra' ? dot : null}
          {western ? <Text allowFontScaling={false} numberOfLines={1} style={{ fontFamily: fonts.body, fontSize: Math.round((r.black ? 10 : 11) * Math.min(textScale, 1.2)), color: ink }}>{western}</Text> : null}
        </View>
      ) : null}
    </>
  );
  const style = {
    position: 'absolute' as const, left: r.x, top: 0, width: r.w, height: r.h, alignItems: 'center' as const, justifyContent: 'flex-end' as const,
    paddingBottom: r.black ? Math.max(10, Math.round(r.h * 0.12)) : Math.max(12, Math.round(r.h * 0.08)), zIndex: r.black ? 2 : 1,
  };
  if (sr) {
    return (
      <Pressable
        style={style} onPress={() => onTap(r.key)} accessibilityRole="button" accessibilityLabel={keyName(r.key, shift)} accessibilityState={{ selected: lit }} aria-selected={lit}
        accessibilityHint={lit ? (finger != null ? ct('This is the next note. Finger {n}', { n: finger }) : ct('This is the next note')) : undefined}
      >
        {body}
      </Pressable>
    );
  }
  const web = WEB ? webKeyProps({ k: r.key, name: keyName(r.key, shift), hint: lit ? (finger != null ? ct('This is the next note. Finger {n}', { n: finger }) : ct('This is the next note')) : undefined, tabStop: r.key === MIDDLE_SA, first: 0, last: KEY_COUNT - 1, play: onTap, hold: onHold, reach: onReach }) : null;
  return <View pointerEvents="none" style={style} {...web}>{body}</View>;
});

// The gold light around the next key: two soft outlines, breathing slowly unless motion is reduced.
function Glow({ r }: { r: KeyRect }) {
  const still = useMotionOff();
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (still) { pulse.setValue(1); return; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 0.55, duration: 900, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [still, pulse]);
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, opacity: pulse }}>
      {glowRings({ x: r.x, y: r.y, w: r.w, h: r.h }).map((g, i) => (
        <View key={i} style={{ position: 'absolute', left: g.x, top: g.y - g.width, width: g.w, height: g.h + g.width, borderWidth: g.width, borderColor: C.glow, borderRadius: radius.mark, opacity: g.opacity }} />
      ))}
    </Animated.View>
  );
}

// A button in a wooden cheek: moves the keys lower (left) or higher (right). 48 points, dimmed at the end of the row.
function CheekButton({ side, F, disabled, onPress }: { side: 'left' | 'right'; F: Frame; disabled: boolean; onPress: () => void }) {
  const ct = useChrome();
  const left = side === 'left' ? Math.max(0, Math.round((F.keysX - MIN_TOUCH) / 2)) : F.keysX + F.keysW + Math.max(0, Math.round((F.width - F.keysX - F.keysW - MIN_TOUCH) / 2));
  const top = F.bellowsH + F.boardH + Math.max(0, Math.round((F.keysH - MIN_TOUCH) / 2));
  return (
    <Pressable
      onPress={onPress} disabled={disabled} hitSlop={4}
      accessibilityRole="button" accessibilityLabel={ct(side === 'left' ? 'Show lower keys' : 'Show higher keys')} accessibilityState={{ disabled }}
      style={({ pressed }) => ({
        position: 'absolute', left, top, width: MIN_TOUCH, height: MIN_TOUCH, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center',
        borderWidth: 1, borderColor: C.railEdge, backgroundColor: pressed ? C.wood : C.woodDeep, opacity: disabled ? 0.4 : 1,
      })}
    >
      <Icon name={side === 'left' ? 'chevron-back' : 'chevron-forward'} size={24} color={C.inkOnEbony} />
    </Pressable>
  );
}
