// Start here: the pieces of a tutor step. A drawn keyboard (not for playing) that lights the keys a step is about,
// a drawn harmonium whose parts can be tapped, the bellows pad, the tick list, Listen, and the words boxes.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Platform, Pressable, Text, View, type GestureResponderEvent } from 'react-native';
import { router } from 'expo-router';
import { fonts, GURMUKHI_LINE, MIN_TOUCH, radius, type, useTheme, typo } from '@/ui';
import { Icon } from '@/art/Icon';
import type { Experience } from '@/learn/logic';
import * as audio from './audio';
import { PA_REVIEW, PARTS, type PartId, type Term } from './course';
import { useHarmonium } from './hooks';
import { KEY_COLORS } from './Keyboard';
import { webSlideProps } from './webKeys';
import { blackKeyNames, drawnName, drawRange, isBlack, MIDDLE_SA, midiOf, parseSargam, schedule } from './logic';
import { useChrome } from '@/chrome/useChrome';
import { keyFace, useKeyLabel, useSur } from './useSay';
import { useLesson } from './useLesson';
import { DEBUG } from '@/debug';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';

// Big text for a complete beginner: everything here starts larger than the rest of the app.
export const big = (x: Experience, n: number) => Math.round(n * Math.min(x.textScale, 1.45));

// ---------- Listen: the app plays a little sargam and lights each key as it sounds ----------
export function useDemo() {
  const { state } = useHarmonium();
  const shift = useRef(state.settings.shift);
  shift.current = state.settings.shift;
  const volume = useRef(state.settings.volume);
  volume.current = state.settings.volume;
  const [now, setNow] = useState<number[] | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const sounding = useRef(new Set<number>());
  const stop = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    for (const m of sounding.current) audio.noteOff(m);
    sounding.current.clear();
    setNow(null);
  }, []);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => { if (st !== 'active') stop(); });
    return () => { sub.remove(); stop(); };
  }, [stop]);
  const play = useCallback((notation: string, bpm: number) => {
    stop();
    const p = parseSargam(notation);
    const sch = schedule(p.events, bpm);
    const lead = 250;
    sch.forEach((ev) => {
      timers.current.push(setTimeout(() => {
        setNow(ev.keys);
        for (const k of ev.keys) { const m = midiOf(k, shift.current); sounding.current.add(m); audio.noteOn(m, volume.current); }
      }, lead + ev.start));
      timers.current.push(setTimeout(() => {
        for (const k of ev.keys) { const m = midiOf(k, shift.current); sounding.current.delete(m); audio.noteOff(m); }
      }, lead + ev.start + ev.dur * 0.9));
    });
    const end = sch.length ? sch[sch.length - 1].start + sch[sch.length - 1].dur : 0;
    timers.current.push(setTimeout(() => setNow(null), lead + end + 200));
    setNow([]);
  }, [stop]);
  return { play, stop, now, playing: now !== null };
}

// ---------- the drawn keyboard ----------
// Whole octaves from Sa. Lit keys are soft gold with their name; the key sounding during Listen is navy.
const NOW = KEY_COLORS.inkOnWhite;
const dot = (color: string) => <View style={{ width: 5, height: 5, borderRadius: radius.round, backgroundColor: color }} />;
// The black-keys line, larger with the text size: the size and the line height grow together, so a Gurmukhi or Hindi
// line (feat_chrome_i18n) keeps the room typo() gives it for its vowel signs.
const blackKeysLine = (text: string, k: number) => { const s = typo('small', text); return { ...s, fontSize: (s.fontSize ?? 14) * k, lineHeight: (s.lineHeight ?? 20) * k }; };

