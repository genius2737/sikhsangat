import React, { useCallback, useMemo, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, column, radius, typo } from '@/ui';
import { useChrome, useSaid } from '@/chrome/useChrome';
import { ScrollTop } from '@/scrollTop';
import { LearnPhatti } from '@/art';
import { StateNote } from '@/page/parts';
import { useMiniPlayerSpace } from '@/listen/placement';
import { useCourse, useCourseData, useCourseExperience, useExperience, useLearn, useLearnData, useLook, useScreenReader, useToday } from '@/learn/hooks';
import { useLessonSpeech } from '@/gurmukhi/useLessonSpeech';
import { Round, Solved } from '@/learn/games';
import {
  courseGame, courseReview, Experience, GameId, gamePool, gameQuestion, GAMES, gameRound, itemLabel, LAST_LEVEL, LEVELS, makeRound, passageRound, Question,
} from '@/learn/logic';
import {
  adaptExperience, AdaptState, addedMessage, isQuick, levelDownMessage, levelUpMessage, lookAlike, masteredIn, masteredMessage, MOVE_ON, offerDue, roundKeys,
  slippedMessage, START_OPEN, STAY_MESSAGE, stepMs, tierOf, TIERS, TOP,
} from '@/learn/adapt';
import { adaptNow, useAdapt } from '@/learn/adaptStore';
import { GameButton, LText } from '@/learn/components';
import { GamesGate } from '@/learn/screens';
import { GameIntroVoice } from '@/voice/components';
import { backOr, LearnButton } from '@/learn/wayOn';

export default function PlayScreen() {
  return <GamesGate><Play /></GamesGate>;
}

