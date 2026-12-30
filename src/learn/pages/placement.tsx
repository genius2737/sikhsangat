import React, { useMemo, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Button, column, fonts, latinText, P, typo } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { LearnPhatti } from '@/art';
import { useMiniPlayerSpace } from '@/listen/placement';
import { useExperience, useLearn, useLearnData, useLook, useScreenReader } from '@/learn/hooks';
import { useLessonSpeech } from '@/gurmukhi/useLessonSpeech';
import { Round, RoundResult } from '@/learn/games';
import { LEVELS, placementLevel, placementStop, placementQuestions } from '@/learn/logic';
import { GamesGate } from '@/learn/screens';
import { backOr } from '@/learn/wayOn';

// A short check (two questions from each of levels 1 to 6). It opens levels but never closes one,
// and its answers are not saved as practice.
export default function PlacementScreen() {
  return <GamesGate><Placement /></GamesGate>;
}

function Placement() {
  const { state, place } = useLearn();
  const ct = useChrome();
  const x = useExperience();
  const look = useLook(x);
  const data = useLearnData();
  const speech = useLessonSpeech(x.speechRate);
  const screenReader = useScreenReader();
  const extra = useMiniPlayerSpace();
  const [step, setStep] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [result, setResult] = useState(1);
  const questions = useMemo(() => placementQuestions(data, x), [data, x]);
  const s = x.textScale;
  const soFar = useRef<{ results: RoundResult[]; at: number }>({ results: [], at: 0 }); // for a learner who stops where the questions get too hard
  const finish = (r: RoundResult[]) => { setResult(placementLevel(r)); setStep('result'); };
  // Words made once, so typo() can give each the face and line height of its script.
  const checkWord = ct('A short check');
  const introLine = ct('About 12 questions, from sounds up to sentences. There is no timer and nothing is lost: it only opens levels, and every earlier level stays open.');
  const levelWord = ct('Level {n}', { n: result });
  const levelLine = `${ct(LEVELS[result - 1].title)}: ${ct(LEVELS[result - 1].about)}`;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: look.t.bg }} contentContainerStyle={[column, { padding: 20, paddingBottom: 48 + extra }]}>
      <Stack.Screen options={{ title: ct('Find your level') }} />
      {step === 'intro' ? (
        <View>
          <LearnPhatti style={{ maxWidth: 220, alignSelf: 'center', marginBottom: 16 }} />
          <Text accessibilityRole="header" style={[typo('title', checkWord, 22 * s, 30 * s), { color: look.ink }]}>{checkWord}</Text>
          <P style={{ ...typo('body', introLine, 15 * s, 22 * s), marginVertical: 8 }}>{introLine}</P>
          <View style={{ gap: 10 }}>
            <Button title={ct('Start the check')} tone="accent" icon="arrow-forward" onPress={() => { soFar.current = { results: [], at: 0 }; setStep('quiz'); }} />
            <Button title={ct('Not now')} tone="ghost" onPress={() => backOr('/learn')} />
          </View>
        </View>
      ) : step === 'quiz' ? (
        <Round name={ct('Placement check')} questions={questions} x={x} speech={speech} passages={data.passages} words={data.words} onFinish={finish} onResult={(q, done, _ms, i) => { const { results } = soFar.current; soFar.current = { results: done.scored ? [...results, { level: q.level, correct: done.correct }] : results, at: i + 1 }; }} onExit={() => { setResult(placementStop(soFar.current.results, questions[soFar.current.at]?.level)); setStep('result'); }} exitLabel={ct('Too hard now: show me where to start')} stopwatch={false} screenReader={screenReader} onTouching={() => {}} />
      ) : (
        <View style={{ alignItems: 'center', paddingVertical: 24 }}>
          <P muted>{ct('Suggested start')}</P>
          <Text style={[typo('display', levelWord, 40 * s, 52 * s), latinText(levelWord) && { fontFamily: fonts.serifBold }, { color: look.ink }]}>{levelWord}</Text>
          <P style={{ ...typo('body', levelLine, 16 * s), textAlign: 'center' }}>{levelLine}</P>
          {state.reached > result ? <P muted style={{ textAlign: 'center', marginTop: 6 }}>{ct('You already have up to Level {n} open; that stays as it is.', { n: state.reached })}</P> : null}
          <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 16 }}>
            <Button title={ct('Start at Level {n}', { n: result })} tone="accent" icon="arrow-forward" onPress={() => { place(result); router.replace(`/learn/level?n=${result}`); }} />
            {result > 1 ? <Button title={ct('Start at Level 1 instead')} tone="ghost" onPress={() => { place(1); router.replace('/learn/level?n=1'); }} /> : null}
          </View>
        </View>
      )}
    </ScrollView>
  );
}
