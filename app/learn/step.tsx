import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollTop } from '@/scrollTop';
import { Platform, ScrollView, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { FavButton } from '@/favourites/FavSheet';
import { fonts, GURMUKHI_LINE, P, ProgressBar, radius, type } from '@/ui';
import { useMiniPlayerSpace } from '@/listen/placement';
import { useCourse, useCourseData, useCourseExperience, useCoursePath, useLook, useScreenReader, useSpeech, useToday } from '@/learn/hooks';
import { GameButton, HearIt, LText } from '@/learn/components';
import { Round, RoundResult } from '@/learn/games';
import { checkResult, courseGames, GAMES, stepCheck, stepOpen, stepPages } from '@/learn/logic';
import { GamesGate } from '@/learn/screens';
import { MissedCard } from '@/learn/CoachCard';
import { SpeakRow } from '@/gurmukhi/SoundParts';
import { useSound } from '@/gurmukhi/useSound';
import { LearnPageVoice } from '@/voice/components';

// One step of the course (?n=0 is step 1): its pages with Back, Repeat and Next, then a quick check,
// then Play a game with only what has been learned so far.
export default function StepScreen() {
  return <GamesGate><Step /></GamesGate>;
}

function Step() {
  const { n: raw } = useLocalSearchParams<{ n?: string }>();
  const d = useCourseData();
  const steps = d.steps;
  const index = Math.min(steps.length - 1, Math.max(0, Math.floor(Number(raw)) || 0));
  const step = steps[index];
  const { course, ready, answer, finish, page: savePage } = useCourse();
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
  const [phase, setPhase] = useState<'pages' | 'check' | 'games'>('pages');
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
  const title = `Step ${index + 1}: ${step.title}`;
  if (!ready || page == null) return <ScrollView style={{ flex: 1, backgroundColor: t.bg }}><Stack.Screen options={{ title }} /></ScrollView>;

  const open = stepOpen(course, steps, index);
  const passed = course.passed.includes(step.id);
  const go = (p: number) => { sound.stop(); const next = Math.max(0, Math.min(pages.length - 1, p)); setPage(next); savePage(step.id, next); };
  const pg = pages[page];
  const long = pg?.big ? Array.from(pg.big).length > 12 : false;

  const gameList = (
    <View style={{ gap: 10 }}>
      {games.length ? games.map((g) => {
        const info = GAMES.find((y) => y.id === g)!;
        return <GameButton key={g} title={`${info.title}: ${info.about}`} icon="game-controller-outline" onPress={() => router.push(`/learn/play?step=${index}&game=${g}`)} x={x} />;
      }) : <LText x={x} muted>Games start after the first letters, in the next step.</LText>}
    </View>
  );

  const result = (results: RoundResult[]) => {
    const r = checkResult(results, index);
    const last = index === steps.length - 1;
    return (
      <View accessibilityLiveRegion="polite" style={{ paddingVertical: 12, gap: 12 }}>
        <LText x={x} muted center>Quick check</LText>
        <Text style={{ color: look.ink, fontFamily: fonts.serifBold, fontSize: 44 * s, lineHeight: 56 * s, textAlign: 'center' }}>{r.right} / {r.total}</Text>
        <LText x={x} center bold>
          {r.passed ? (last ? 'Well done. You have finished the course.' : `Step ${index + 1} passed. Step ${index + 2} is open.`) : 'Not yet. Read the step again, then try the check once more. There is no limit.'}
        </LText>
        {r.passed ? null : <LText x={x} center muted>{`To pass, get ${Math.ceil(r.total * 0.75)} of ${r.total} right at the first try.`}</LText>}
        <MissedCard step={index} scale={s} />
        <Text accessibilityRole="header" style={[type.heading, { color: look.ink, fontSize: 18 * s, marginTop: 6 }]}>Play a game</Text>
        {gameList}
        <View style={{ gap: 10, marginTop: 6 }}>
          {r.passed && !last ? <GameButton title={`Next: step ${index + 2}`} icon="arrow-forward" tone="primary" onPress={() => router.replace(`/learn/step?n=${index + 1}`)} x={x} /> : null}
          {r.passed ? null : <GameButton title="Try the check again" icon="refresh" tone="primary" onPress={() => setAttempt((a) => a + 1)} x={x} />}
          <GameButton title="Repeat the lesson" icon="book-outline" onPress={() => { go(0); setPhase('pages'); }} x={x} />
          <GameButton title="All steps" onPress={() => router.replace('/learn/course')} x={x} />
        </View>
      </View>
    );
  };

  return (
    <ScrollView ref={scroller} scrollEnabled={scroll} style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 48 + extra }} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title, headerRight: () => <FavButton item={{ key: `lesson:${index}`, title }} /> }} />
      {!open ? (
        <View style={{ gap: 12 }}><P style={{ fontSize: 16 * s, lineHeight: 24 * s }}>This step opens when you pass the quick check in step {index}.</P><GameButton title="Go to step 1 of the course" onPress={() => router.replace('/learn/course')} x={x} /></View>
      ) : phase === 'check' ? (
        <ScrollTop.Provider value={toTop}>
        <Round
          key={attempt}
          name={`Step ${index + 1} quick check`}
          questions={questions}
          x={x}
          speech={speech}
          passages={[]}
          words={[]}
          onAnswer={answer}
          onFinish={(r) => finish(index, r)}
          onExit={() => setPhase('pages')}
          exitLabel="Back to the lesson"
          finishView={result}
          stopwatch={false}
          screenReader={screenReader}
          onTouching={onTouching}
        />
        </ScrollTop.Provider>
      ) : phase === 'games' ? (
        <View style={{ gap: 12 }}>
          <Text accessibilityRole="header" style={[type.title, { color: look.ink, fontSize: 22 * s, lineHeight: 30 * s }]}>Play a game</Text>
          <LText x={x} muted>These games only use what you have learned up to step {index + 1}.</LText>
          {gameList}
          <GameButton title="Back to the lesson" onPress={() => setPhase('pages')} x={x} />
        </View>
      ) : (
        <View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <LText x={x} muted>Step {index + 1} of {steps.length}{passed ? ' · passed' : ''}</LText>
            <LText x={x} muted>Page {page + 1} of {pages.length}</LText>
          </View>
          <View style={{ marginBottom: 14 }}><ProgressBar value={(page + 1) / pages.length} /></View>
          <View style={{ gap: 10, paddingBottom: 14, borderBottomWidth: look.border, borderBottomColor: look.line }}>
            <Text accessibilityRole="header" style={{ fontFamily: fonts.serifBold, color: look.ink, fontSize: 24 * s, lineHeight: 32 * s }}>{pg.title}</Text>
            {pg.big ? (
              <Text style={{ fontFamily: fonts.gurmukhiBold, color: look.ink, textAlign: 'center', fontSize: (long ? 30 : 72) * s, lineHeight: GURMUKHI_LINE((long ? 30 : 72) * s) }}>{pg.big}</Text>
            ) : null}
            {pg.roman ? <Text style={[type.bodyStrong, { color: look.ink, textAlign: 'center', fontSize: 18 * s, lineHeight: 26 * s }]}>{pg.roman}</Text> : null}
            {pg.say ? <View style={{ alignItems: 'center' }}>{recorded ? <SpeakRow sound={sound} text={pg.say} name={pg.title} center rate={x.speechRate} scale={s} /> : <HearIt text={pg.say} speech={speech} x={x} />}</View> : null}
            {path.on && pg.say && speech.checked && !speech.available && !(recorded && (sound.state === 'loading' || sound.source(pg.say).kind === 'recording')) && page === pages.findIndex((p) => p.say) ? (
              <View style={{ backgroundColor: t.sand, borderRadius: radius.chip, padding: 12, gap: 4 }}>
                <Text style={[type.bodyStrong, { color: look.ink, fontSize: 15 * s, lineHeight: 22 * s }]}>This phone has no Punjabi voice yet</Text>
                {recorded && sound.source(pg.say).kind === 'hindi' ? <Text style={[type.body, { color: look.ink, fontSize: 15 * s, lineHeight: 22 * s }]}>Until it has one, a Hindi computer voice reads the sounds Hindi shares with Punjabi: close, but not exact. The tonal letters (ਘ ਝ ਢ ਧ ਭ) are left for a recording.</Text> : null}
                <Text style={[type.body, { color: look.ink, fontSize: 15 * s, lineHeight: 22 * s }]}>{recorded && sound.source(pg.say).kind === 'hindi' ? (Platform.OS === 'android'
                  ? "For the real Punjabi sound you can add one: open Settings, then Accessibility, then Text-to-speech output, choose Google's engine and install the Punjabi (India) voice. Then close and open the app again."
                  : 'For the real Punjabi sound, ask a Punjabi reader to say the letters with you.') : Platform.OS === 'android'
                  ? "So the sounds are written in English letters. You can add one: open Settings, then Accessibility, then Text-to-speech output, choose Google's engine and install the Punjabi (India) voice. Then close and open the app again. It is a computer voice, so check Gurbani with a Giani or teacher."
                  : 'So the sounds are written in English letters. This device has no Punjabi text-to-speech voice, so ask a Punjabi reader to say the letters with you.'}</Text>
              </View>
            ) : null}
            {pg.body.map((line, i) => <Text key={i} style={{ fontFamily: /[਀-੿]/.test(line) ? fonts.gurmukhi : fonts.body, color: look.ink, fontSize: 18 * s, lineHeight: /[\u0A00-\u0A7F]/.test(line) ? GURMUKHI_LINE(18 * s) : 28 * s }}>{line}</Text>)}
            {pg.terms?.length ? (
              <View style={{ backgroundColor: t.sand, borderRadius: radius.chip, padding: 12, gap: 6 }}>
                <Text accessibilityRole="header" style={[type.bodyStrong, { color: look.ink, fontSize: 16 * s }]}>New words</Text>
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
            <View style={{ flex: 1 }}><GameButton title="Back" icon="arrow-back" onPress={() => (page === 0 ? router.back() : go(page - 1))} x={x} /></View>
            <View style={{ flex: 1 }}><GameButton title="Repeat" icon="refresh" onPress={() => { go(0); if (pages[0].say) { if (canHear(pages[0].say) && recorded) sound.play(pages[0].say, 'normal', x.speechRate); else speech.speak(pages[0].say); } }} x={x} disabled={page === 0 && !(pages[0].say && canHear(pages[0].say))} /></View>
          </View>
          <View style={{ marginTop: 10 }}>
            {page < pages.length - 1
              ? <GameButton title="Next" icon="arrow-forward" tone="primary" onPress={() => { go(page + 1); toTop(); }} x={x} />
              : <GameButton title={passed ? 'Take the quick check again' : 'Start the quick check'} icon="checkmark-circle-outline" tone="primary" onPress={() => { sound.stop(); setAttempt((a) => a + 1); setPhase('check'); }} x={x} />}
          </View>
          <LText x={x} muted style={{ marginTop: 8, fontSize: 14 * s }}>Repeat goes back to the first page of this step{pages[0].say && canHear(pages[0].say) ? ' and says it again' : ''}.</LText>
          {passed && games.length ? <View style={{ marginTop: 10 }}><GameButton title="Play a game" icon="game-controller-outline" tone="accent" onPress={() => setPhase('games')} x={x} /></View> : null}
        </View>
      )}
    </ScrollView>
  );
}
