import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, fonts, GURMUKHI_LINE, P, radius, typo, useTheme } from '@/ui';
import { useChrome, useLesson, useSaid } from '@/chrome/useChrome';
import { CoachNote, missedUnits, Unit } from './coach';
import { useCoach } from './coachStore';
import { COURSE } from '@/data/course';
import { Experience, knownUnits } from './logic';
import { GameButton, HearIt, LText } from './components';
import { useLook } from './hooks';
import type { LessonSpeech } from '@/gurmukhi/joinSpeech';
import { CoachVoice } from '@/voice/components';

type Speech = LessonSpeech;

// A letter or sign shown large, with its name, sound and example word.
function BigUnit({ u, x, speech, label, small }: { u: Unit; x: Experience; speech: Speech; label: string; small?: boolean }) {
  const look = useLook(x);
  const ct = useChrome();
  const say = useSaid('learn');
  const s = x.textScale * (small ? 0.7 : 1);
  const { answer, meaning } = useLesson();
  const sound = say(u.sound), name = u.name ? say(answer(u.name)) : '', example = u.example ? meaning(u.example.meaning) : '';
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 2 }} accessible accessibilityLabel={`${label}: ${u.text}, ${name}. ${sound}${u.example ? '. ' + ct('As in {word}, {meaning}', { word: u.example.roman, meaning: example }) : ''}`}>
      <Text style={[typo('small', label), { color: look.sub }]}>{label}</Text>
      <Text style={{ fontFamily: fonts.gurmukhiBold, color: look.ink, fontSize: 64 * s, lineHeight: GURMUKHI_LINE(64 * s) }}>{u.text}</Text>
      {name ? <LText x={{ ...x, textScale: s }} bold center>{name}</LText> : null}
      {sound ? <LText x={{ ...x, textScale: s }} muted center>{sound}</LText> : null}
      {u.example ? (
        <>
          <Text style={{ fontFamily: fonts.gurmukhiBold, color: look.ink, fontSize: 28 * s, lineHeight: GURMUKHI_LINE(28 * s), marginTop: 4 }}>{u.example.word}</Text>
          <LText x={{ ...x, textScale: s }} muted center>{`${u.example.roman}: ${example}`}</LText>
          {small ? null : <HearIt text={u.example.word} speech={speech} x={{ ...x, textScale: 0.85 }} label={ct('Hear the word')} />}
        </>
      ) : null}
    </View>
  );
}

// The coach's note under a game after a miss: why, how to fix it, the tip for this pair, then (after two misses)
// the letter large with its example word and (after three) Show me.
export function CoachCard({ note, x, speech, shown, onShowMe }: { note: CoachNote | null; x: Experience; speech: Speech; shown: boolean; onShowMe: () => void }) {
  const look = useLook(x);
  const { t } = look;
  const ct = useChrome();
  const say = useSaid('learn');
  if (!note) return null;
  return (
    <View accessibilityLiveRegion="polite" style={{ marginTop: 12, backgroundColor: t.sand, borderRadius: radius.card, borderWidth: look.border, borderColor: look.line, padding: 14, gap: 8 }}>
      <LText x={x} bold>{say(note.why)}</LText>
      {note.tip ? <LText x={x}>{say(note.tip)}</LText> : null}
      <LText x={x}>{say(note.fix)}</LText>
      {note.big ? (
        <View style={{ flexDirection: 'row', gap: 10, backgroundColor: t.card, borderRadius: radius.chip, padding: 10, marginTop: 4 }}>
          <BigUnit u={note.big} x={x} speech={speech} label={ct('Look for this')} />
          {note.picked ? <BigUnit u={note.picked} x={x} speech={speech} label={ct('You picked')} small /> : null}
        </View>
      ) : null}
      {shown ? <LText x={x} bold>{say(note.show)}</LText> : note.showMe && x.hints ? <GameButton title={ct('Show me')} icon="eye-outline" tone="accent" onPress={onShowMe} x={x} /> : null}
      <LText x={x} muted>{say(note.cheer)}</LText>
      <CoachVoice note={note} />
    </View>
  );
}

// How many letters and signs wait in "Practice what I missed". `step` keeps it to what the course has taught.
export function useMissedCount(step?: number): number {
  const { state, ready } = useCoach();
  const known = useMemo(() => (step == null ? undefined : knownUnits(COURSE, step)), [step]);
  return useMemo(() => (ready ? missedUnits(state, known).length : 0), [ready, state, known]);
}
// "Practice what I missed": only shown when something is waiting.
export function MissedCard({ step, scale = 1 }: { step?: number; scale?: number }) {
  const t = useTheme();
  const ct = useChrome();
  const n = useMissedCount(step);
  if (!n) return null;
  const heading = ct('Practice what I missed');
  const line = n === 1 ? ct('One letter or sign tripped you up. A few minutes on them now makes them stick.') : ct('{n} letters and signs tripped you up. A few minutes on them now makes them stick.', { n });
  return (
    <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 16, marginTop: 16 }}>
      <Text accessibilityRole="header" style={[typo('heading', heading, 18 * scale), { color: t.ink }]}>{heading}</Text>
      <P style={typo('body', line, 16 * scale, 24 * scale)}>{line}</P>
      <View style={{ marginTop: 10 }}><Button title={ct('Practise them')} icon="refresh" onPress={() => router.push(step == null ? '/learn/missed' : `/learn/missed?step=${step}`)} /></View>
    </View>
  );
}
