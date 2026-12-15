import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Button, fonts, P, type } from '@/ui';
import { LearnPhatti } from '@/art';
import { useMiniPlayerSpace } from '@/listen/placement';
import { useExperience, useLearn, useLearnData, useLook, useScreenReader, useSpeech } from '@/learn/hooks';
import { Round, RoundResult } from '@/learn/games';
import { LEVELS, placementLevel, placementQuestions } from '@/learn/logic';
import { GamesGate } from '@/learn/screens';

// A short check (two questions from each of levels 1 to 6). It opens levels but never closes one,
// and its answers are not saved as practice.
export default function PlacementScreen() {
  return <GamesGate><Placement /></GamesGate>;
}

function Placement() {
  const { state, place } = useLearn();
  const x = useExperience();
  const look = useLook(x);
  const data = useLearnData();
  const speech = useSpeech(x.speechRate);
  const screenReader = useScreenReader();
  const extra = useMiniPlayerSpace();
  const [step, setStep] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [result, setResult] = useState(1);
  const questions = useMemo(() => placementQuestions(data, x), [data, x]);
  const s = x.textScale;
  const finish = (r: RoundResult[]) => { setResult(placementLevel(r)); setStep('result'); };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: look.t.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 48 + extra }}>
      <Stack.Screen options={{ title: 'Find your level' }} />
      {step === 'intro' ? (
        <View>
          <LearnPhatti style={{ maxWidth: 220, alignSelf: 'center', marginBottom: 16 }} />
          <Text accessibilityRole="header" style={[type.title, { color: look.ink, fontSize: 22 * s, lineHeight: 30 * s }]}>A short check</Text>
          <P style={{ fontSize: 15 * s, lineHeight: 22 * s, marginVertical: 8 }}>About 12 questions, from sounds up to sentences. There is no timer and nothing is lost: it only opens levels, and every earlier level stays open.</P>
          <View style={{ gap: 10 }}>
            <Button title="Start the check" onPress={() => setStep('quiz')} />
            <Button title="Not now" tone="ghost" onPress={() => router.back()} />
          </View>
        </View>
      ) : step === 'quiz' ? (
        <Round name="Placement check" questions={questions} x={x} speech={speech} passages={data.passages} words={data.words} onFinish={finish} onExit={() => router.back()} stopwatch={false} screenReader={screenReader} onTouching={() => {}} />
      ) : (
        <View style={{ alignItems: 'center', paddingVertical: 24 }}>
          <P muted>Suggested start</P>
          <Text style={{ fontFamily: fonts.serifBold, color: look.ink, fontSize: 40 * s, lineHeight: 52 * s }}>Level {result}</Text>
          <P style={{ fontSize: 16 * s, textAlign: 'center' }}>{LEVELS[result - 1].title}: {LEVELS[result - 1].about}</P>
          {state.reached > result ? <P muted style={{ textAlign: 'center', marginTop: 6 }}>You already have up to Level {state.reached} open; that stays as it is.</P> : null}
          <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 16 }}>
            <Button title={`Start at Level ${result}`} onPress={() => { place(result); router.replace(`/learn/level?n=${result}`); }} />
            <Button title="Start at Level 1 instead" tone="ghost" onPress={() => { place(1); router.replace('/learn/level?n=1'); }} />
          </View>
        </View>
      )}
    </ScrollView>
  );
}
