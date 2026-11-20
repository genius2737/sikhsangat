import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Pressable, ScrollView, Text, View, type LayoutChangeEvent } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from './store';
import { FONT_STEP, MAX_FONT, MIN_FONT, clampFont } from './settings';
import { Button, Pill, fonts, type, useTheme } from './ui';
import type { Verse } from './api/banidb';
import { SPEEDS, SPEED_LABELS, markFinished, savePosition, setSpeed, useReaderState } from './readerState';
import { atEnd, offsetFor, positionAt, type VerseBox } from './reader/position';
import { ReaderAudioBar, useReaderAudio } from './library/ReaderAudio';
import { verseWords } from './library/wordsync';
import { useFollowAlong } from './paath/hooks';
import { FollowBar } from './paath/components';

// A spot to scroll back to: a verse and how far into it, or a raw offset saved by older builds in the main store.
type Target = { verse: number; ratio: number } | { y: number };

// While audio plays the sung verse is kept in view; a hand scroll pauses that for this long.
const USER_SCROLL_PAUSE_MS = 5000;

// `header` renders above the first verse and scrolls with the text (e.g. the Hukamnama date and Ang).
// `baniId` (BaniDB) offers a Library recording of the bani, when there is one with word timings, lit word by word.
export function Reader({ id, load, header, baniId }: { id: string; load: () => Promise<Verse[]>; header?: React.ReactNode; baniId?: number }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { state, setSetting, markRead, toggleFav, isFav } = useApp();
  const rs = useReaderState();
  const s = state.settings;
  const [verses, setVerses] = useState<Verse[] | null>(null);
  const [err, setErr] = useState('');
  const [auto, setAuto] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<ScrollView>(null);
  const y = useRef(0);
  const view = useRef({ h: 0, content: 0 });
  const boxes = useRef<(VerseBox | undefined)[]>([]);
  // While `target` is set, layout changes scroll back to it. It clears once layout settles or the reader scrolls.
  const target = useRef<Target | null>(null);
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const restored = useRef(false);
  const finished = useRef(false);
  const saved = isFav(id);
  const speed = rs.state.speed;
  const audio = useReaderAudio(baniId ?? null, verses);
  // Paath audio (feat_paath_audio): Follow along lights one line at a time; word sync (above) wins where it exists.
  const lines = useMemo(() => verses?.map((v) => v.gurmukhi) ?? null, [verses]);
  const fa = useFollowAlong(baniId, lines, audio.tracks.length > 0);
  // Scrolls the reader makes itself (restoring, auto-scroll, following the audio) are not the listener's hand.
  const ownUntil = useRef(0);
  const userAt = useRef(0);
  const resume = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [follow, setFollow] = useState(0);
  const scrollOwn = (to: number, animated = false) => {
    ownUntil.current = Date.now() + (animated ? 800 : 250);
    ref.current?.scrollTo({ y: to, animated });
    y.current = to;
  };
  // A hand scroll pauses following; it catches up once the pause is over.
  const byHand = () => {
    userAt.current = Date.now();
    if (resume.current) clearTimeout(resume.current);
    resume.current = setTimeout(() => setFollow((n) => n + 1), USER_SCROLL_PAUSE_MS + 50);
  };

  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    setVerses(null); setErr('');
    boxes.current = []; restored.current = false; finished.current = false; target.current = null;
    load().then((v) => alive && setVerses(v)).catch(() => alive && setErr('Could not load. Check your connection and try again.'));
    return () => { alive = false; };
  }, [id, attempt]);

  const apply = () => {
    const p = target.current;
    if (!p) return;
    const off = 'y' in p ? p.y : offsetFor(boxes.current, p);
    if (off == null) return;
    scrollOwn(off);
    if (settle.current) clearTimeout(settle.current);
    settle.current = setTimeout(() => { target.current = null; }, 800);
  };

  const aimAt = (p: Target | null) => { target.current = p; apply(); };

  // Once the text and the saved positions are both loaded, go back to where this bani was left.
  useEffect(() => {
    if (!verses?.length || !rs.ready || restored.current) return;
    restored.current = true;
    markRead(id);
    const p = rs.state.pos[id];
    if (p) aimAt(p.done ? null : { verse: Math.min(p.verse, verses.length - 1), ratio: p.ratio });
    else if (state.progress[id]) aimAt({ y: state.progress[id] });
  }, [verses, rs.ready]);

  // Keep the same verse on screen when text size or the English / Roman / Larivaar toggles change the layout.
  useEffect(() => {
    if (restored.current && verses?.length && !target.current) aimAt(positionAt(boxes.current, y.current));
  }, [s.fontSize, s.english, s.translit, s.larivaar]);

  const persist = () => {
    if (!restored.current || !verses?.length || target.current) return;
    if (atEnd(y.current, view.current.h, view.current.content)) {
      if (!finished.current) markFinished(id);
      finished.current = true;
    } else {
      finished.current = false;
      savePosition(id, { ...positionAt(boxes.current, y.current), y: Math.round(y.current), of: verses.length });
    }
    markRead(id);
  };
  const persistRef = useRef(persist);
  persistRef.current = persist;

  // Save when leaving the screen or the app, which a scroll-end event doesn't cover (e.g. during auto-scroll).
  useEffect(() => {
    const sub = AppState.addEventListener('change', (a) => { if (a !== 'active') persistRef.current(); });
    return () => { sub.remove(); persistRef.current(); if (settle.current) clearTimeout(settle.current); if (resume.current) clearTimeout(resume.current); };
  }, []);

  useEffect(() => {
    if (!auto) return;
    target.current = null;
    const h = setInterval(() => {
      const max = view.current.content - view.current.h;
      scrollOwn(Math.min(y.current + speed, Math.max(0, max)));
      if (max > 0 && y.current >= max) setAuto(false);
    }, 40);
    return () => { clearInterval(h); persistRef.current(); };
  }, [auto, speed]);

  // Auto-scroll and the audio would pull the text two ways; playing turns auto-scroll off.
  useEffect(() => { if (audio.playing) setAuto(false); }, [audio.playing]);
  // Follow along moves the text itself, so it turns auto-scroll off too; and auto-scroll pauses Follow along.
  useEffect(() => { if (fa.running) setAuto(false); }, [fa.running]);
  useEffect(() => { if (auto && fa.running) fa.toggle(); }, [auto]);
  // Keep the followed line in view, the same way as the sung verse (a hand scroll pauses it for a moment).
  useEffect(() => {
    if (!fa.running || fa.line < 0 || target.current) return;
    if (Date.now() - userAt.current < USER_SCROLL_PAUSE_MS) return;
    const b = boxes.current[fa.line], h = view.current.h;
    if (!b || !h) return;
    if (b.y >= y.current + h * 0.08 && b.y + Math.min(b.h, h * 0.4) <= y.current + h * 0.7) return;
    scrollOwn(Math.max(0, Math.min(b.y - h * 0.25, view.current.content - h)), true);
  }, [fa.line, fa.running, follow]);

  // Keep the sung verse in view: when it leaves the upper part of the screen, bring it to a quarter from the top.
  useEffect(() => {
    if (!audio.playing || auto || audio.focus < 0 || target.current) return;
    if (Date.now() - userAt.current < USER_SCROLL_PAUSE_MS) return;
    const b = boxes.current[audio.focus], h = view.current.h;
    if (!b || !h) return;
    if (b.y >= y.current + h * 0.08 && b.y + Math.min(b.h, h * 0.4) <= y.current + h * 0.7) return;
    scrollOwn(Math.max(0, Math.min(b.y - h * 0.25, view.current.content - h)), true);
  }, [audio.focus, audio.playing, auto, follow]);

  const copy = async (v: Verse) => {
    const text = [s.larivaar ? v.gurmukhi.replace(/\s+/g, '') : v.gurmukhi, s.translit ? v.translit : '', s.english ? v.english : ''].filter(Boolean).join('\n');
    try {
      await Clipboard.setStringAsync(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  // Stable for the memoised verse rows; they call the latest closures through these refs.
  const layoutRef = useRef((_i: number, _e: LayoutChangeEvent) => {});
  layoutRef.current = (i, e) => {
    const { y: top, height } = e.nativeEvent.layout;
    boxes.current[i] = { y: top, h: height };
    const p = target.current;
    if (p && 'verse' in p && p.verse === i) apply();
  };
  const onVerseLayout = useCallback((i: number, e: LayoutChangeEvent) => layoutRef.current(i, e), []);
  const copyRef = useRef(copy);
  copyRef.current = copy;
  const onCopy = useCallback((v: Verse) => { copyRef.current(v); }, []);

  const speedIdx = Math.max(0, SPEEDS.indexOf(speed as (typeof SPEEDS)[number]));

  return (
    <View style={{ flex: 1, backgroundColor: t.reader }}>
      <View style={{ borderBottomWidth: 1, borderBottomColor: t.line, backgroundColor: t.bg }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingVertical: 10 }}>
          <Pill label="A−" accessibilityLabel={`Smaller text, now ${s.fontSize}`} disabled={s.fontSize <= MIN_FONT} onPress={() => setSetting('fontSize', clampFont(s.fontSize - FONT_STEP))} />
          <Pill label="A+" accessibilityLabel={`Larger text, now ${s.fontSize}`} disabled={s.fontSize >= MAX_FONT} onPress={() => setSetting('fontSize', clampFont(s.fontSize + FONT_STEP))} />
          {/* A tick as well as the fill, so on and off don't rely on colour alone. */}
          <Pill label="English" icon={s.english ? 'checkmark' : undefined} active={s.english} onPress={() => setSetting('english', !s.english)} />
          <Pill label="Roman" icon={s.translit ? 'checkmark' : undefined} active={s.translit} onPress={() => setSetting('translit', !s.translit)} />
          <Pill label="Larivaar" icon={s.larivaar ? 'checkmark' : undefined} active={s.larivaar} onPress={() => setSetting('larivaar', !s.larivaar)} />
          <Pill
            label={`Speed: ${SPEED_LABELS[speedIdx]}`}
            accessibilityLabel={`Auto-scroll speed ${SPEED_LABELS[speedIdx]}. Tap to change.`}
            onPress={() => setSpeed(SPEEDS[(speedIdx + 1) % SPEEDS.length])}
          />
        </ScrollView>
      </View>
      {err ? <View style={{ padding: 20 }} accessibilityLiveRegion="polite"><Text style={[type.body, { color: t.ink, marginBottom: 12 }]}>{err}</Text><Button title="Retry" onPress={() => setAttempt((n) => n + 1)} /></View> : null}
      {!verses && !err ? <ActivityIndicator style={{ marginTop: 40 }} color={t.icon} accessibilityLabel="Loading" /> : null}
      <ScrollView
        ref={ref}
        scrollEventThrottle={100}
        onLayout={(e) => { view.current.h = e.nativeEvent.layout.height; }}
        onContentSizeChange={(_, h) => { view.current.content = h; apply(); }}
        onScroll={(e) => { y.current = e.nativeEvent.contentOffset.y; if (Date.now() > ownUntil.current) byHand(); }}
        onScrollBeginDrag={() => { target.current = null; setAuto(false); byHand(); }}
        onScrollEndDrag={persist}
        onMomentumScrollEnd={persist}
        contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 20, paddingBottom: 40 }}
      >
        {verses && header ? header : null}
        {verses?.length === 0 ? <Text style={[type.body, { color: t.sub }]}>No text returned.</Text> : null}
        {verses?.map((v, i) => (
          <VerseRow
            key={v.id}
            v={v}
            i={i}
            word={audio.word && audio.word[0] === i ? audio.word[1] : -1}
            followed={fa.line === i}
            fontSize={s.fontSize}
            english={s.english}
            translit={s.translit}
            larivaar={s.larivaar}
            onLayoutAt={onVerseLayout}
            onCopy={onCopy}
          />
        ))}
        {verses?.length ? <Text style={[type.small, { color: t.sub, marginTop: 20 }]}>Text courtesy of BaniDB (banidb.com).</Text> : null}
      </ScrollView>
      {copied ? (
        <View pointerEvents="none" accessibilityLiveRegion="polite" style={{ position: 'absolute', alignSelf: 'center', bottom: Math.max(insets.bottom, 10) + 70, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999, backgroundColor: t.navy }}>
          <Text style={[type.label, { color: t.onNavy }]}>Verse copied</Text>
        </View>
      ) : null}
      <FollowBar fa={fa} />
      <ReaderAudioBar audio={audio} onPlay={() => { userAt.current = 0; setAuto(false); }} />
      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 10), borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.bg }}>
        <BarButton icon={auto ? 'pause' : 'play'} label={auto ? 'Stop scroll' : 'Auto-scroll'} active={auto} onPress={() => setAuto(!auto)} />
        <BarButton icon={saved ? 'bookmark' : 'bookmark-outline'} label={saved ? 'Saved' : 'Save'} active={saved} onPress={() => toggleFav(id)} />
      </View>
    </View>
  );
}

