import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Card, P } from '@/ui';
import { useMiniPlayerSpace } from '@/listen/placement';
import { useExperience, useLearn, useLearnData, useLook, useScreenReader, useSpeech, useToday } from '@/learn/hooks';
import { Round } from '@/learn/games';
import { GameId, GAMES, gameRound, LAST_LEVEL, LEVELS, makeRound, passageRound } from '@/learn/logic';
import { GamesGate } from '@/learn/screens';

export default function PlayScreen() {
  return <GamesGate><Play /></GamesGate>;
}

function Play() {
  const { level: rawLevel, game: rawGame, passage } = useLocalSearchParams<{ level?: string; game?: string; passage?: string }>();
  const game = GAMES.find((g) => g.id === rawGame)?.id as GameId | undefined;
  const level = Math.min(LAST_LEVEL, Math.max(1, Number(rawLevel) || 1));
  const { state, ready, answer } = useLearn();
  const x = useExperience();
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
    if (game) return gameRound(game, state.reached, data, x);
    if (level === 7 && passage) return passageRound(data, String(passage), x);
    return makeRound(level, data, x, Math.random, state.items, today);
  }, [ready, round, game, level, passage, data, x]);

  const title = game ? GAMES.find((g) => g.id === game)!.title : `Level ${level}: ${LEVELS[level - 1].title}`;
  const locked = !game && level > state.reached;
  return (
    <ScrollView scrollEnabled={scroll} style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 48 + extra }} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title }} />
      {!ready ? null : locked ? (
        <Card><P>This level is not open yet. Reach 80% in Level {level - 1} first, or take the placement check.</P></Card>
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
