// The one global layer (feat_affirm_everywhere): mounted once in the root layout, above every screen and below modals.
// pointerEvents none, so it never takes a tap. Hidden from screen readers. All safety limits live in ./everywhere.ts.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Keyboard, Platform, StyleSheet } from 'react-native';
import { usePathname } from 'expo-router';
import { useContent } from '@/content';
import { useDark } from '@/store';
import { fonts, GURMUKHI_LINE } from '@/ui';
import { useReducedMotion } from '@/simran/hooks';
import { useListen } from '@/listen/PlayerProvider';
import {
  clampOpacity, clampSize, colourFor, cleanRows, createLimiter, linesFor, mayRun, mayShowHere, pickLine, placeFor, planFor,
  type EverywhereLine,
} from './everywhere';
import { useEverywhere } from './everywhereStore';
import { getSession } from './bgvoiceStore';
import { lineForSlot, slotOf } from './bgvoice';

const useNative = Platform.OS !== 'web';

// True while a text box has the focus (web: any input; phone: while the device keyboard is up).
function useTyping() {
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const isBox = (el: Element | null) => !!el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || (el as HTMLElement).isContentEditable);
      const sync = () => setTyping(isBox(document.activeElement));
      document.addEventListener('focusin', sync);
      document.addEventListener('focusout', sync);
      sync();
      return () => { document.removeEventListener('focusin', sync); document.removeEventListener('focusout', sync); };
    }
    const a = Keyboard.addListener('keyboardDidShow', () => setTyping(true));
    const b = Keyboard.addListener('keyboardDidHide', () => setTyping(false));
    return () => { a.remove(); b.remove(); };
  }, []);
  return typing;
}

export default function Everywhere() {
  const { on, content } = useContent();
  const prefs = useEverywhere();
  const dark = useDark();
  const still = useReducedMotion();
  const path = usePathname();
  const typing = useTyping();
  const playing = useListen().phase === 'playing';
  const lines = useMemo(() => cleanRows((content as any).affirm_lines), [content]);
  const pool = useMemo(() => linesFor(lines, prefs.category, prefs.unticked), [lines, prefs.category, prefs.unticked]);
  const run = mayRun(on('affirm_everywhere'), prefs);
  const size = clampSize(prefs.size);
  const voiceFeature = on('bg_voice');

  const [shown, setShown] = useState<{ line: EverywhereLine; top: number; left: number } | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  // The latest screen facts, read by the timer without restarting it.
  const here = useRef({ path, typing, playing });
  here.current = { path, typing, playing };
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;

  useEffect(() => {
    if (!run || !pool.length) { setShown(null); return; }
    const plan = { ...planFor(prefs.speed, prefs.intervalSec), peak: clampOpacity(prefs.opacity) };
    const limiter = createLimiter();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let anim: Animated.CompositeAnimation | undefined;
    let last: string | null = null;
    let live = true;
    const next = () => {
      if (!live) return;
      // While the background voice runs, lines change on the same time slots as the voice, so both show the same line.
      const s = getSession();
      const synced = voiceFeature && s.running;
      timer = setTimeout(tick, synced ? Math.max(plan.gap / 2, s.startedAt + (slotOf(Date.now(), s.startedAt, plan.gap) + 1) * plan.gap - Date.now()) : plan.gap);
    };
    const tick = () => {
      if (!live) return;
      if (!mayShowHere(prefsRef.current, here.current) || !limiter.allow(Date.now())) { next(); return; }
      const s = getSession();
      const line = voiceFeature && s.running ? lineForSlot(pool, s.seed, slotOf(Date.now(), s.startedAt, plan.gap)) : pickLine(pool, last, Math.random());
      if (!line) { next(); return; }
      last = line.id;
      const p = placeFor(Math.random(), Math.random(), prefsRef.current.position);
      setShown({ line, top: p.top, left: p.left });
      if (still) {
        // Reduced motion: one steady faint line, no fade, replaced slowly.
        opacity.setValue(plan.peak);
        timer = setTimeout(() => { opacity.setValue(0); setShown(null); next(); }, plan.total);
        return;
      }
      opacity.setValue(0);
      anim = Animated.sequence([
        Animated.timing(opacity, { toValue: plan.peak, duration: plan.fade, easing: Easing.inOut(Easing.quad), useNativeDriver: useNative }),
        Animated.delay(plan.hold),
        Animated.timing(opacity, { toValue: 0, duration: plan.fade, easing: Easing.inOut(Easing.quad), useNativeDriver: useNative }),
      ]);
      anim.start(({ finished }) => { if (finished && live) { setShown(null); next(); } });
    };
    next();
    return () => { live = false; if (timer) clearTimeout(timer); anim?.stop(); opacity.setValue(0); setShown(null); };
  }, [run, pool, prefs.speed, prefs.intervalSec, prefs.opacity, prefs.position, voiceFeature, still, opacity]);

  // Hide at once when the screen no longer allows it (a reader opened, a box focused, audio started).
  const blocked = !mayShowHere(prefs, { path, typing, playing });
  if (!run || !shown || blocked) return null;
  const web = Platform.OS === 'web' ? ({ 'aria-hidden': true } as object) : {};
  return (
    <Animated.Text
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      {...web}
      numberOfLines={2}
      style={[styles.word, { top: `${shown.top}%`, left: `${shown.left}%`, opacity, color: colourFor(prefs.colour, dark), fontSize: size, lineHeight: GURMUKHI_LINE(size) }]}
    >
      {shown.line.text}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  word: { position: 'absolute', maxWidth: '60%', fontFamily: fonts.body, fontSize: 22, lineHeight: GURMUKHI_LINE(22) },
});
