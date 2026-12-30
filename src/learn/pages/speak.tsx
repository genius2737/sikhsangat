import React from 'react';
import { Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { radius, Screen, typo } from '@/ui';
import { LearnPhatti } from '@/art';
import { StateNote } from '@/page/parts';
import { HomeButton } from '@/page/WayOn';
import { useContent } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { GameButton, LearnRow, LHeading, LText, StepMark } from '@/learn/components';
import { GamesGate, SwitchRow } from '@/learn/screens';
import { NextLesson } from '@/learn/home';
import { useExperience, useLook, useToday } from '@/learn/hooks';
import { dueLines, nextLesson, SPEAK_LESSONS, type Who, setUnderstands } from '@/learn/speak';
import { useSpeak, useSpeakLines } from '@/learn/speakStore';

// Speak Punjabi (feat_speak): one lesson to do next, the lines that are due again, and the list of lessons.
export default function SpeakHome() {
  return <GamesGate><SpeakGate><Home /></SpeakGate></GamesGate>;
}

export function SpeakGate({ children }: { children: React.ReactNode }) {
  const ct = useChrome();
  if (useContent().on('speak')) return <>{children}</>;
  return <Screen><Stack.Screen options={{ title: ct('Speak Punjabi') }} /><StateNote art={LearnPhatti} body={ct('Speak Punjabi is not switched on.')}><HomeButton /></StateNote></Screen>;
}

function Home() {
  const ct = useChrome();
  const x = useExperience();
  const look = useLook(x);
  const { state, ready, change } = useSpeak();
  const rows = useSpeakLines();
  const today = useToday();
  const s = x.textScale;
  const title = <Stack.Screen options={{ title: ct('Speak Punjabi') }} />;
  if (!ready || !rows) return <Screen>{title}<StateNote kind="loading" body={ct('Loading')} /></Screen>;
  if (!rows.length) return <Screen>{title}<StateNote art={LearnPhatti} body={ct('The speaking lines could not be read. Please try again later.')}><HomeButton /></StateNote></Screen>;

  const setWho = (who: Who) => change((now) => ({ ...now, who }));
  const whoButtons = (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {(['man', 'woman'] as const).map((w) => (
        <View key={w} style={{ flexGrow: 1 }}>
          <GameButton x={x} title={ct(w === 'man' ? 'As a man' : 'As a woman')} icon={state.who === w ? 'checkmark' : undefined} tone={state.who === w ? 'primary' : 'ghost'} onPress={() => setWho(w)} />
        </View>
      ))}
    </View>
  );
  const understands = <SwitchRow x={x} label={ct('I understand Punjabi but do not speak it yet')} detail={ct('The lessons then ask you to answer at once.')} value={state.understands} onChange={(v) => change((now) => setUnderstands(now, v))} />;
  const whoLine = ct('Some Punjabi words change for a man or a woman. How do you speak of yourself?');

  // First open: the two things a lesson needs to know.
  if (!state.who) {
    return (
      <Screen>
        {title}
        <LText x={x}>{ct('Learn to talk in short daily lessons. Hear a line, say it, then have a small talk.')}</LText>
        <LHeading x={x}>{ct('Before you begin')}</LHeading>
        <View style={{ gap: 14 }}>
          {understands}
          <LText x={x} bold>{whoLine}</LText>
          {whoButtons}
        </View>
      </Screen>
    );
  }

  const n = nextLesson(state), lesson = SPEAK_LESSONS[n];
  const due = dueLines(rows, state, today).length;
  const all = state.done.length === SPEAK_LESSONS.length;
  const draft = ct('Every line here is a draft. A Punjabi speaker still has to check it.');
  return (
    <Screen>
      {title}
      <NextLesson
        x={x}
        kicker={ct('Lesson {n} of {total}', { n: n + 1, total: SPEAK_LESSONS.length })}
        title={ct(lesson.title)}
        detail={ct(lesson.place)}
        value={state.done.length / SPEAK_LESSONS.length}
        count={ct('{done} of {total} lessons done', { done: state.done.length, total: SPEAK_LESSONS.length })}
        action={ct(state.at[lesson.id] ? 'Continue the lesson' : all ? 'Do it again' : 'Start the lesson')}
        icon="mic"
        onAction={() => router.push(`/learn/talk?l=${lesson.id}`)}
      />
      {due ? (
        <View style={{ marginTop: 14 }}>
          <LearnRow x={x} icon="refresh" title={ct('Say again: {n}', { n: due })} detail={ct('Lines from earlier lessons. The hard ones come first.')} onPress={() => router.push('/learn/talk?review=1')} />
        </View>
      ) : null}
      {rows.some((r) => r.review !== 'checked') ? (
        <View style={{ backgroundColor: look.t.sand, borderRadius: radius.chip, padding: 12, marginTop: 14 }}>
          <Text style={[typo('body', draft, 15 * s, 22 * s), { color: look.ink }]}>{draft}</Text>
        </View>
      ) : null}

      <LHeading x={x}>{ct('All the lessons')}</LHeading>
      <View accessibilityRole="list">
        {SPEAK_LESSONS.map((l, i) => (
          <LearnRow key={l.id} x={x} left={<StepMark n={i + 1} done={state.done.includes(l.id)} open />} title={ct(l.title)} detail={ct(l.place)} onPress={() => router.push(`/learn/talk?l=${l.id}`)} />
        ))}
      </View>

      <LHeading x={x}>{ct('How you speak')}</LHeading>
      <View style={{ gap: 12 }}>
        {understands}
        <LText x={x}>{whoLine}</LText>
        {whoButtons}
        <LText x={x} muted>{ct('Greet people first with the words ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ. The app does not read them aloud or use them for practice: learn their sound from a person.')}</LText>
      </View>
    </Screen>
  );
}
