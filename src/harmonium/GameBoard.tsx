// Falling notes (feat_harm_game): the board the notes fall down, and the keys under it. Both are drawn from the same
// BoardPlan (src/harmonium/game.ts), so a note lands exactly over the key it asks for. Only the keys of the plan are
// drawn: one octave for a short tune, more for a long one. The touch handling follows src/harmonium/Keyboard.tsx:
// one view catches every finger and keyAt() finds the key under each touch; with a screen reader on, each key is a
// button instead.
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GestureResponderEvent, Platform, Pressable, Text, View, ViewStyle } from 'react-native';
import { fonts, radius, type, useTheme } from '@/ui';
import { useScreenReader } from '@/learn/hooks';
import { useChrome } from '@/chrome/useChrome';
import { KEY_COLORS } from './Keyboard';
import { webKeyProps } from './webKeys';
import { keyFace, useKeyLabel, useKeyName } from './useSay';
import { LOOKAHEAD_MS, type BoardPlan, type Run, type Song } from './game';
import { keyAt, keyboardLayout, MIDDLE_SA, type KeyboardLayout, type KeyRect, type Labels } from './logic';

export const NOTE_H = 44;

// The keys of the plan, positioned from the left edge of the first key.
function planLayout(plan: BoardPlan, keyH: number) {
  const full = keyboardLayout(plan.whiteW, keyH);
  const x0 = full.keys[plan.from].x;
  const keys = full.keys.filter((r) => r.key >= plan.from && r.key <= plan.to).map((r) => ({ ...r, x: r.x - x0 }));
  return { width: plan.whites * plan.whiteW, height: keyH, whiteW: plan.whiteW, keys } as KeyboardLayout;
}
const rectOf = (layout: KeyboardLayout, key: number): KeyRect | undefined => layout.keys.find((r) => r.key === key);

// ---------- the board ----------
export function FallingBoard({ song, run, now, height, labels, shift, highContrast, textScale }: {
  song: Song; run: Run; now: number; height: number; labels: Labels; shift: number; highContrast?: boolean; textScale: number;
}) {
  const ct = useChrome();
  const t = useTheme();
  const layout = useMemo(() => planLayout(song.plan, 10), [song.plan]);
  const keyLabel = useKeyLabel();
  const shown = labels === 'none' ? 'sargam' : labels;
  const size = Math.round(15 * Math.min(textScale, 1.3));
  return (
    <View
      accessible accessibilityLabel={ct('Falling notes. Tap each key as its note reaches the keys.')}
      style={{ width: layout.width, height, overflow: 'hidden', backgroundColor: t.card, borderTopLeftRadius: radius.chip, borderTopRightRadius: radius.chip, borderWidth: highContrast ? 2 : 1, borderBottomWidth: 0, borderColor: t.line }}
    >
      {layout.keys.filter((r) => !r.black).map((r) => <View key={r.key} pointerEvents="none" style={{ position: 'absolute', left: r.x, top: 0, bottom: 0, width: 1, backgroundColor: t.line }} />)}
      {song.notes.map((n) => {
        const r = rectOf(layout, n.key);
        if (!r) return null;
        const res = run.results[n.i];
        if (res && res.kind === 'hit') return null;
        const bottom = height * (1 - (n.at - now) / LOOKAHEAD_MS);
        if (bottom < 0 || bottom - NOTE_H > height) return null;
        const w = r.black ? r.w : r.w - 8, x = r.black ? r.x : r.x + 4;
        const l = keyLabel(n.key, shown, shift);
        const dark = r.black;
        return (
          <View
            key={n.i} pointerEvents="none"
            style={{ position: 'absolute', left: x, top: bottom - NOTE_H, width: w, height: NOTE_H, borderRadius: radius.chip, alignItems: 'center', justifyContent: 'center',
              backgroundColor: dark ? KEY_COLORS.black : KEY_COLORS.lit, borderWidth: highContrast ? 2 : 1, borderColor: dark ? KEY_COLORS.lit : KEY_COLORS.black, opacity: res ? 0.35 : 1 }}
          >
            <Text allowFontScaling={false} numberOfLines={1} style={[keyFace(l.text, size), { color: dark ? KEY_COLORS.inkOnBlack : KEY_COLORS.litInk, textDecorationLine: l.komal ? 'underline' : 'none' }]}>
              {l.text}{l.octave === 'taar' ? ' ·' : l.octave === 'ati-taar' ? ' ··' : ''}
            </Text>
          </View>
        );
      })}
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: KEY_COLORS.lit }} />
    </View>
  );
}