function Play() {
  const ct = useChrome();
  const said = useSaid('learn'); // what the coach and the harder and easier games say (src/learn/adapt.ts)
  const { level: rawLevel, game: rawGame, passage, step: rawStep, review } = useLocalSearchParams<{ level?: string; game?: string; passage?: string; step?: string; review?: string }>();
  const game = GAMES.find((g) => g.id === rawGame)?.id as GameId | undefined;
  const level = Math.min(LAST_LEVEL, Math.max(1, Math.floor(Number(rawLevel)) || 1));
  const { state, ready: learnReady, answer: learnAnswer } = useLearn();
  // From the step-by-step course (?step=): only what has been learned so far, saved to the course's review boxes.
  const cd = useCourseData();
  const { course, ready: courseReady, answer: courseAnswer } = useCourse();
  const inCourse = rawStep != null;
  const step = Math.min(cd.steps.length - 1, Math.max(0, Math.floor(Number(rawStep)) || 0));
  const adapt = useAdapt();
  const ready = learnReady && adapt.ready && (!inCourse || courseReady);
  const answer = inCourse ? courseAnswer : learnAnswer;
  const plainX = useExperience();
  const courseX = useCourseExperience();
  const x = inCourse ? courseX : plainX;
  const data = useLearnData();
  // Every game adapts its difficulty. Free play from the Games list also opens new items: one after a solid round, more after a Yes.
  const gated = !!game && !inCourse;
  const pool = useMemo(() => (game && gated ? gamePool(game, state.reached, data, x) : null), [game, gated, state.reached, data, x]);
  const trackId = pool && game ? `${game}:${pool.name}` : inCourse ? `course:${game ?? 'review'}` : `level:${level}`;
  const open = game && gated ? START_OPEN[game] : 0;
  const tier = tierOf(adapt.state, trackId);
  const ax = useMemo(() => adaptExperience(x, tier), [x, tier]);
  const { t } = useLook(ax);
  const speech = useLessonSpeech(x.speechRate);
  const screenReader = useScreenReader();
  const today = useToday();
  const extra = useMiniPlayerSpace();
  const [round, setRound] = useState(0);
  const [scroll, setScroll] = useState(true);
  const scroller = useRef<ScrollView>(null);
  const toTop = useCallback(() => scroller.current?.scrollTo({ y: 0, animated: false }), []);
  const onTouching = useCallback((on: boolean) => setScroll(!on), []);

  // An adaptive round: the items come from roundKeys (open items, the coach's missed ones first, some mastered ones
  // mixed back in), and wrong answers become look-alikes at the harder tiers.
  const adaptive = (xx: Experience, count: number, s: AdaptState): Question[] => {
    if (!game || !pool) return [];
    const keys = (n: number, distinct = false) => roundKeys(s, trackId, pool.keys, open, n, Math.random, adapt.missed, distinct);
    const qs = game === 'match-pairs'
      ? Array.from({ length: count }, () => gameQuestion(game, keys(xx.pairs, true), state.reached, data, xx))
      : keys(count).map((k) => gameQuestion(game, [k], state.reached, data, xx));
    return qs.filter((q): q is Question => !!q).map((q) => lookAlike(q, xx, adapt.data, Math.random));
  };
  // A new round only on "Play again": saved answers (state.items, the adaptive scores) are left out of the deps on
  // purpose, so saving an answer never reshuffles the question on screen. The tier is read once, when the round starts.
  const base = useMemo(() => {
    if (!ready) return [];
    const xx = adaptExperience(x, tierOf(adaptNow(), trackId));
    const shaped = (qs: Question[]) => qs.map((q) => lookAlike(q, xx, adapt.data, Math.random));
    // The course keeps to what it has taught, so its wrong answers are never swapped for look-alikes from outside it.
    if (inCourse) return review ? courseReview(cd, step, xx, Math.random, course, today) : game ? courseGame(game, step, cd, xx) : [];
    if (game) return adaptive(xx, game === 'match-pairs' ? Math.max(2, Math.ceil(xx.roundLength / 3)) : xx.roundLength, adaptNow());
    if (level === 7 && passage) return passageRound(data, String(passage), xx);
    return shaped(makeRound(level, data, xx, Math.random, state.items, today));
  }, [ready, round, game, level, passage, data, x, inCourse, step, review, cd]);
  // After a tier change or a Yes, the questions still to come are made again at the new difficulty.
  const [patch, setPatch] = useState<{ round: number; list: Question[] } | null>(null);
  const questions = patch && patch.round === round ? patch.list : base;
  const remake = (from: number, tierNow: number) => {
    if (!gated) return;
    const rest = adaptive(adaptExperience(x, tierNow), questions.length - from - 1, adaptNow());
    setPatch({ round, list: [...questions.slice(0, from + 1), ...rest] });
  };

  // What the learner is told under the question they just solved.
  const [note, setNote] = useState<{ round: number; i: number; lines: string[] } | null>(null);
  const say = (i: number, lines: string[]) => setNote((n) => ({ round, i, lines: [...(n && n.round === round && n.i === i ? n.lines : []), ...lines.filter(Boolean)] }));
  const label = (k: string) => said(itemLabel(k, data));
  const onResult = (q: Question, s: Solved, ms: number, i: number) => {
    if (!s.scored) return;
    const answers = s.answers.filter((a) => a.counts !== false).map((a) => ({ key: a.key, correct: a.correct }));
    if (!answers.length) return;
    const ev = adapt.record(trackId, answers, s.correct, isQuick(x.age, stepMs(q, ms)), open);
    say(i, [
      ev.up ? levelUpMessage(ev.tier) : '', ev.down ? levelDownMessage(ev.tier) : '',
      masteredMessage(ev.mastered.map(label)), slippedMessage(ev.slipped.map(label)),
    ]);
    if (ev.up || ev.down) remake(i, ev.tier);
  };
  const due = !!pool && offerDue(adapt.state, trackId, pool.keys, open);
  const track = adapt.state.tracks[trackId];
  const yes = (i: number) => {
    if (!pool) return;
    const added = adapt.accept(trackId, pool.keys, open);
    say(i, [addedMessage(added.map(label))]);
    remake(i, tierOf(adaptNow(), trackId));
  };
  const stay = (i: number) => { adapt.decline(trackId, open); say(i, [STAY_MESSAGE]); };
  // The round is over: a solid one brings one new item in by itself, and says which.
  const roundOver = (results: { correct: boolean }[]) => {
    if (!pool) return;
    const added = adapt.roundDone(trackId, pool.keys, open, results.filter((r) => r.correct).length, results.length);
    if (added.length) say(questions.length - 1, [addedMessage(added.map(label))]);
  };
  const offer = (i: number) => (due ? (
    <View accessibilityLiveRegion="polite" style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 14, gap: 10 }}>
      <LText x={ax} bold center>{ct(MOVE_ON)}</LText>
      {track?.choice === 'stay' ? <LText x={ax} muted center>{ct('Last time you chose to keep practising here. That is fine too.')}</LText> : null}
      <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        <GameButton title={ct('Yes')} icon="arrow-forward" tone="accent" onPress={() => yes(i)} x={ax} />
        <GameButton title={ct('Keep practising here')} onPress={() => stay(i)} x={ax} />
      </View>
    </View>
  ) : null);
  const notice = (i: number) => {
    const lines = note && note.round === round && note.i === i ? note.lines : [];
    return <>{lines.map((l, k) => <LText key={k} x={ax} bold center>{said(l)}</LText>)}{offer(i)}</>;
  };

  const gameName = game ? ct(GAMES.find((g) => g.id === game)!.title) : ct('Game');
  const title = inCourse ? (review ? ct('Review') : ct('Step {n}: {game}', { n: step + 1, game: gameName }))
    : game ? gameName : ct('Level {n}: {title}', { n: level, title: ct(LEVELS[level - 1].title) });
  // Kept for My progress in English, and shown there in the language of the day it is read.
  const gameEn = game ? GAMES.find((g) => g.id === game)!.title : 'Game';
  const roundName = inCourse ? (review ? 'Review' : `Step ${step + 1}: ${gameEn}`) : game ? gameEn : `Level ${level}: ${LEVELS[level - 1].title}`;
  const locked = !inCourse && !game && level > state.reached;
  const openNow = pool ? Math.min(pool.keys.length, track?.intro || open) : 0;
  const tierName = ct(TIERS[tier].name);
  const poolLabel = pool ? ct(pool.label) : '';
  const tierLine = `${tierName}${pool ? ` · ${ct('{open} of {total} {label}', { open: openNow, total: pool.keys.length, label: poolLabel })} · ${ct('{n} mastered', { n: masteredIn(adapt.state, pool.keys) })}` : ''}`;
  const tierLabel = ct('Difficulty: {name}, {n} of {total}. It changes by itself as you play.', { name: tierName, n: tier + 1, total: TOP + 1 })
    + (pool ? ` ${ct('{open} of {total} {label} open, {mastered} mastered.', { open: openNow, total: pool.keys.length, label: poolLabel, mastered: masteredIn(adapt.state, pool.keys) })}` : '');
  return (
    <ScrollView ref={scroller} scrollEnabled={scroll} style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20, paddingBottom: 48 + extra }]} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title }} />
      {!ready ? null : locked ? (
        <StateNote art={LearnPhatti} body={ct('This level is not open yet. Reach 80% in Level {before} first, or take the placement check.', { before: level - 1 })}>
          <Button title={ct('Find your level')} icon="arrow-forward" onPress={() => router.push('/learn/placement')} />
          <LearnButton />
        </StateNote>
      ) : (
        <>
          {game ? <GameIntroVoice game={game} /> : null}
          <ScrollTop.Provider value={toTop}>
          <Round
            key={round}
            name={roundName}
            questions={questions}
            x={ax}
            speech={speech}
            passages={data.passages}
            words={data.words}
            onAnswer={answer}
            onResult={onResult}
            onFinish={gated ? roundOver : undefined}
            notice={notice}
            finishExtra={(
              <View style={{ alignSelf: 'stretch', gap: 10 }}>
                {offer(questions.length - 1)}
                {note && note.round === round && note.i === questions.length - 1 ? note.lines.map((l, k) => <LText key={k} x={ax} center>{said(l)}</LText>) : null}
                <GameButton title={ct('See my progress')} icon="stats-chart-outline" onPress={() => router.push('/learn/progress')} x={ax} />
              </View>
            )}
            onRestart={() => setRound((r) => r + 1)}
            onExit={() => backOr('/learn')}
            stopwatch={state.timer && x.timerAllowed}
            screenReader={screenReader}
            onTouching={onTouching}
          />
          </ScrollTop.Provider>
          {/* How hard the game is now: under the question, so the question comes first. */}
          <View
            accessible
            accessibilityLabel={tierLabel}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 20, justifyContent: 'center', flexWrap: 'wrap' }}
          >
            <View style={{ flexDirection: 'row', gap: 4 }}>
              {TIERS.map((_, k) => <View key={k} style={{ width: 10, height: 10, borderRadius: radius.round, backgroundColor: k <= tier ? t.accent : t.track }} />)}
            </View>
            <Text style={[typo('small', tierLine, 13 * ax.textScale), { color: t.sub }]}>{tierLine}</Text>
          </View>
        </>
      )}
    </ScrollView>
  );
}
