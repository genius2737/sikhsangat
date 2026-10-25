import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Card, P } from '@/ui';
import { useMiniPlayerSpace } from '@/listen/placement';
import { useCourse, useCourseData, useCourseExperience, useExperience, useLearn, useLearnData, useLook, useScreenReader, useSpeech, useToday } from '@/learn/hooks';
import { Round } from '@/learn/games';
import { courseGame, courseReview, GameId, GAMES, gameRound, LAST_LEVEL, LEVELS, makeRound, passageRound, stepOpen } from '@/learn/logic';
import { GamesGate } from '@/learn/screens';

export default function PlayScreen() {
  return <GamesGate><Play /></GamesGate>;
}

function Play() {
  const { level: rawLevel, game: rawGame, passage, step: rawStep, review } = useLocalSearchParams<{ level?: string; game?: string; passage?: string; step?: string; review?: string }>();
  const game = GAMES.find((g) => g.id === rawGame)?.id as GameId | undefined;
  const level = Math.min(LAST_LEVEL, Math.max(1, Number(rawLevel) || 1));
  const { state, ready: learnReady, answer: learnAnswer } = useLearn();
  // From the step-by-step course (?step=): only what has been learned so far, saved to the course's review boxes.
  const cd = useCourseData();
  const { course, ready: courseReady, answer: courseAnswer } = useCourse();
  const inCourse = rawStep != null;
  const step = Math.min(cd.steps.length - 1, Math.max(0, Math.floor(Number(rawStep)) || 0));
  const ready = learnReady && (!inCourse || courseReady);
  const answer = inCourse ? courseAnswer : learnAnswer;
  const plainX = useExperience();
  const courseX = useCourseExperience();
  const x = inCourse ? courseX : plainX;
  const { t } = useLook(x);
  const data = useLearnData();
  const speech = useSpeech(x.speechRate);
  const screenReader = useScreenReader();
  const today = useToday();
  const extra = useMiniPlayerSpace();
  const [round, setRound] = useState(0);
  const [scroll, setScroll] = useState(true);
  const onTouching = useCallback((on: boolean) => setScroll(!on), []);
  // A new round only on "Play again": saved answers (state.items) are left out of the deps on purpose,
  // so saving an answer never reshuffles the question on screen.
  const questions = useMemo(() => {
    if (!ready) return [];
    if (inCourse) return review ? courseReview(cd, step, x, Math.random, course, today) : game ? courseGame(game, step, cd, x) : [];
    if (game) return gameRound(game, state.reached, data, x);
    if (level === 7 && passage) return passageRound(data, String(passage), x);
    return makeRound(level, data, x, Math.random, state.items, today);
  }, [ready, round, game, level, passage, data, x, inCourse, step, review, cd]);

  const title = inCourse ? (review ? 'Review' : `Step ${step + 1}: ${game ? GAMES.find((g) => g.id === game)!.title : 'Game'}`)
    : game ? GAMES.find((g) => g.id === game)!.title : `Level ${level}: ${LEVELS[level - 1].title}`;
  const locked = inCourse ? !stepOpen(course, cd.steps, step) : !game && level > state.reached;
  return (
    <ScrollView scrollEnabled={scroll} style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 48 + extra }} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title }} />
      {!ready ? null : locked ? (
        <Card><P>{inCourse ? `This step is not open yet. Pass the quick check in step ${step} first.` : `This level is not open yet. Reach 80% in Level ${level - 1} first, or take the placement check.`}</P></Card>
      ) : (
        <Round
          key={round}
          questions={questions}
          x={x}
          speech={speech}
          passages={data.passages}
          words={data.words}
          onAnswer={answer}
          onRestart={() => setRound((r) => r + 1)}
          onExit={() => router.back()}
          stopwatch={state.timer && x.timerAllowed}
          screenReader={screenReader}
          onTouching={onTouching}
        />
      )}
    </ScrollView>
  );
}