// ---------- the keys ----------
const WEB = Platform.OS === 'web';
const NO_BROWSER_GESTURES = (WEB ? { touchAction: 'none', userSelect: 'none' } : {}) as ViewStyle;

export function GameKeys({ plan, keyH, labels, shift, lit, highContrast, textScale, onDown, onUp }: {
  plan: BoardPlan; keyH: number; labels: Labels; shift: number; lit: number[]; highContrast?: boolean; textScale: number;
  onDown: (key: number) => void; onUp: (key: number) => void;
}) {
  const ct = useChrome();
  const sr = useScreenReader();
  const layout = useMemo(() => planLayout(plan, keyH), [plan, keyH]);
  const [down, setDown] = useState<number[]>([]);
  const held = useRef(new Set<number>());
  const origin = useRef({ x: 0, y: 0 });
  const handlers = useRef({ onDown, onUp });
  handlers.current = { onDown, onUp };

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
  const tap = useCallback((k: number) => {
    handlers.current.onDown(k);
    setDown([k]);
    setTimeout(() => { handlers.current.onUp(k); setDown([]); }, 500);
  }, []);
  // Web, Enter or Space on a key: it sounds until it is let go.
  const hold = useCallback((k: number, on: boolean) => {
    if (on === held.current.has(k)) return;
    if (on) { held.current.add(k); handlers.current.onDown(k); } else { held.current.delete(k); handlers.current.onUp(k); }
    setDown([...held.current]);
  }, []);

  const keys = (black: boolean) => layout.keys.filter((r) => r.black === black).map((r) => (
    <GameKey key={r.key} r={r} labels={labels} shift={shift} down={down.includes(r.key)} lit={lit.includes(r.key)} highContrast={!!highContrast} textScale={textScale} sr={sr} onTap={tap} onHold={hold} first={plan.from} last={plan.to} />
  ));
  return (
    <View
      style={[{ width: layout.width, height: keyH, backgroundColor: KEY_COLORS.black, borderBottomLeftRadius: radius.chip, borderBottomRightRadius: radius.chip, overflow: 'hidden' }, NO_BROWSER_GESTURES]}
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
      accessibilityLabel={sr ? undefined : ct('Harmonium keys for the falling notes game. Touch a key as its note reaches the keys.')}
    >
      {keys(false)}
      {keys(true)}
    </View>
  );
}

const GameKey = memo(function GameKey({ r, labels, shift, down, lit, highContrast, textScale, sr, onTap, onHold, first, last }: {
  r: KeyRect; labels: Labels; shift: number; down: boolean; lit: boolean; highContrast: boolean; textScale: number; sr: boolean; onTap: (k: number) => void; onHold: (k: number, down: boolean) => void; first: number; last: number;
}) {
  const ct = useChrome();
  const keyName = useKeyName();
  const keyLabel = useKeyLabel();
  const l = keyLabel(r.key, labels, shift);
  const bg = lit ? KEY_COLORS.lit : r.black ? (down ? KEY_COLORS.blackDown : KEY_COLORS.black) : down ? KEY_COLORS.whiteDown : KEY_COLORS.white;
  const ink = lit ? KEY_COLORS.litInk : r.black ? KEY_COLORS.inkOnBlack : KEY_COLORS.inkOnWhite;
  const size = Math.round((r.black ? 12 : 14) * Math.min(textScale, 1.35));
  const body = (
    <>
      {r.key === MIDDLE_SA ? <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 6, backgroundColor: KEY_COLORS.sa }} /> : null}
      {l.text ? (
        <Text allowFontScaling={false} numberOfLines={1} style={[keyFace(l.text, size), { color: ink, textDecorationLine: l.komal ? 'underline' : 'none' }]}>
          {l.text}{l.octave === 'taar' ? ' ·' : l.octave === 'ati-taar' ? ' ··' : ''}
        </Text>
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
      <Pressable style={style} onPress={() => onTap(r.key)} accessibilityRole="button" accessibilityLabel={keyName(r.key, shift)} accessibilityState={{ selected: lit }} aria-selected={lit} accessibilityHint={lit ? ct('This is the next note') : undefined}>
        {body}
      </Pressable>
    );
  }
  const web = WEB ? webKeyProps({ k: r.key, name: keyName(r.key, shift), hint: lit ? ct('This is the next note') : undefined, tabStop: r.key === first, first, last, play: onTap, hold: onHold }) : null;
  return <View pointerEvents="none" style={style} {...web}>{body}</View>;
});

