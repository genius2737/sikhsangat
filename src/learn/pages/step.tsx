import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollTop } from '@/scrollTop';
import { Platform, ScrollView, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { FavButton } from '@/favourites/FavSheet';
import { HowButton } from '@/howto/Button';
import { fonts, GURMUKHI_LINE, latinText, ProgressBar, radius, typo, column } from '@/ui';
import { useChrome, useSaid } from '@/chrome/useChrome';
import { useMiniPlayerSpace } from '@/listen/placement';
import { useCourse, useCourseData, useCourseExperience, useCoursePath, useLook, useScreenReader, useSpeech, useToday } from '@/learn/hooks';
import { GameButton, HearIt, LText } from '@/learn/components';
import { Round, RoundResult } from '@/learn/games';
import { checkResult, courseGames, GAMES, isReadAlong, splitBody, stepCheck, stepPages, tryQuestion } from '@/learn/logic';
import { GamesGate } from '@/learn/screens';
import { MissedCard, useMissedCount } from '@/learn/CoachCard';
import { Fold, LessonBar, ReadMore } from '@/learn/home';
import { TryIt } from '@/learn/TryIt';
import { CapText } from '@/display/Text';
import { SpeakRow } from '@/gurmukhi/SoundParts';
import { joinSpeech } from '@/gurmukhi/joinSpeech';
import { useSound } from '@/gurmukhi/useSound';
import { LearnPageVoice } from '@/voice/components';
import { backOr } from '@/learn/wayOn';

// One step of the course (?n=0 is step 1): its pages, each with something to hear, to see and to try at once, and Back and
// Next in a bar that never moves; then a quick check, then the next step. Play a game uses only what has been learned so far. The two Gurbani steps are read along instead: no check, no
// score, no game after them, and only a person's recording can be heard (src/learn/sacred.ts).
export default function StepScreen() {
  return <GamesGate><Step /></GamesGate>;
}

function Step() {
  const ct = useChrome();
  const say = useSaid('learn'); // the lesson's own lines (src/learn/lessonText.ts); what holds Gurbani, or is not there, stays as written
  const { n: raw } = useLocalSearchParams<{ n?: string }>();
  const d = useCourseData();
  const steps = d.steps;
  const index = Math.min(steps.length - 1, Math.max(0, Math.floor(Number(raw)) || 0));
  const step = steps[index];
  const readAlong = isReadAlong(step);
  const { course, ready, answer, finish, read, page: savePage } = useCourse();
  const path = useCoursePath(); // feat_learn_gurmukhi_v2: a passed unit opens its game level at once
  // feat_learn_gurmukhi_v2 with Gurmukhi sound on: the owner's approved recordings come first, then the phone's voice,
  // each labelled, the same as in Alphabet and sounds.
  const sound = useSound(path.on);
  const recorded = path.on && sound.enabled;
  const x = useCourseExperience();
  const look = useLook(x);
  const { t } = look;
  const speech = useSpeech(x.speechRate);
  const canHear = (text: string) => speech.available || (recorded && sound.source(text).kind !== 'none');
  const screenReader = useScreenReader();
  const today = useToday();
  const extra = useMiniPlayerSpace();
  const pages = useMemo(() => stepPages(d, index), [d, index]);
  const [page, setPage] = useState<number | null>(null);
  const [phase, setPhase] = useState<'pages' | 'check' | 'games' | 'read'>('pages');
  const [attempt, setAttempt] = useState(0);
  const [gamesOpen, setGamesOpen] = useState(false);
  const [resumed, setResumed] = useState(false); // opened again in the middle: the page says so, with a way back to the start
  const [scroll, setScroll] = useState(true);
  const onTouching = useCallback((on: boolean) => setScroll(!on), []);
  const scroller = useRef<ScrollView>(null);
  const toTop = useCallback(() => scroller.current?.scrollTo({ y: 0, animated: false }), []);
  // Start where the learner left off in this step; a step already passed starts from its first page again.
  useEffect(() => {
    if (!ready || page != null) return;
    const at = course.passed.includes(step.id) ? 0 : Math.min(course.page[step.id] ?? 0, pages.length - 1);
    setPage(at); setResumed(at > 0);
  }, [ready, page, course.page, course.passed, step.id, pages.length]);
  // A new check only when one starts; saving answers must not reshuffle the question on screen.
  const questions = useMemo(() => (phase === 'check' ? stepCheck(d, index, x, Math.random, course, today) : []), [phase, attempt, d, index, x]);
  const games = useMemo(() => courseGames(index, d, x), [index, d, x]);
  // One small question about the page just read. Made once for each page, so nothing on it moves while it is answered.
  const tryIt = useMemo(() => (phase === 'pages' && page != null ? tryQuestion(d, index, page, x) : null), [phase, d, index, page, x]);
  const missed = useMissedCount(index);
  const s = x.textScale;
  // The name a favourite is kept under. The top bar shows the step's name alone: with the number it was cut off, and the page says it.
  const title = ct('Step {n}: {title}', { n: index + 1, title: say(step.title) });
  if (!ready || page == null) return <ScrollView style={{ flex: 1, backgroundColor: t.bg }}><Stack.Screen options={{ title: say(step.title) }} /></ScrollView>;

  const passed = course.passed.includes(step.id);
  const go = (p: number) => { sound.stop(); setResumed(false); const next = Math.max(0, Math.min(pages.length - 1, p)); setPage(next); savePage(step.id, next); };
  const pg = pages[page];
  // One letter or sign alone is drawn as large as the page allows; a row of letters or a line of words, smaller.
  const size = pg?.big ? Array.from(pg.big).length : 0;
  const bigSize = (size > 12 ? 30 : size > 4 ? 60 : 88) * Math.min(s, 1.3);

  const gamesLine = ct('These games only use what you have learned up to step {n}.', { n: index + 1 });
  const stepLine = `${ct('Step {n} of {total}', { n: index + 1, total: steps.length })}${passed ? ` · ${ct('passed')}` : ''}`;
  const pageLine = ct('Page {n} of {total}', { n: page + 1, total: pages.length });
  const hear = (text: string) => { if (recorded) sound.play(text, 'normal', x.speechRate); else speech.speak(text); };
  const pgLines = pg ? pg.body.map(say) : [];
  const split = pg ? splitBody(step, pg) : { open: 0, more: false };
  const moreWords = { more: ct('Read more'), less: ct('Show less') };
  const stoppedHere = ct('You stopped here last time.');
  const pgTitle = pg ? say(pg.title) : '', pgRoman = pg?.roman ? say(pg.roman) : '';
  const newWords = ct('New words');
  const noRecording = ct('No one has recorded this yet, and a computer voice never reads Gurbani here. Please learn its sound from a Giani or a teacher.');
  const readDone = ct('You have read this step along. Well done.');
  const readNote = ct('Gurbani is read along here, slowly and with respect. There is no check and no score.');
  const noVoice =ct('This phone has no Punjabi voice yet');
  const hindiVoice = ct('Until it has one, a Hindi computer voice reads the sounds Hindi shares with Punjabi: close, but not exact. The tonal letters (ਘ ਝ ਢ ਧ ਭ) are left for a recording.');
  const hindiNow = recorded && !!pg?.say && sound.source(pg.say).kind === 'hindi';
  const android = Platform.OS === 'android';
  const voiceHelp = hindiNow
    ? (android ? ct("For the real Punjabi sound you can add one: open Settings, then Accessibility, then Text-to-speech output, choose Google's engine and install the Punjabi (India) voice. Then close and open the app again.")
      : ct('For the real Punjabi sound, ask a Punjabi reader to say the letters with you.'))
    : (android ? ct("So the sounds are written in English letters. You can add one: open Settings, then Accessibility, then Text-to-speech output, choose Google's engine and install the Punjabi (India) voice. Then close and open the app again. It is a computer voice, so check Gurbani with a Giani or teacher.")
      : ct('So the sounds are written in English letters. This device has no Punjabi text-to-speech voice, so ask a Punjabi reader to say the letters with you.'));
  const gameList = (
    <View style={{ gap: 10 }}>
      {games.length ? games.map((g) => {
        const info = GAMES.find((y) => y.id === g)!;
        return <GameButton key={g} title={`${ct(info.title)}: ${ct(info.about)}`} icon="game-controller-outline" onPress={() => router.push(`/learn/play?step=${index}&game=${g}`)} x={x} />;
      }) : <LText x={x} muted>{ct('Games start after the first letters, in the next step.')}</LText>}
    </View>
  );

  const playWord = ct('Play a game');
  const result = (results: RoundResult[]) => {
    const r = checkResult(results, index);
    const last = index === steps.length - 1;
    const tryAgain = () => setAttempt((a) => a + 1);
    return (
      <View accessibilityLiveRegion="polite" style={{ paddingVertical: 12, gap: 12 }}>
        <LText x={x} muted center>{ct('Quick check')}</LText>
        <Text style={{ color: look.ink, fontFamily: fonts.serifBold, fontSize: 44 * s, lineHeight: 56 * s, textAlign: 'center' }}>{r.right} / {r.total}</Text>
        <LText x={x} center bold>
          {r.passed ? (last ? ct('Well done. You have finished the course.') : ct('Well done. Step {n} is finished.', { n: index + 1 })) : ct('Nearly there. There is no hurry and no limit.')}
        </LText>
        {r.passed ? null : <LText x={x} center muted>{ct('To pass, get {need} of {total} right at the first try.', { need: Math.ceil(r.total * 0.75), total: r.total })}</LText>}
        {/* One large thing to do next: the next step, or first the letters that were hard, then the check again. */}
        {r.passed && !last ? <GameButton title={ct('Next: step {n}', { n: index + 2 })} icon="arrow-forward" tone="accent" onPress={() => router.replace(`/learn/step?n=${index + 1}`)} x={x} /> : null}
        <MissedCard step={index} scale={s} />
        {r.passed ? null : <GameButton title={ct('Try the check again')} icon="refresh" tone={missed ? 'ghost' : 'accent'} onPress={tryAgain} x={x} />}
        <GameButton title={ct('Repeat the lesson')} icon="book-outline" onPress={() => { go(0); setPhase('pages'); }} x={x} />
        <Fold x={x} icon="game-controller-outline" title={playWord} detail={gamesLine} open={gamesOpen} onToggle={() => setGamesOpen(!gamesOpen)}><View style={{ paddingTop: 12 }}>{gameList}</View></Fold>
        <GameButton title={ct('All steps')} onPress={() => router.replace('/learn/course')} x={x} />
      </View>
    );
  };

  const termsBox = pg.terms?.length ? (
    <View style={{ backgroundColor: t.sand, borderRadius: radius.chip, padding: 12, gap: 6 }}>
      <Text accessibilityRole="header" style={[typo('bodyStrong', newWords, 16 * s), { color: look.ink }]}>{newWords}</Text>
      {pg.terms.map((term) => (
        <Text key={term.term} style={[typo('body', say(term.meaning), 16 * s, 24 * s), { color: look.ink }]}>
          <Text style={{ fontFamily: typo('bodyStrong', say(term.term)).fontFamily }}>{say(term.term)}</Text>: {say(term.meaning)}
        </Text>
      ))}
    </View>
  ) : null;
  const bodyLine = (line: string, i: number) => <Text key={i} style={[typo('body', line, 18 * s, 28 * s), { color: look.ink }]}>{line}</Text>;
  const lastPage = page === pages.length - 1;
  const startCheck = () => { sound.stop(); setAttempt((a) => a + 1); setPhase('check'); toTop(); };
  // The last page of a Gurbani step ends in "I have read along"; every other last page leads to the quick check.
  const bar = phase !== 'pages' ? null : (
    <LessonBar
      x={x}
      back={ct('Back')}
      onBack={() => { if (page === 0) backOr('/learn/course'); else { go(page - 1); toTop(); } }}
      next={!lastPage ? ct('Next page') : passed ? ct('Take the quick check again') : ct('Start the quick check')}
      icon={lastPage ? 'checkmark-circle-outline' : 'arrow-forward'}
      onNext={() => { if (lastPage) startCheck(); else { go(page + 1); toTop(); } }}
    >
      {!lastPage ? undefined
        : readAlong ? <GameButton title={ct('I have read along')} icon="checkmark-circle-outline" tone="accent" onPress={() => { sound.stop(); read(index); setPhase('read'); toTop(); }} x={x} />
        : undefined}
    </LessonBar>
  );

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
    <ScrollView ref={scroller} scrollEnabled={scroll} style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20, paddingBottom: bar ? 28 : 48 + extra }]} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: say(step.title), headerRight: () => <View style={{ flexDirection: 'row' }}><HowButton /><FavButton item={{ key: `lesson:${index}`, title }} /></View> }} />
      {phase === 'check' ? (
        <ScrollTop.Provider value={toTop}>
        <Round
          key={attempt}
          name={ct('Step {n} quick check', { n: index + 1 })}
          questions={questions}
          x={x}
          speech={recorded ? joinSpeech(speech, sound, x.speechRate) : speech}
          passages={[]}
          words={[]}
          onAnswer={answer}
          onFinish={(r) => finish(index, r)}
          onExit={() => setPhase('pages')}
          exitLabel={ct('Back to the lesson')}
          finishView={result}
          stopwatch={false}
          screenReader={screenReader}
          onTouching={onTouching}
        />
        </ScrollTop.Provider>
      ) : phase === 'read' ? (
        <View accessibilityLiveRegion="polite" style={{ paddingVertical: 12, gap: 12 }}>
          <LText x={x} center bold>{readDone}</LText>
          {index === steps.length - 1 ? <LText x={x} center>{ct('You have finished the course.')}</LText> : null}
          <View style={{ gap: 10, marginTop: 6 }}>
            {index < steps.length - 1 ? <GameButton title={ct('Next: step {n}', { n: index + 2 })} icon="arrow-forward" tone="accent" onPress={() => router.replace(`/learn/step?n=${index + 1}`)} x={x} /> : null}
            <GameButton title={ct('Read it again')} icon="book-outline" onPress={() => { go(0); setPhase('pages'); toTop(); }} x={x} />
            <GameButton title={ct('All steps')} onPress={() => router.replace('/learn/course')} x={x} />
          </View>
        </View>
      ) : phase === 'games' ? (
        <View style={{ gap: 12 }}>
          <Text accessibilityRole="header" style={[typo('title', playWord, 22 * s, 30 * s), { color: look.ink }]}>{playWord}</Text>
          <LText x={x} muted>{gamesLine}</LText>
          {gameList}
          <GameButton title={ct('Back to the lesson')} onPress={() => setPhase('pages')} x={x} />
        </View>
      ) : (
        <View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <LText x={x} muted>{stepLine}</LText>
            <LText x={x} muted>{pageLine}</LText>
          </View>
          <View style={{ marginBottom: 14 }}><ProgressBar value={(page + 1) / pages.length} /></View>
          {resumed ? (
            <View style={{ backgroundColor: t.sand, borderRadius: radius.chip, padding: 12, gap: 8, marginBottom: 14 }}>
              <LText x={x}>{stoppedHere}</LText>
              <GameButton title={ct('Start from the first page')} icon="refresh" onPress={() => go(0)} x={x} />
            </View>
          ) : null}
          <View style={{ gap: 10 }}>
            <Text accessibilityRole="header" style={[latinText(pgTitle) ? { fontFamily: fonts.serifBold, fontSize: 24 * s, lineHeight: 32 * s } : typo('title', pgTitle, 24 * s), { color: look.ink }]}>{pgTitle}</Text>
            {pg.big ? (
              <CapText max={size > 4 ? 1.3 : 99}>{/* a whole word stays whole at the largest words */}
                <Text style={{ fontFamily: fonts.gurmukhiBold, color: look.ink, textAlign: 'center', fontSize: bigSize, lineHeight: GURMUKHI_LINE(bigSize) }}>{pg.big}</Text>
              </CapText>
            ) : null}
            {pgRoman && pgRoman !== pg.big ? <Text style={[typo('bodyStrong', pgRoman, 18 * s, 26 * s), { color: look.ink, textAlign: 'center' }]}>{pgRoman}</Text> : null}
            {pg.say ? <View style={{ alignItems: 'center' }}>{recorded ? <SpeakRow sound={sound} text={pg.say} name={pgTitle} center rate={x.speechRate} scale={s} /> : <HearIt text={pg.say} speech={speech} x={x} />}</View> : null}
            {pg.recording ? (recorded && sound.source(pg.recording).kind === 'recording'
              ? <View style={{ alignItems: 'center' }}><SpeakRow sound={sound} text={pg.recording} name={pgTitle} center rate={x.speechRate} scale={s} /></View>
              : <LText x={x} muted center>{noRecording}</LText>) : null}
            {path.on && pg.say && speech.checked && !speech.available && !(recorded && (sound.state === 'loading' || sound.source(pg.say).kind === 'recording')) && page === pages.findIndex((p) => p.say) ? (
              <View style={{ backgroundColor: t.sand, borderRadius: radius.chip, padding: 12, gap: 4 }}>
                <Text style={[typo('bodyStrong', noVoice, 15 * s, 22 * s), { color: look.ink }]}>{noVoice}</Text>
                <ReadMore x={x} words={moreWords}>
                  {recorded && sound.source(pg.say).kind === 'hindi' ? <Text style={[typo('body', hindiVoice, 15 * s, 22 * s), { color: look.ink }]}>{hindiVoice}</Text> : null}
                  <Text style={[typo('body', voiceHelp, 15 * s, 22 * s), { color: look.ink }]}>{voiceHelp}</Text>
                </ReadMore>
              </View>
            ) : null}
            {pgLines.slice(0, split.open).map(bodyLine)}
          </View>
          {tryIt ? <TryIt key={`${index}:${page}`} q={tryIt} x={x} canHear={canHear} onHear={hear} /> : null}
          {split.more ? (
            <View style={{ marginTop: 8 }}>
              <ReadMore key={page} x={x} words={moreWords}>
                {pgLines.slice(split.open).map(bodyLine)}
                {termsBox}
              </ReadMore>
            </View>
          ) : termsBox ? <View style={{ marginTop: 14 }}>{termsBox}</View> : null}
          <LearnPageVoice step={step} index={page} page={pg} last={page === pages.length - 1} scale={s} />
          <View style={{ gap: 10, marginTop: 14 }}>
            {page > 0 ? <GameButton title={ct('Repeat the lesson')} icon="refresh" onPress={() => { go(0); toTop(); if (pages[0].say && canHear(pages[0].say)) hear(pages[0].say); }} x={x} />
              : !passed && !readAlong ? <GameButton title={ct('I know this already: take the quick check')} icon="checkmark-circle-outline" onPress={startCheck} x={x} /> : null}
          </View>
          {readAlong ? <LText x={x} muted style={{ marginTop: 6, fontSize: 14 * s }}>{readNote}</LText> : null}
          {passed && !readAlong && games.length ? <View style={{ marginTop: 10 }}><GameButton title={playWord} icon="game-controller-outline" tone="accent" onPress={() => setPhase('games')} x={x} /></View> : null}
        </View>
      )}
    </ScrollView>
    {bar}
    </View>
  );
}
