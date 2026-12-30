import React, { useCallback, useMemo, useRef, useState } from 'react';
import { ScrollTop } from '@/scrollTop';
import { ScrollView, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, column, fonts, P, typo } from '@/ui';
import { useChrome, useSaid } from '@/chrome/useChrome';
import { LearnPhatti } from '@/art';
import { useMiniPlayerSpace } from '@/listen/placement';
import { useCourseData, useCourseExperience, useExperience, useLook, useScreenReader } from '@/learn/hooks';
import { useLessonSpeech } from '@/gurmukhi/useLessonSpeech';
import { Round, RoundResult } from '@/learn/games';
import { LText } from '@/learn/components';
import { cheer, missedUnits, practiceIntro, practiceRound } from '@/learn/coach';
import { useCoach } from '@/learn/coachStore';
import { knownUnits } from '@/learn/logic';
import { GamesGate } from '@/learn/screens';
import { backOr } from '@/learn/wayOn';
import { useUndo } from '@/page/Undo';

// Practice what I missed: the letters and signs the coach saw trip the learner up, each next to its look-alikes.
// ?step=n (from the course) keeps it to what steps 1..n+1 have taught.
export default function MissedScreen() {
  return <GamesGate><Missed /></GamesGate>;
}

function Missed() {
  const { step: rawStep } = useLocalSearchParams<{ step?: string }>();
  const inCourse = rawStep != null;
  const cd = useCourseData();
  const step = Math.min(cd.steps.length - 1, Math.max(0, Math.floor(Number(rawStep)) || 0));
  const known = useMemo(() => (inCourse ? knownUnits(cd.steps, step) : undefined), [inCourse, cd.steps, step]);
  const courseX = useCourseExperience();
  const plainX = useExperience();
  const x = inCourse ? courseX : plainX;
  const look = useLook(x);
  const { t } = look;
  const speech = useLessonSpeech(x.speechRate);
  const screenReader = useScreenReader();
  const extra = useMiniPlayerSpace();
  const { state, ready, data, clear } = useCoach();
  const [round, setRound] = useState(0);
  const [scroll, setScroll] = useState(true);
  const onTouching = useCallback((on: boolean) => setScroll(!on), []);
  const scroller = useRef<ScrollView>(null);
  const toTop = useCallback(() => scroller.current?.scrollTo({ y: 0, animated: false }), []);
  // A new round only when one starts: getting an answer right changes the list, and must not reshuffle the screen.
  const questions = useMemo(() => (ready ? practiceRound(state, data, x, Math.random, known) : []), [ready, round, data, x, known]);
  const left = ready ? missedUnits(state, known).length : 0;
  const s = x.textScale;
  const ct = useChrome();
  const say = useSaid('learn');
  const introLine = say(practiceIntro(questions.length));
  const undo = useUndo(ct('Undo')); // the list is cleared at one tap
  const keptLine = ct('The list is kept on this phone unless you save online.');

  const finish = (results: RoundResult[]) => {
    const right = results.filter((r) => r.correct).length;
    return (
      <View accessibilityLiveRegion="polite" style={{ paddingVertical: 12, gap: 12 }}>
        <LText x={x} muted center>{ct('Practice what I missed')}</LText>
        <Text style={{ color: look.ink, fontFamily: fonts.serifBold, fontSize: 44 * s, lineHeight: 56 * s, textAlign: 'center' }}>{right} / {results.length}</Text>
        <LText x={x} center bold>{left ? `${say(cheer(x.age, right))} ${left === 1 ? ct('One is still on your list.') : ct('{n} are still on your list.', { n: left })}` : ct('Your list is clear. Well done!')}</LText>
        {left ? <Button title={ct('Practise again')} icon="refresh" onPress={() => setRound((r) => r + 1)} /> : null}
        <Button title={ct('Back')} tone="ghost" onPress={() => backOr('/learn')} />
      </View>
    );
  };

  return (
    <ScrollView ref={scroller} scrollEnabled={scroll} style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20, paddingBottom: 48 + extra, gap: 12 }]} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: ct('Practice what I missed') }} />
      {!ready ? null : (
        <>
          {questions.length ? null : <LearnPhatti style={{ maxWidth: 200, alignSelf: 'center' }} />}
          <P style={{ ...typo('body', introLine, 16 * s, 24 * s), textAlign: questions.length ? 'left' : 'center' }}>{introLine}</P>
          {questions.length ? (
            <ScrollTop.Provider value={toTop}>
            <Round
              key={round}
              name={ct('Practice what I missed')}
              questions={questions}
              x={x}
              speech={speech}
              passages={[]}
              words={[]}
              onExit={() => backOr('/learn')}
              exitLabel={ct('Stop for now')}
              finishView={finish}
              stopwatch={false}
              screenReader={screenReader}
              onTouching={onTouching}
            />
            </ScrollTop.Provider>
          ) : <Button title={ct('Back')} tone="ghost" onPress={() => backOr('/learn')} />}
          {Object.keys(state.miss).length ? (
            <View style={{ borderTopWidth: look.border, borderTopColor: look.line, paddingTop: 12, marginTop: 12, gap: 10 }}>
              <P muted style={typo('body', keptLine, 14 * s, 20 * s)}>{keptLine}</P>
              <Button title={ct('Clear my list')} tone="ghost" onPress={() => undo.offer(ct('Your list was cleared.'), clear())} />
            </View>
          ) : null}
          {undo.bar}
        </>
      )}
    </ScrollView>
  );
}
