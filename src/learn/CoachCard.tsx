import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, fonts, GURMUKHI_LINE, P, radius, type, useTheme } from '@/ui';
import { CoachNote, missedUnits, Unit } from './coach';
import { useCoach } from './coachStore';
import { COURSE } from '@/data/course';
import { Experience, knownUnits } from './logic';
import { GameButton, HearIt, LText } from './components';
import { useLook } from './hooks';
import { CoachVoice } from '@/voice/components';

type Speech = { available: boolean; speak: (s: string) => void };

// A letter or sign shown large, with its name, sound and example word.
function BigUnit({ u, x, speech, label, small }: { u: Unit; x: Experience; speech: Speech; label: string; small?: boolean }) {
  const look = useLook(x);
  const s = x.textScale * (small ? 0.7 : 1);
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 2 }} accessible accessibilityLabel={`${label}: ${u.text}, ${u.name}. ${u.sound}${u.example ? `. As in ${u.example.roman}, ${u.example.meaning}` : ''}`}>
      <Text style={[type.small, { color: look.sub }]}>{label}</Text>
      <Text style={{ fontFamily: fonts.gurmukhiBold, color: look.ink, fontSize: 64 * s, lineHeight: GURMUKHI_LINE(64 * s) }}>{u.text}</Text>
      {u.name ? <LText x={{ ...x, textScale: s }} bold center>{u.name}</LText> : null}
      {u.sound ? <LText x={{ ...x, textScale: s }} muted center>{u.sound}</LText> : null}
      {u.example ? (
        <>
          <Text style={{ fontFamily: fonts.gurmukhiBold, color: look.ink, fontSize: 28 * s, lineHeight: GURMUKHI_LINE(28 * s), marginTop: 4 }}>{u.example.word}</Text>
          <LText x={{ ...x, textScale: s }} muted center>{u.example.roman}: {u.example.meaning}</LText>
          {small ? null : <HearIt text={u.example.word} speech={speech} x={{ ...x, textScale: 0.85 }} label="Hear the word" />}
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
  if (!note) return null;
  return (
    <View accessibilityLiveRegion="polite" style={{ marginTop: 12, backgroundColor: t.sand, borderRadius: radius.card, borderWidth: look.border, borderColor: look.line, padding: 14, gap: 8 }}>
      <LText x={x} bold>{note.why}</LText>
      {note.tip ? <LText x={x}>{note.tip}</LText> : null}
      <LText x={x}>{note.fix}</LText>
      {note.big ? (
        <View style={{ flexDirection: 'row', gap: 10, backgroundColor: t.card, borderRadius: radius.chip, padding: 10, marginTop: 4 }}>
          <BigUnit u={note.big} x={x} speech={speech} label="Look for this" />
          {note.picked ? <BigUnit u={note.picked} x={x} speech={speech} label="You picked" small /> : null}
        </View>
      ) : null}
      {shown ? <LText x={x} bold>{note.show}</LText> : note.showMe && x.hints ? <GameButton title="Show me" icon="eye-outline" tone="accent" onPress={onShowMe} x={x} /> : null}
      <LText x={x} muted>{note.cheer}</LText>
      <CoachVoice note={note} />
    </View>
  );
}

// "Practice what I missed": only shown when something is waiting. `step` keeps it to what the course has taught.
export function MissedCard({ step, scale = 1 }: { step?: number; scale?: number }) {
  const t = useTheme();
  const { state, ready } = useCoach();
  const known = useMemo(() => (step == null ? undefined : knownUnits(COURSE, step)), [step]);
  const n = useMemo(() => (ready ? missedUnits(state, known).length : 0), [ready, state, known]);
  if (!n) return null;
  return (
    <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 16, marginTop: 16 }}>
      <Text accessibilityRole="header" style={[type.heading, { color: t.ink, fontSize: 18 * scale }]}>Practice what I missed</Text>
      <P style={{ fontSize: 16 * scale, lineHeight: 24 * scale }}>{n === 1 ? 'One letter or sign tripped you up.' : `${n} letters and signs tripped you up.`} A few minutes on them now makes them stick.</P>
      <View style={{ marginTop: 10 }}><Button title="Practise them" icon="refresh" onPress={() => router.push(step == null ? '/learn/missed' : `/learn/missed?step=${step}`)} /></View>
    </View>
  );
}
