import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollTop } from '@/scrollTop';
import { Platform, ScrollView, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { FavButton } from '@/favourites/FavSheet';
import { fonts, GURMUKHI_LINE, P, ProgressBar, radius, type, typo } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { useMiniPlayerSpace } from '@/listen/placement';
import { useCourse, useCourseData, useCourseExperience, useCoursePath, useLook, useScreenReader, useSpeech, useToday } from '@/learn/hooks';
import { GameButton, HearIt, LText } from '@/learn/components';
import { Round, RoundResult } from '@/learn/games';
import { checkResult, courseGames, GAMES, isReadAlong, stepCheck, stepOpen, stepPages } from '@/learn/logic';
import { GamesGate } from '@/learn/screens';
import { MissedCard } from '@/learn/CoachCard';
import { SpeakRow } from '@/gurmukhi/SoundParts';
import { useSound } from '@/gurmukhi/useSound';
import { LearnPageVoice } from '@/voice/components';

// One step of the course (?n=0 is step 1): its pages with Back, Repeat and Next, then a quick check,
// then Play a game with only what has been learned so far. The two Gurbani steps are read along instead: no check, no
// score, no game after them, and only a person's recording can be heard (src/learn/sacred.ts).
export default function StepScreen() {
  return <GamesGate><Step /></GamesGate>;
}

function Step() {
  const ct = useChrome();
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
  const [scroll, setScroll] = useState(true);
  const onTouching = useCallback((on: boolean) => setScroll(!on), []);
  const scroller = useRef<ScrollView>(null);
  const toTop = useCallback(() => scroller.current?.scrollTo({ y: 0, animated: false }), []);
  // Start where the learner left off in this step.
  useEffect(() => { if (ready && page == null) setPage(Math.min(course.page[step.id] ?? 0, pages.length - 1)); }, [ready, page, course.page, step.id, pages.length]);
  // A new check only when one starts; saving answers must not reshuffle the question on screen.
  const questions = useMemo(() => (phase === 'check' ? stepCheck(d, index, x, Math.random, course, today) : []), [phase, attempt, d, index, x]);
  const games = useMemo(() => courseGames(index, d, x), [index, d, x]);
  const s = x.textScale;
  // The page's own text (its title, big letters, body lines and new words) is lesson content and stays as it is.
  const title = ct('Step {n}: {title}', { n: index + 1, title: ct(step.title) });
  if (!ready || page == null) return <ScrollView style={{ flex: 1, backgroundColor: t.bg }}><Stack.Screen options={{ title }} /></ScrollView>;

  const open = stepOpen(course, steps, index);
  const passed = course.passed.includes(step.id);
  const go = (p: number) => { sound.stop(); const next = Math.max(0, Math.min(pages.length - 1, p)); setPage(next); savePage(step.id, next); };
  const pg = pages[page];
  const long = pg?.big ? Array.from(pg.big).length > 12 : false;

  const openLine = ct('This step opens when you pass the quick check in step {n}.', { n: index });
  const gamesLine = ct('These games only use what you have learned up to step {n}.', { n: index + 1 });
  const stepLine = `${ct('Step {n} of {total}', { n: index + 1, total: steps.length })}${passed ? ` · ${ct('passed')}` : ''}`;
  const pageLine = ct('Page {n} of {total}', { n: page + 1, total: pages.length });
  const repeatLine = ct('Repeat goes back to the first page of this step.') + (pages[0].say && canHear(pages[0].say) ? ` ${ct('It says the page again.')}` : '');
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
    return (
      <View accessibilityLiveRegion="polite" style={{ paddingVertical: 12, gap: 12 }}>
        <LText x={x} muted center>{ct('Quick check')}</LText>
        <Text style={{ color: look.ink, fontFamily: fonts.serifBold, fontSize: 44 * s, lineHeight: 56 * s, textAlign: 'center' }}>{r.right} / {r.total}</Text>
        <LText x={x} center bold>
          {r.passed ? (last ? ct('Well done. You have finished the course.') : ct('Step {n} passed. Step {next} is open.', { n: index + 1, next: index + 2 })) : ct('Not yet. Read the step again, then try the check once more. There is no limit.')}
        </LText>
        {r.passed ? null : <LText x={x} center muted>{ct('To pass, get {need} of {total} right at the first try.', { need: Math.ceil(r.total * 0.75), total: r.total })}</LText>}
        <MissedCard step={index} scale={s} />
        <Text accessibilityRole="header" style={[typo('heading', playWord, 18 * s), { color: look.ink, marginTop: 6 }]}>{playWord}</Text>
        {gameList}
        <View style={{ gap: 10, marginTop: 6 }}>
          {r.passed && !last ? <GameButton title={ct('Next: step {n}', { n: index + 2 })} icon="arrow-forward" tone="primary" onPress={() => router.replace(`/learn/step?n=${index + 1}`)} x={x} /> : null}
          {r.passed ? null : <GameButton title={ct('Try the check again')} icon="refresh" tone="primary" onPress={() => setAttempt((a) => a + 1)} x={x} />}
          <GameButton title={ct('Repeat the lesson')} icon="book-outline" onPress={() => { go(0); setPhase('pages'); }} x={x} />
          <GameButton title={ct('All steps')} onPress={() => router.replace('/learn/course')} x={x} />
        </View>
      </View>
    );
  };

  return (
    <ScrollView ref={scroller} scrollEnabled={scroll} style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 48 + extra }} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title, headerRight: () => <FavButton item={{ key: `lesson:${index}`, title }} /> }} />
      {!open ? (
        <View style={{ gap: 12 }}><P style={typo('body', openLine, 16 * s, 24 * s)}>{openLine}</P><GameButton title={ct('Go to step 1 of the course')} onPress={() => router.replace('/learn/course')} x={x} /></View>
      ) : phase === 'check' ? (
        <ScrollTop.Provider value={toTop}>
        <Round
          key={attempt}
          name={ct('Step {n} quick check', { n: index + 1 })}
          questions={questions}
          x={x}
          speech={speech}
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
            {index < steps.length - 1 ? <GameButton title={ct('Next: step {n}', { n: index + 2 })} icon="arrow-forward" tone="primary" onPress={() => router.replace(`/learn/step?n=${index + 1}`)} x={x} /> : null}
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
          <View style={{ gap: 10, paddingBottom: 14, borderBottomWidth: look.border, borderBottomColor: look.line }}>
            <Text accessibilityRole="header" style={{ fontFamily: fonts.serifBold, color: look.ink, fontSize: 24 * s, lineHeight: 32 * s }}>{pg.title}</Text>
            {pg.big ? (
              <Text style={{ fontFamily: fonts.gurmukhiBold, color: look.ink, textAlign: 'center', fontSize: (long ? 30 : 72) * s, lineHeight: GURMUKHI_LINE((long ? 30 : 72) * s) }}>{pg.big}</Text>
            ) : null}
            {pg.roman ? <Text style={[type.bodyStrong, { color: look.ink, textAlign: 'center', fontSize: 18 * s, lineHeight: 26 * s }]}>{pg.roman}</Text> : null}
            {pg.say ? <View style={{ alignItems: 'center' }}>{recorded ? <SpeakRow sound={sound} text={pg.say} name={pg.title} center rate={x.speechRate} scale={s} /> : <HearIt text={pg.say} speech={speech} x={x} />}</View> : null}
            {pg.recording ? (recorded && sound.source(pg.recording).kind === 'recording'
              ? <View style={{ alignItems: 'center' }}><SpeakRow sound={sound} text={pg.recording} name={pg.title} center rate={x.speechRate} scale={s} /></View>
              : <LText x={x} muted center>{noRecording}</LText>) : null}
            {path.on && pg.say && speech.checked && !speech.available && !(recorded && (sound.state === 'loading' || sound.source(pg.say).kind === 'recording')) && page === pages.findIndex((p) => p.say) ? (
              <View style={{ backgroundColor: t.sand, borderRadius: radius.chip, padding: 12, gap: 4 }}>
                <Text style={[typo('bodyStrong', noVoice, 15 * s, 22 * s), { color: look.ink }]}>{noVoice}</Text>
                {recorded && sound.source(pg.say).kind === 'hindi' ? <Text style={[typo('body', hindiVoice, 15 * s, 22 * s), { color: look.ink }]}>{hindiVoice}</Text> : null}
                <Text style={[typo('body', voiceHelp, 15 * s, 22 * s), { color: look.ink }]}>{voiceHelp}</Text>
              </View>
            ) : null}
            {pg.body.map((line, i) => <Text key={i} style={{ fontFamily: /[਀-੿]/.test(line) ? fonts.gurmukhi : fonts.body, color: look.ink, fontSize: 18 * s, lineHeight: /[\u0A00-\u0A7F]/.test(line) ? GURMUKHI_LINE(18 * s) : 28 * s }}>{line}</Text>)}
            {pg.terms?.length ? (
              <View style={{ backgroundColor: t.sand, borderRadius: radius.chip, padding: 12, gap: 6 }}>
                <Text accessibilityRole="header" style={[typo('bodyStrong', newWords, 16 * s), { color: look.ink }]}>{newWords}</Text>
                {pg.terms.map((term) => (
                  <Text key={term.term} style={[type.body, { color: look.ink, fontSize: 16 * s, lineHeight: 24 * s }]}>
                    <Text style={{ fontFamily: fonts.bold }}>{term.term}</Text>: {term.meaning}
                  </Text>
                ))}
              </View>
            ) : null}
          </View>
          <LearnPageVoice step={step} index={page} page={pg} last={page === pages.length - 1} scale={s} />
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
            <View style={{ flex: 1 }}><GameButton title={ct('Back')} icon="arrow-back" onPress={() => (page === 0 ? router.back() : go(page - 1))} x={x} /></View>
            <View style={{ flex: 1 }}><GameButton title={ct('Repeat')} icon="refresh" onPress={() => { go(0); if (pages[0].say) { if (canHear(pages[0].say) && recorded) sound.play(pages[0].say, 'normal', x.speechRate); else speech.speak(pages[0].say); } }} x={x} disabled={page === 0 && !(pages[0].say && canHear(pages[0].say))} /></View>
          </View>
          <View style={{ marginTop: 10 }}>
            {page < pages.length - 1
              ? <GameButton title={ct('Next page')} icon="arrow-forward" tone="primary" onPress={() => { go(page + 1); toTop(); }} x={x} />
              : readAlong ? <GameButton title={ct('I have read along')} icon="checkmark-circle-outline" tone="primary" onPress={() => { sound.stop(); read(index); setPhase('read'); toTop(); }} x={x} />
              : <GameButton title={passed ? ct('Take the quick check again') : ct('Start the quick check')} icon="checkmark-circle-outline" tone="primary" onPress={() => { sound.stop(); setAttempt((a) => a + 1); setPhase('check'); }} x={x} />}
          </View>
          <LText x={x} muted style={{ marginTop: 8, fontSize: 14 * s }}>{repeatLine}</LText>
          {readAlong ? <LText x={x} muted style={{ marginTop: 6, fontSize: 14 * s }}>{readNote}</LText> : null}
          {passed && !readAlong && games.length ? <View style={{ marginTop: 10 }}><GameButton title={playWord} icon="game-controller-outline" tone="accent" onPress={() => setPhase('games')} x={x} /></View> : null}
        </View>
      )}
    </ScrollView>
  );
}
