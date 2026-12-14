import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { Button, Card, GText, H, MIN_TOUCH, P, radius, Screen, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { isQuick } from '@/learn/adapt';
import { useAdapt } from '@/learn/adaptStore';
import { useLearn } from '@/learn/hooks';
import { COLUMNS, CONSONANTS, barakhadiRound, barakhadiTrack, BarakhadiQuestion, isRight, parseKey, rowKeys, rowMastered, syllableKey } from '@/learn/barakhadi';
import { LEARN_TITLE } from '@/learn/section';

// Barakhadi (feat_barakhadi): each consonant with every vowel sign. Text only: no audio is recorded for these
// syllables, so the sound is shown in English letters and the screen says so. Works offline: everything is on the phone.
// A sideways row that shows there is more: a faded edge with an arrow on each side that can still scroll. Picture only,
// so a swipe goes through it.
function SoundRow({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  const [at, setAt] = useState({ x: 0, view: 0, content: 0 });
  const edge = (side: 'left' | 'right') => (
    <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden aria-hidden testID={`row-more-${side}`}
      style={{ position: 'absolute', top: 0, bottom: 0, [side]: 0, width: 28, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: t.card, opacity: 0.85 }} />
      <Ionicons name={side === 'left' ? 'chevron-back' : 'chevron-forward'} size={20} color={t.ink} />
    </View>
  );
  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 8 }} scrollEventThrottle={16}
        onScroll={(e) => { const x = e.nativeEvent.contentOffset.x; setAt((a) => ({ ...a, x })); }}
        onLayout={(e) => { const view = e.nativeEvent.layout.width; setAt((a) => ({ ...a, view })); }}
        onContentSizeChange={(content) => setAt((a) => ({ ...a, content }))}>
        {children}
      </ScrollView>
      {at.x > 1 ? edge('left') : null}
      {at.content - at.view - at.x > 1 ? edge('right') : null}
    </View>
  );
}

export default function Barakhadi() {
  const t = useTheme();
  const { on } = useContent();
  const { state, ready, record } = useAdapt();
  const age = useLearn().state.age ?? 'adults';
  const shownAt = useRef(Date.now());
  const [picked, setPicked] = useState<string | null>(null); // a syllable key shown large
  const [row, setRow] = useState<string | null>(null); // the consonant being practised
  const [round, setRound] = useState<BarakhadiQuestion[]>([]);
  const [at, setAt] = useState(0);
  const [score, setScore] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);

  const start = useCallback((glyph: string) => {
    const r = barakhadiRound(state, glyph, Math.random);
    shownAt.current = Date.now(); setRow(glyph); setRound(r); setAt(0); setScore(0); setChosen(null);
  }, [state]);

  const q = row && at < round.length ? round[at] : null;
  const answer = (option: string) => {
    if (!q || chosen) return;
    const ok = isRight(q, option);
    setChosen(option);
    if (ok) setScore((s) => s + 1);
    record(barakhadiTrack(row!), [{ key: q.key, correct: ok }], ok, isQuick(age, Date.now() - shownAt.current));
  };
  const next = () => { shownAt.current = Date.now(); setChosen(null); setAt((a) => a + 1); };
  const detail = useMemo(() => (picked ? parseKey(picked) : null), [picked]);

  if (!on('barakhadi')) return <Screen><Stack.Screen options={{ title: 'Barakhadi' }} /><Card><P>The Barakhadi chart is not switched on yet.</P></Card></Screen>;
  if (!ready) return <Screen><Stack.Screen options={{ title: 'Barakhadi' }} /><P muted>Loading your progress…</P></Screen>;

  if (row) {
    const letter = CONSONANTS.find((l) => l.glyph === row)!;
    const done = at >= round.length;
    return (
      <Screen>
        <Stack.Screen options={{ title: `Practise ${letter.name}` }} />
        {round.length === 0 ? (
          <Card><P>Could not make a round for this row. Please go back and try again.</P></Card>
        ) : done ? (
          <Card>
            <Text style={[type.heading, { color: t.ink }]}>{score} of {round.length} right</Text>
            <P muted style={{ marginVertical: 8 }}>{rowMastered(state, row)} of {COLUMNS.length} sounds in this row are mastered.</P>
            <Button title="Practise this row again" onPress={() => start(row)} />
            <View style={{ height: 8 }} />
            <Button title="Back to the chart" tone="ghost" onPress={() => setRow(null)} />
          </Card>
        ) : q ? (
          <>
            <P muted>Question {at + 1} of {round.length}. How does this sound?</P>
            <View style={{ alignItems: 'center', marginVertical: 12 }} accessibilityLabel={`Syllable ${q.text}`}><GText size={110} style={{ lineHeight: 150 }}>{q.text}</GText></View>
            {q.options.map((o) => {
              const right = chosen && isRight(q, o), wrong = chosen === o && !right;
              return (
                <Pressable key={o} onPress={() => answer(o)} disabled={!!chosen} accessibilityRole="button" accessibilityLabel={o}
                  style={{ minHeight: MIN_TOUCH + 8, marginBottom: 8, borderRadius: radius.card, borderWidth: right || wrong ? 3 : 1, borderColor: right ? t.primary : wrong ? t.ink : t.line, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={[type.heading, { color: t.ink }]}>{o}{right ? '  ✓' : wrong ? '  ✗' : ''}</Text>
                </Pressable>
              );
            })}
            {chosen ? <Button title={at + 1 === round.length ? 'See my score' : 'Next'} onPress={next} /> : null}
          </>
        ) : null}
        {!done ? <Button title="Stop and go back" tone="ghost" onPress={() => setRow(null)} /> : null}
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Barakhadi' }} />
      <P muted style={{ marginBottom: 8 }}>{LEARN_TITLE}: each letter with every vowel sign. Tap a sound to see it large, or practise one row. There is no recording for these sounds yet, so they are shown in English letters (not verified by ear).</P>
      {detail ? (
        <Card>
          <View style={{ alignItems: 'center' }}>
            <GText size={120} style={{ lineHeight: 160 }}>{detail.text}</GText>
            <Text style={[type.display, { color: t.ink }]}>{detail.roman}</Text>
            <P muted>{COLUMNS.find((c) => c.name === detail.vowel)!.name} ({detail.vowel === 'mukta' ? 'no sign' : COLUMNS.find((c) => c.name === detail.vowel)!.sign})</P>
          </View>
          <Button title="Close" tone="ghost" onPress={() => setPicked(null)} />
        </Card>
      ) : null}
      {CONSONANTS.map((l) => (
        <Card key={l.glyph}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <H>{l.name} <GText size={28}>{l.glyph}</GText></H>
            <P muted>{rowMastered(state, l.glyph)} of {COLUMNS.length} mastered</P>
          </View>
          <SoundRow>
            {COLUMNS.map((c) => {
              const k = syllableKey(l.glyph, c.name), s = parseKey(k)!;
              return (
                <Pressable key={k} onPress={() => setPicked(k)} accessibilityRole="button" accessibilityLabel={`${s.roman}, ${l.name} with ${c.name}`}
                  style={{ minWidth: MIN_TOUCH + 8, minHeight: MIN_TOUCH + 12, borderRadius: radius.card, borderWidth: picked === k ? 3 : 1, borderColor: picked === k ? t.ink : t.line, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}>
                  <GText size={30}>{s.text}</GText>
                  <Text style={[type.small, { color: t.sub }]}>{s.roman}</Text>
                </Pressable>
              );
            })}
          </SoundRow>
          <Button title={`Practise ${l.name}`} tone="ghost" onPress={() => start(l.glyph)} />
        </Card>
      ))}
    </Screen>
  );
}