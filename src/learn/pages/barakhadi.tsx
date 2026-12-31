import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Button, Card, GText, H, MIN_TOUCH, P, radius, Screen, type, typo, useTheme } from '@/ui';
import { useChrome, useSaid } from '@/chrome/useChrome';
import { useContent } from '@/content';
import { ScrollRow } from '@/ScrollRow';
import { isQuick } from '@/learn/adapt';
import { useAdapt } from '@/learn/adaptStore';
import { saveRound, useExperience, useLearn } from '@/learn/hooks';
import { trackLabel } from '@/learn/logic';
import { Fold } from '@/learn/home';
import { Icon } from '@/art/Icon';
import { LETTERS } from '@/data/gurmukhi';
import { CARRIERS, COLUMNS, barakhadiRound, columnsOf, barakhadiTrack, BarakhadiQuestion, isRight, parseKey, rowKeys, rowMastered, syllableKey } from '@/learn/barakhadi';
import { SpeakRow } from '@/gurmukhi/SoundParts';
import { useSound } from '@/gurmukhi/useSound';
import { HomeButton } from '@/page/WayOn';
import { FloorLink } from '@/voice/FloorLink';
import { LearnButton } from '@/learn/wayOn';

// Painti Akhri (feat_barakhadi): each consonant with every vowel sign, in English letters and with the same sound as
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
  const [letterAt, setLetterAt] = useState(0); // the letter whose sounds are shown
  const [chart, setChart] = useState(false);
  const x = useExperience();
  const tapSound = (k: string) => { setPicked(k); const text = parseKey(k)!.text; if (sound.enabled && sound.source(text).kind !== 'none') sound.play(text); };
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
  const next = () => {
    if (at + 1 === round.length) saveRound(trackLabel(barakhadiTrack(row!)), score, round.length); // My progress lists it
    sound.stop(); shownAt.current = Date.now(); setChosen(null); setAt((a) => a + 1);
  };
  const detail = useMemo(() => (picked ? parseKey(picked) : null), [picked]);

  if (!on('barakhadi')) return <Screen><Stack.Screen options={{ title: ct('Painti Akhri') }} /><Card><P>{ct('Painti Akhri is not switched on yet.')}</P><HomeButton /></Card></Screen>;
  if (!ready) return <Screen><Stack.Screen options={{ title: ct('Painti Akhri') }} /><P muted>{ct('Loading your progress…')}</P></Screen>;

  if (row) {
    const letter = LETTERS.find((l) => l.glyph === row)!;
    const done = at >= round.length;
    const scoreLine = ct('{right} of {total} right', { right: score, total: round.length });
    return (
      <Screen>
        <FloorLink />
        <Stack.Screen options={{ title: ct('Practise {name}', { name: say(letter.name) }) }} />
        {round.length === 0 ? (
          <Card><P>{ct('Could not make a round for this row. Please go back and try again.')}</P></Card>
        ) : done ? (
          <Card>
            <Text style={[typo('heading', scoreLine), { color: t.ink }]}>{scoreLine}</Text>
            <P muted style={{ marginVertical: 8 }}>{ct('{n} of {total} sounds in this row are mastered.', { n: rowMastered(state, row), total: columnsOf(row).length })}</P>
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
                  <Text style={[type.heading, { color: t.ink }]}>{o}</Text>
                  {right || wrong ? <Icon name={right ? 'checkmark-circle' : 'close-circle'} size={20} color={t.ink} style={{ position: 'absolute', right: 14 }} /> : null}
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

  const signLine = (vowel: string) => `${say(vowel)} (${vowel === 'mukta' ? ct('no sign') : COLUMNS.find((c) => c.name === vowel)!.sign})`;
  const detailCard = detail ? (
        <Card>
          <View style={{ alignItems: 'center' }}>
            <GText size={120}>{detail.text}</GText>
            <Text style={[type.display, { color: t.ink }]}>{detail.roman}</Text>
            <P muted>{signLine(detail.vowel)}</P>
            {sound.enabled ? <View style={{ marginVertical: 10 }}><SpeakRow sound={sound} text={detail.text} name={detail.roman} center /></View> : null}
          </View>
          <Button title={ct('Close')} tone="ghost" onPress={() => setPicked(null)} />
        </Card>
      ) : null;
  // One letter at a time: choose it, see its sounds as large boxes, tap one, practise the row. The whole chart is under it.
  const syllable = (k: string, name: string, letterName: string, large?: boolean) => {
    const s = parseKey(k)!;
    return (
      <Pressable key={k} onPress={() => tapSound(k)} accessibilityRole="button" accessibilityLabel={`${s.roman}, ${ct('{letter} with {sign}', { letter: say(letterName), sign: say(name) })}`}
        style={{ minWidth: MIN_TOUCH + 8, minHeight: MIN_TOUCH + (large ? 36 : 12), ...(large ? { width: '30%' as const, flexGrow: 1, maxWidth: '33%' as const } : null), borderRadius: radius.card, borderWidth: picked === k ? 3 : 1, borderColor: picked === k ? t.ink : t.line, backgroundColor: picked === k ? t.sand : t.card, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}>
        <GText size={large ? 38 : 30}>{s.text}</GText>
        <Text style={[type.small, { color: t.sub }]}>{s.roman}</Text>
      </Pressable>
    );
  };
  const one = LETTERS[letterAt];
  // Always there, large, above the boxes: a tap changes it and never moves the boxes under the finger.
  const shown = detail?.glyph === one.glyph ? detail : parseKey(rowKeys(one.glyph)[0])!;
  const canHear = sound.enabled && rowKeys(one.glyph).some((k) => sound.source(parseKey(k)!.text).kind !== 'none');
  const oneLine = ct('{n} of {total} mastered', { n: rowMastered(state, one.glyph), total: columnsOf(one.glyph).length });
  return (
    <Screen>
      <FloorLink />
      <Stack.Screen options={{ title: ct('Painti Akhri') }} />
      <H style={{ ...typo('title', ct('Letters with vowel signs')), marginBottom: 6 }}>{ct('Letters with vowel signs')}</H>
      <P style={{ marginBottom: 12 }}>{ct(canHear ? 'Pick a letter, then tap a box to hear it with that vowel sign.' : 'Pick a letter, then tap a box to see it large with its sound in English letters. There is no recording for these sounds yet.')}</P>
      <ScrollRow contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
        {LETTERS.map((l, i) => (
          <Pressable key={l.glyph} onPress={() => { setLetterAt(i); setPicked(null); }} accessibilityRole="radio" accessibilityState={{ checked: i === letterAt }} aria-checked={i === letterAt} accessibilityLabel={ct('Letter {name}', { name: say(l.name) })}
            style={{ minWidth: MIN_TOUCH + 8, minHeight: MIN_TOUCH + 12, borderRadius: radius.chip, borderWidth: i === letterAt ? 2 : 1, borderColor: i === letterAt ? t.accent : t.line, backgroundColor: i === letterAt ? t.sand : t.card, alignItems: 'center', justifyContent: 'center' }}>
            <GText size={30}>{l.glyph}</GText>
          </Pressable>
        ))}
      </ScrollRow>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, marginBottom: 10, gap: 10 }}>
        <H style={{ ...typo('title', say(one.name)), flexShrink: 1 }}>{say(one.name)} <GText size={28}>{one.glyph}</GText></H>
        <P muted>{oneLine}</P>
      </View>
      <Card style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
        <GText size={72} style={{ minWidth: 96, textAlign: 'center' }}>{shown.text}</GText>
        <View accessibilityLiveRegion="polite" style={{ flex: 1, minWidth: 130, gap: 4 }}>
          <Text style={[type.title, { color: t.ink }]}>{shown.roman}</Text>
          <P muted>{signLine(shown.vowel)}</P>
          {sound.enabled ? <SpeakRow sound={sound} text={shown.text} name={shown.roman} /> : null}
        </View>
      </Card>
      {CARRIERS.includes(one.glyph) ? <P muted style={{ marginBottom: 10 }}>{ct('This letter carries a vowel. It takes only these signs.')}</P> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
        {columnsOf(one.glyph).map((c) => syllable(syllableKey(one.glyph, c.name), c.name, one.name, true))}
      </View>
      <Button title={ct('Practise {name}', { name: say(one.name) })} icon="play" onPress={() => start(one.glyph)} />
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 10, marginBottom: 10 }}>
        <View style={{ flex: 1 }}><Button title={ct('Previous letter')} tone="ghost" onPress={() => { setPicked(null); setLetterAt((letterAt + LETTERS.length - 1) % LETTERS.length); }} /></View>
        <View style={{ flex: 1 }}><Button title={ct('Next letter')} tone="ghost" onPress={() => { setPicked(null); setLetterAt((letterAt + 1) % LETTERS.length); }} /></View>
      </View>

      <Fold x={x} icon="grid-outline" title={ct('The whole chart')} detail={ct('Every letter with every vowel sign.')} open={chart} onToggle={() => setChart(!chart)}>
      <View style={{ paddingTop: 12 }}>
      {LETTERS.map((l) => (
        <Card key={l.glyph}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <H style={typo('title', say(l.name))}>{say(l.name)} <GText size={28}>{l.glyph}</GText></H>
            <P muted>{ct('{n} of {total} mastered', { n: rowMastered(state, l.glyph), total: columnsOf(l.glyph).length })}</P>
          </View>
          <ScrollRow bg={t.card} contentContainerStyle={{ gap: 8, paddingVertical: 8 }}>
            {columnsOf(l.glyph).map((c) => syllable(syllableKey(l.glyph, c.name), c.name, l.name))}
          </ScrollRow>
          {detail?.glyph === l.glyph ? detailCard : null}
          <Button title={ct('Practise {name}', { name: say(l.name) })} tone="ghost" onPress={() => start(l.glyph)} />
        </Card>
      ))}
      </View>
      </Fold>
      <LearnButton />
    </Screen>
  );
}