export function KeyDrawing({ keys, now, x }: { keys: number[]; now: number[] | null; x: Experience }) {
  const t = useTheme();
  const ct = useChrome();
  const sur = useSur();
  const [w, setW] = useState(0);
  const { from, to } = useMemo(() => drawRange([...keys, ...(now ?? [])]), [keys, now]);
  const list = useMemo(() => Array.from({ length: to - from + 1 }, (_, i) => from + i), [from, to]);
  const whites = list.filter((k) => !isBlack(k));
  const whiteW = w / Math.max(1, whites.length);
  const h = Math.round(Math.min(170, Math.max(110, whiteW * 3.4)) * Math.min(x.textScale, 1.2));
  const lit = (k: number) => keys.includes(k);
  const on = (k: number) => !!now && now.includes(k);
  const names = keys.map(drawnName).join(', ');
  let white = 0;
  const rects = list.map((k) => {
    const black = isBlack(k);
    const left = black ? white * whiteW - (whiteW * 0.6) / 2 : (white++) * whiteW;
    return { k, black, left };
  });
  const keyLabel = useKeyLabel();
  const label = (k: number, black: boolean) => {
    const l = keyLabel(k, 'sargam', 0);
    const ink = on(k) ? KEY_COLORS.inkOnBlack : KEY_COLORS.litInk;
    // The word only where it fits on the key; the caption under the drawing names every lit black key in full.
    const word = black && whiteW * 0.6 >= 40 ? l.mark : '';
    return (
      <>
      {/* As on the playable keyboard and in the notation key: a dot above for the high octave (two for the top one),
          a short line above for tivra Ma, a dot below for the low octave. */}
      {l.octave === 'taar' || l.octave === 'ati-taar' ? <View style={{ flexDirection: 'row', gap: 2, marginBottom: 2 }}>{dot(ink)}{l.octave === 'ati-taar' ? dot(ink) : null}</View> : null}
      {l.tivra ? <View style={{ width: 2, height: 6, backgroundColor: ink, marginBottom: 2 }} /> : null}
      {word ? <Text allowFontScaling={false} numberOfLines={1} style={[keyFace(word, 12), { color: ink }]}>{word}</Text> : null}
      <Text allowFontScaling={false} numberOfLines={1}
        style={[keyFace(l.text, Math.max(10, Math.min(black ? 13 : 17, whiteW * (black ? 0.32 : 0.42)))), { color: ink, textDecorationLine: l.komal ? 'underline' : 'none' }]}>
        {l.text}
      </Text>
      {l.octave === 'mandra' ? <View style={{ marginTop: 2 }}>{dot(ink)}</View> : null}
      </>
    );
  };
  const blacks = blackKeyNames(keys);
  return (
    <>
    <View
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      accessible
      accessibilityRole="image"
      accessibilityLabel={keys.length ? ct('Drawing of the keyboard. The keys for this step are lit: {names}.', { names: sur(names) }) : ct('Drawing of the keyboard.')}
      style={{ height: h, borderRadius: radius.chip, backgroundColor: KEY_COLORS.black, overflow: 'hidden', marginVertical: 10 }}
    >
      {w ? rects.filter((r) => !r.black).map((r) => (
        <View key={r.k} style={{ position: 'absolute', left: r.left, top: 0, width: whiteW, height: h, borderWidth: 1, borderColor: KEY_COLORS.edge, borderBottomLeftRadius: radius.mark, borderBottomRightRadius: radius.mark, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 8, backgroundColor: on(r.k) ? NOW : lit(r.k) ? KEY_COLORS.lit : KEY_COLORS.white }}>
          {r.k === MIDDLE_SA ? <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 6, backgroundColor: KEY_COLORS.sa }} /> : null}
          {lit(r.k) || on(r.k) ? label(r.k, false) : null}
        </View>
      )) : null}
      {w ? rects.filter((r) => r.black).map((r) => (
        <View key={r.k} style={{ position: 'absolute', left: r.left, top: 0, width: whiteW * 0.6, height: h * 0.58, borderBottomLeftRadius: radius.mark, borderBottomRightRadius: radius.mark, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 6, backgroundColor: on(r.k) ? NOW : lit(r.k) ? KEY_COLORS.lit : KEY_COLORS.black, borderWidth: on(r.k) ? 3 : lit(r.k) ? 2 : 0, borderColor: on(r.k) ? KEY_COLORS.lit : KEY_COLORS.black }}>
          {lit(r.k) || on(r.k) ? label(r.k, true) : null}
        </View>
      )) : null}
    </View>
    {blacks.length ? (
      <Text importantForAccessibility="no" accessibilityElementsHidden style={[blackKeysLine(ct('Black keys here: {names}', { names: sur(blacks.join(', ')) }), Math.min(x.textScale, 1.3)), { color: t.sub, marginTop: -4, marginBottom: 6 }]}>
        {ct('Black keys here: {names}', { names: sur(blacks.join(', ')) })}
      </Text>
    ) : null}
    </>
  );
}