// One verse. Memoised: while audio plays only the verse with the lit word (and the one it left) re-renders.
// `word` indexes the verse's words as split by verseWords; the lit word gets the marigold fill, in larivaar too.
// `followed`: the line Follow along (Paath audio) has reached, marked with a marigold bar and a light fill.
const VerseRow = memo(function VerseRow({ v, i, word, followed, fontSize, english, translit, larivaar, onLayoutAt, onCopy }: {
  v: Verse; i: number; word: number; followed?: boolean; fontSize: number; english: boolean; translit: boolean; larivaar: boolean;
  onLayoutAt: (i: number, e: LayoutChangeEvent) => void; onCopy: (v: Verse) => void;
}) {
  const t = useTheme();
  const sub = Math.max(14, fontSize * 0.6);
  const shown = v.gurmukhi.split(/\s+/).filter(Boolean);
  // Only when the displayed words line up one to one with the matched words; otherwise nothing is lit.
  const lit = word >= 0 && word < shown.length && shown.length === verseWords(v.gurmukhi).length ? word : -1;
  return (
    <Pressable
      style={followed
        ? { marginBottom: 24, marginHorizontal: -12, paddingHorizontal: 8, paddingVertical: 6, borderLeftWidth: 4, borderLeftColor: t.accent, borderRadius: 8, backgroundColor: t.card }
        : { marginBottom: 24 }}
      accessibilityState={followed ? { selected: true } : undefined}
      onLongPress={() => onCopy(v)}
      accessibilityHint="Long press to copy this verse"
      onLayout={(e) => onLayoutAt(i, e)}
    >
      <Text style={{ color: t.ink, fontFamily: fonts.gurmukhiBold, fontSize, lineHeight: Math.round(fontSize * 1.75) }}>
        {lit < 0
          ? (larivaar ? v.gurmukhi.replace(/\s+/g, '') : v.gurmukhi)
          : shown.map((w, k) => (
            <React.Fragment key={k}>
              {k > 0 && !larivaar ? ' ' : null}
              <Text style={k === lit ? { backgroundColor: t.accent, color: t.onAccent } : undefined}>{w}</Text>
            </React.Fragment>
          ))}
      </Text>
      {translit && v.translit ? <Text style={{ color: t.sub, fontFamily: fonts.medium, fontSize: sub, lineHeight: Math.round(sub * 1.5), marginTop: 6 }}>{v.translit}</Text> : null}
      {english && v.english ? <Text style={{ color: t.sub, fontFamily: fonts.body, fontSize: sub, lineHeight: Math.round(sub * 1.55), marginTop: 6 }}>{v.english}</Text> : null}
    </Pressable>
  );
});

function BarButton({ icon, label, active, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; active: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => ({ flex: 1, minHeight: 48, borderRadius: 999, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: active ? t.accent : t.card, borderWidth: 1, borderColor: active ? t.accent : t.line, opacity: pressed ? 0.85 : 1 })}
    >
      <Ionicons name={icon} size={18} color={active ? t.onAccent : t.icon} />
      <Text style={[type.label, { color: active ? t.onAccent : t.ink }]}>{label}</Text>
    </Pressable>
  );
}
