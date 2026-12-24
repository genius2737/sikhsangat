import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Button, Card, GText, H, MIN_TOUCH, P, radius, Screen, type, typo, useTheme } from '@/ui';
import { useChrome, useSaid } from '@/chrome/useChrome';
import { useContent } from '@/content';
import { ScrollRow } from '@/ScrollRow';
import { isQuick } from '@/learn/adapt';
import { useAdapt } from '@/learn/adaptStore';
import { useLearn } from '@/learn/hooks';
import { COLUMNS, CONSONANTS, barakhadiRound, barakhadiTrack, BarakhadiQuestion, isRight, parseKey, rowKeys, rowMastered, syllableKey } from '@/learn/barakhadi';
import { LEARN_TITLE } from '@/learn/section';
import { SpeakRow } from '@/gurmukhi/SoundParts';
import { useSound } from '@/gurmukhi/useSound';
import { HomeButton } from '@/page/WayOn';
import { LearnButton } from '@/learn/wayOn';

// Barakhadi (feat_barakhadi): each consonant with every vowel sign, in English letters and with the same sound as
// Alphabet and sounds (src/gurmukhi/useSound.ts: a recording, else a named computer voice, else it says there is none).
// Works offline: everything but the recordings is on the phone.
export default function Barakhadi() {
  const t = useTheme();
  const ct = useChrome();
  const say = useSaid('learn');
  const { on } = useContent();
  const { state, ready, record } = useAdapt();
  const sound = useSound();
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
  const next = () => { sound.stop(); shownAt.current = Date.now(); setChosen(null); setAt((a) => a + 1); };
  const detail = useMemo(() => (picked ? parseKey(picked) : null), [picked]);

  if (!on('barakhadi')) return <Screen><Stack.Screen options={{ title: ct('Barakhadi') }} /><Card><P>{ct('The Barakhadi chart is not switched on yet.')}</P><HomeButton /></Card></Screen>;
  if (!ready) return <Screen><Stack.Screen options={{ title: ct('Barakhadi') }} /><P muted>{ct('Loading your progress…')}</P></Screen>;

  if (row) {
    const letter = CONSONANTS.find((l) => l.glyph === row)!;
    const done = at >= round.length;
    const scoreLine = ct('{right} of {total} right', { right: score, total: round.length });
    return (
      <Screen>
        <Stack.Screen options={{ title: ct('Practise {name}', { name: say(letter.name) }) }} />
        {round.length === 0 ? (
          <Card><P>{ct('Could not make a round for this row. Please go back and try again.')}</P></Card>
        ) : done ? (
          <Card>
            <Text style={[typo('heading', scoreLine), { color: t.ink }]}>{scoreLine}</Text>
            <P muted style={{ marginVertical: 8 }}>{ct('{n} of {total} sounds in this row are mastered.', { n: rowMastered(state, row), total: COLUMNS.length })}</P>
            <Button title={ct('Practise this row again')} onPress={() => start(row)} />
            <View style={{ height: 8 }} />
            <Button title={ct('Back to the chart')} tone="ghost" onPress={() => setRow(null)} />
          </Card>
        ) : q ? (
          <>
            <P muted>{ct('Question {n} of {total}. How does this sound?', { n: at + 1, total: round.length })}</P>
            <View style={{ alignItems: 'center', marginVertical: 12 }} accessibilityLabel={ct('Syllable {text}', { text: q.text })}><GText size={110}>{q.text}</GText></View>
            {q.options.map((o) => {
              const right = chosen && isRight(q, o), wrong = chosen === o && !right;
              return (
                <Pressable key={o} onPress={() => answer(o)} disabled={!!chosen} accessibilityRole="button" accessibilityLabel={o}
                  style={{ minHeight: MIN_TOUCH + 8, marginBottom: 8, borderRadius: radius.card, borderWidth: right || wrong ? 3 : 1, borderColor: right ? t.primary : wrong ? t.ink : t.line, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={[type.heading, { color: t.ink }]}>{o}{right ? '  ✓' : wrong ? '  ✗' : ''}</Text>
                </Pressable>
              );
            })}
            {chosen && sound.enabled ? <View style={{ marginBottom: 12 }}><SpeakRow sound={sound} text={q.text} name={q.text} center /></View> : null}
            {chosen ? <Button title={at + 1 === round.length ? ct('See my score') : ct('Next question')} onPress={next} /> : null}
          </>
        ) : null}
        {!done ? <Button title={ct('Stop and go back')} tone="ghost" onPress={() => setRow(null)} /> : null}
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: ct('Barakhadi') }} />
      <P muted style={{ marginBottom: 8 }}>{ct(sound.enabled ? '{section}: each letter with every vowel sign. Tap a sound to see it large and hear it, or practise one row.' : '{section}: each letter with every vowel sign. Tap a sound to see it large, or practise one row. There is no recording for these sounds yet, so they are shown in English letters.', { section: ct(LEARN_TITLE) })}</P>
      {detail ? (
        <Card>
          <View style={{ alignItems: 'center' }}>
            <GText size={120}>{detail.text}</GText>
            <Text style={[type.display, { color: t.ink }]}>{detail.roman}</Text>
            <P muted>{`${say(detail.vowel)} (${detail.vowel === 'mukta' ? ct('no sign') : COLUMNS.find((c) => c.name === detail.vowel)!.sign})`}</P>
            {sound.enabled ? <View style={{ marginVertical: 10 }}><SpeakRow sound={sound} text={detail.text} name={detail.roman} center /></View> : null}
          </View>
          <Button title={ct('Close')} tone="ghost" onPress={() => setPicked(null)} />
        </Card>
      ) : null}
      {CONSONANTS.map((l) => (
        <Card key={l.glyph}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <H style={typo('title', say(l.name))}>{say(l.name)} <GText size={28}>{l.glyph}</GText></H>
            <P muted>{ct('{n} of {total} mastered', { n: rowMastered(state, l.glyph), total: COLUMNS.length })}</P>
          </View>
          <ScrollRow bg={t.card} contentContainerStyle={{ gap: 8, paddingVertical: 8 }}>
            {COLUMNS.map((c) => {
              const k = syllableKey(l.glyph, c.name), s = parseKey(k)!;
              return (
                <Pressable key={k} onPress={() => setPicked(k)} accessibilityRole="button" accessibilityLabel={`${s.roman}, ${ct('{letter} with {sign}', { letter: say(l.name), sign: say(c.name) })}`}
                  style={{ minWidth: MIN_TOUCH + 8, minHeight: MIN_TOUCH + 12, borderRadius: radius.card, borderWidth: picked === k ? 3 : 1, borderColor: picked === k ? t.ink : t.line, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}>
                  <GText size={30}>{s.text}</GText>
                  <Text style={[type.small, { color: t.sub }]}>{s.roman}</Text>
                </Pressable>
              );
            })}
          </ScrollRow>
          <Button title={ct('Practise {name}', { name: say(l.name) })} tone="ghost" onPress={() => start(l.glyph)} />
        </Card>
      ))}
      <LearnButton />
    </Screen>
  );
}