// ---------- the drawn harmonium: four parts that can glow and be tapped ----------
// In the illustration style (DESIGN.md): fine lines and a soft gold wash, in the theme's art colours.
export function HarmoniumDrawing({ glow, done, onTap, x }: { glow: PartId | null; done: PartId[]; onTap?: (p: PartId) => void; x: Experience }) {
  const ct = useChrome();
  const t = useTheme();
  const part = (id: PartId, style: object, children: React.ReactNode) => {
    const g = glow === id, d = done.includes(id);
    const label = ct(PARTS.find((p) => p.id === id)?.label ?? id);
    return (
      <Pressable
        onPress={onTap ? () => onTap(id) : undefined}
        disabled={!onTap}
        accessibilityRole={onTap ? 'button' : undefined}
        accessibilityLabel={g ? ct('{label}, glowing: tap it', { label }) : d ? ct('{label}, found', { label }) : label}
        style={({ pressed }) => [{ borderRadius: radius.chip, borderWidth: g ? 4 : 1, borderColor: g ? t.ink : t.artLine, backgroundColor: g ? t.artFill2 : t.card, opacity: pressed ? 0.8 : 1, minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }, style]}
      >
        {children}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
          {d ? <Icon name="checkmark" size={16} color={t.ink} /> : null}
          <Text style={[typo('bodyStrong', label, big(x, 15)), { color: t.ink }]}>{label}</Text>
        </View>
      </Pressable>
    );
  };
  const reed = (key: number, w: number, h: number) => <View key={key} style={{ width: w, height: h, borderRadius: w / 2, borderWidth: 1, borderColor: t.artLine }} />;
  return (
    <View style={{ borderRadius: radius.card, backgroundColor: t.artFill, borderWidth: 1, borderColor: t.artLine, padding: 10, gap: 8, marginVertical: 10 }}>
      {part('bellows', { paddingVertical: 8 }, (
        <View style={{ flexDirection: 'row', gap: 6 }}>{Array.from({ length: 10 }, (_, i) => reed(i, 5, 22))}</View>
      ))}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {part('stops', { flex: 3, paddingVertical: 6 }, (
          <View style={{ flexDirection: 'row', gap: 8 }}>{Array.from({ length: 4 }, (_, i) => reed(i, 14, 14))}</View>
        ))}
        {part('drone', { flex: 2, paddingVertical: 6 }, (
          <View style={{ flexDirection: 'row', gap: 8 }}>{Array.from({ length: 2 }, (_, i) => <View key={i} style={{ width: 14, height: 14, borderRadius: radius.round, borderWidth: 1, borderColor: t.artLine, backgroundColor: KEY_COLORS.lit }} />)}</View>
        ))}
      </View>
      {part('keys', { paddingVertical: 6 }, (
        <View style={{ flexDirection: 'row' }}>{Array.from({ length: 10 }, (_, i) => <View key={i} style={{ width: 18, height: 30, backgroundColor: KEY_COLORS.white, borderWidth: 1, borderColor: KEY_COLORS.edge, borderBottomLeftRadius: radius.mark, borderBottomRightRadius: radius.mark }} />)}</View>
      ))}
    </View>
  );
}

// ---------- the bellows pad: each slide across is one stroke ----------
export function PumpPad({ count, total, onStroke, x }: { count: number; total: number; onStroke: () => void; x: Experience }) {
  const ct = useChrome();
  const strokes = ct('{n} of {total} strokes', { n: Math.min(count, total), total });
  const t = useTheme();
  const start = useRef(0);
  const last = useRef(0);
  const [pos, setPos] = useState(0);
  const width = useRef(1);
  const web = Platform.OS === 'web' ? webSlideProps(onStroke, onStroke) : null;
  // A slide of a fifth of the pad or more is a stroke; a tap is not, so the hint can say to slide.
  const end = () => { if (Math.abs(last.current - start.current) / width.current >= 0.2) onStroke(); setPos(0); };
  return (
    <View>
      <View
        {...web}
        onLayout={(e) => { width.current = Math.max(1, e.nativeEvent.layout.width); }}
        onStartShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={(e) => { start.current = last.current = e.nativeEvent.locationX; setPos(last.current / width.current); }}
        onResponderMove={(e) => { last.current = e.nativeEvent.locationX; setPos(Math.max(0, Math.min(1, last.current / width.current))); }}
        onResponderRelease={end}
        onResponderTerminate={end}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={ct('Bellows pad. Stroke {n} of {total}. Slide across to pump.', { n: Math.min(count + 1, total), total })}
        accessibilityActions={[{ name: 'increment' }, { name: 'activate' }]}
        onAccessibilityAction={() => onStroke()}
        style={[{ height: 96, borderRadius: radius.card, borderWidth: 4, borderColor: count < total ? t.accent : t.line, backgroundColor: t.sand, overflow: 'hidden', justifyContent: 'center' }, web?.style]}
      >
        <View pointerEvents="none" style={{ flexDirection: 'row', justifyContent: 'space-evenly' }}>
          {Array.from({ length: 12 }, (_, i) => <View key={i} style={{ width: 3, height: 56, backgroundColor: t.ink, opacity: 0.25 }} />)}
        </View>
        <View pointerEvents="none" style={{ position: 'absolute', left: `${Math.round(pos * 90)}%`, top: 18, width: 56, height: 56, borderRadius: radius.round, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="swap-horizontal" size={26} color={t.onAccent} />
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, justifyContent: 'center' }}>
        {Array.from({ length: total }, (_, i) => <View key={i} style={{ width: 22, height: 22, borderRadius: radius.round, backgroundColor: i < count ? t.ink : t.track }} />)}
      </View>
      <Text style={[typo('bodyStrong', strokes, big(x, 17)), { color: t.ink, textAlign: 'center', marginTop: 6 }]}>{strokes}</Text>
    </View>
  );
}

// ---------- the tick list: the next line glows ----------
export function CheckList({ checks, at, onTap, x }: { checks: string[]; at: number; onTap: (i: number) => void; x: Experience }) {
  const t = useTheme();
  return (
    <View style={{ gap: 10 }}>
      {checks.map((c, i) => {
        const done = i < at, glow = i === at;
        return (
          <Pressable key={i} onPress={() => onTap(i)} accessibilityRole="checkbox" accessibilityState={{ checked: done }} aria-checked={done} accessibilityLabel={c}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, padding: 12, borderRadius: radius.card, borderWidth: glow ? 4 : 1, borderColor: glow ? t.accent : t.line, backgroundColor: done ? t.mint : t.card, opacity: pressed ? 0.85 : 1 })}>
            <Icon name={done ? 'checkbox' : 'square-outline'} size={30} color={t.ink} />
            <Text style={[typo('body', c, big(x, 18), big(x, 25)), { flex: 1, color: t.ink }]}>{c}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// ---------- taal: clap, wave or finger tap on each beat (feat_harmonium_course_v2) ----------
// The beats of the cycle are drawn in a row, the current one glowing, with what the hands do on it. Three big
// buttons do the clap (tali), the wave (khali) and the finger tap. The step checks the order and that the beats are even.
type Beat = 'clap' | 'wave' | 'tap';
// A browser counts the clicks of a finger or a mouse; the click of a screen reader or of the computer's keys counts none.
const pressedByHand = (e: GestureResponderEvent) => Platform.OS !== 'web' || ((e.nativeEvent as unknown as { detail?: number }).detail ?? 0) > 0;
const BEAT_LABEL: Record<Beat, string> = { clap: 'Clap', wave: 'Wave', tap: 'Tap' };
export function TaalPad({ beats, at, perCycle, onBeat, x }: { beats: Beat[]; at: number; perCycle: number; onBeat: (b: Beat, byHand: boolean) => void; x: Experience }) {
  const ct = useChrome();
  const t = useTheme();
  const per = Math.max(1, Math.round(perCycle) || beats.length);
  const cycle = Math.min(Math.floor(at / per), Math.max(0, Math.ceil(beats.length / per) - 1));
  const round = ct('Round {n} of {total}', { n: cycle + 1, total: Math.max(1, Math.ceil(beats.length / per)) });
  const row = beats.slice(cycle * per, cycle * per + per);
  const btn = (b: Beat, icon: 'hand-left' | 'hand-right-outline' | 'ellipse-outline', words: string) => (
    <Pressable key={b} onPress={(e) => onBeat(b, pressedByHand(e))} accessibilityRole="button" accessibilityLabel={ct(words)}
      style={({ pressed }) => ({ flex: 1, minHeight: 72, borderRadius: radius.card, borderWidth: x.highContrast ? 2 : 1, borderColor: t.line, backgroundColor: pressed ? t.sand : t.card, alignItems: 'center', justifyContent: 'center', gap: 4, padding: 8 })}>
      <Icon name={icon} size={28} color={t.ink} />
      <Text style={[typo('bodyStrong', ct(BEAT_LABEL[b]), big(x, 16)), { color: t.ink }]}>{ct(BEAT_LABEL[b])}</Text>
    </Pressable>
  );
  return (
    <View style={{ gap: 12 }}>
      <Text style={[typo('small', round, big(x, 14)), { color: t.sub }]}>{round}</Text>
      <View accessibilityRole="list" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {row.map((b, i) => {
          const n = cycle * per + i, done = n < at, glow = n === at;
          return (
            <View key={i} accessible accessibilityLabel={[ct('Beat {n}: {name}', { n: i + 1, name: ct(BEAT_LABEL[b]) }), i === 0 ? ct('the sam') : '', done ? ct('done') : glow ? ct('next') : ''].filter(Boolean).join(', ')}
              style={{ width: 52, minHeight: 60, borderRadius: radius.card, borderWidth: glow ? 4 : 1, borderColor: glow ? t.accent : t.line, backgroundColor: done ? t.mint : t.card, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={[type.bodyStrong, { color: t.ink, fontSize: big(x, 17) }]}>{i + 1}</Text>
              <Text style={[typo('small', ct(BEAT_LABEL[b]), big(x, 12)), { color: t.ink }]}>{ct(BEAT_LABEL[b])}</Text>
            </View>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {btn('clap', 'hand-left', 'Clap (tali)')}
        {btn('wave', 'hand-right-outline', 'Wave (khali)')}
        {btn('tap', 'ellipse-outline', 'Finger tap')}
      </View>
    </View>
  );
}

// ---------- words ----------
// Gurmukhi is always shown with its review state until a Punjabi speaker has checked it.
export function Gurmukhi({ text, x }: { text: string; x: Experience }) {
  const hideDev = useHideDevNotes();
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
      <Text style={{ fontFamily: fonts.gurmukhi, color: t.ink, fontSize: big(x, 22), lineHeight: GURMUKHI_LINE(big(x, 22)) }}>{text}</Text>
      {(DEBUG && !hideDev) ? <Text style={[type.small, { color: t.sub, fontSize: big(x, 12) }]}>{`Punjabi: ${PA_REVIEW}`}</Text> : null}
    </View>
  );
}
// A glossary word's Gurmukhi beside it: for the English page only (the word itself is in Punjabi or Hindi on the others).
export const termPa = (g: Term, shown: string) => (g.pa && !/[\u0900-\u097F\u0A00-\u0A7F]/.test(shown) ? g.pa : null);
export function WordsBox({ title, terms, x, link }: { title: string; terms: Term[]; x: Experience; link?: boolean }) {
  const ct = useChrome();
  const L = useLesson();
  const hideDev = useHideDevNotes();
  const t = useTheme();
  if (!terms.length && !link) return null;
  return (
    <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 14, marginTop: 12 }}>
      <Text accessibilityRole="header" style={[typo('bodyStrong', title, big(x, 16)), { color: t.ink }]}>{title}</Text>
      {terms.map((g) => {
        const term = L.line(g.term), plain = L.line(g.plain), pa = termPa(g, term);
        return (
          <View key={g.id} style={{ marginTop: 8 }}>
            <Text style={[pa ? { ...typo('bodyStrong', term, big(x, 18)), lineHeight: GURMUKHI_LINE(big(x, 18)) } : typo('bodyStrong', term, big(x, 18)), { color: t.ink }]}>{term}{pa ? <Text style={{ fontFamily: fonts.gurmukhi }}>{`  ${pa}`}</Text> : null}</Text>
            <Text style={[typo('body', plain, big(x, 17), big(x, 24)), { color: t.ink }]}>{plain}</Text>
          </View>
        );
      })}
      {link ? (
        <Pressable onPress={() => router.push('/harmonium/glossary')} accessibilityRole="button" style={{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
          <Icon name="book" size={20} color={t.ink} />
          <Text style={[typo('bodyStrong', ct('All the words, in plain English'), big(x, 16)), { color: t.ink, flexShrink: 1 }]}>{ct('All the words, in plain English')}</Text>
        </Pressable>
      ) : null}
      {(DEBUG && !hideDev) && terms.some((g) => g.pa) ? <Text style={[type.small, { color: t.sub, marginTop: 6, fontSize: big(x, 12) }]}>{`Punjabi words: ${PA_REVIEW}.`}</Text> : null}
    </View>
  );
}
