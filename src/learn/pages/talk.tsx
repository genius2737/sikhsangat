import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { column, fonts, GURMUKHI_LINE, ProgressBar, radius, raised, Screen, typo } from '@/ui';
import { StateNote } from '@/page/parts';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { useClipRecorder } from '@/gurmukhi/clipRecorder';
import { hush } from '@/voice/floor';
import { GameButton, HearIt, LText } from '@/learn/components';
import { GamesGate } from '@/learn/screens';
import { LessonBar, ReadMore } from '@/learn/home';
import { useExperience, useLook, useSpeech, useToday } from '@/learn/hooks';
import type { Experience } from '@/learn/logic';
import { dueLines, finishLesson, formOf, lessonCards, lessonIndex, markLine, nextLesson, practised, reachCard, REVIEW_SIZE, SPEAK_LESSONS, type Card, type Mark, type SpeakRow } from '@/learn/speak';
import { useSpeak, useSpeakLines } from '@/learn/speakStore';
import { backOr } from '@/learn/wayOn';
import { SpeakGate } from './speak';

// One speaking lesson (?l=tea), or the lines that are due again (?review=1). Nothing here judges a voice: the learner hears
// the line and their own try, and says how it went. A take is kept until the next line only, and never sent.
export default function Talk() {
  const { l, review } = useLocalSearchParams<{ l?: string; review?: string }>();
  return <GamesGate><SpeakGate><Lesson key={review ? 'review' : l ?? ''} id={review ? null : SPEAK_LESSONS[Math.max(0, lessonIndex(l))].id} /></SpeakGate></GamesGate>;
}

function Lesson({ id }: { id: string | null }) {
  const ct = useChrome();
  const x = useExperience();
  const look = useLook(x);
  const { state, ready, change } = useSpeak();
  const rows = useSpeakLines();
  const today = useToday();
  const mine = useClipRecorder(8000);
  const { discard } = mine;
  const [cards, setCards] = useState<Card[] | null>(null); // made once, so marking a line never moves the cards
  const [at, setAt] = useState(0);
  const [shown, setShown] = useState(false);
  const [turn, setTurn] = useState(0);
  const [hard, setHard] = useState<SpeakRow[]>([]);
  const scroller = useRef<ScrollView>(null);
  const who = state.who ?? 'man';
  useEffect(() => {
    if (!ready || !rows || cards) return;
    const made = id ? lessonCards(rows, id, state.understands) : dueLines(rows, state, today).slice(0, REVIEW_SIZE).map((row): Card => ({ kind: 'recall', row }));
    setCards(made);
    const left = id ? state.at[id] ?? 0 : 0;
    setAt(left < made.length ? left : 0);
  }, [ready, rows, cards, id, state, today]);
  const title = id ? ct(SPEAK_LESSONS[lessonIndex(id)].title) : ct('Say it again');
  const top = useCallback(() => { hush(); discard(); scroller.current?.scrollTo({ y: 0, animated: false }); }, [discard]);
  if (!cards) return <Screen><Stack.Screen options={{ title }} /><StateNote kind="loading" body={ct('Loading')} /></Screen>;

  const move = (to: number) => {
    top(); setShown(false); setTurn(0); setAt(to);
    if (to >= cards.length) change((now) => (id ? finishLesson(now, id, today) : practised(now, today)));
    else if (id) change((now) => reachCard(now, id, to));
  };
  const mark = (row: SpeakRow, m: Mark) => {
    change((now) => markLine(now, row.id, m, today));
    if (m === 'hard') setHard((h) => (h.includes(row) ? h : [...h, row]));
    move(at + 1);
  };
  const card = cards[at];

  if (!card) {
    const next = id ? SPEAK_LESSONS[nextLesson(state)] : null;
    const spoken = cards.reduce((n, c) => n + (c.kind === 'talk' ? c.turns.filter((r) => r.part === 'you say').length : 1), 0);
    return (
      <Screen>
        <Stack.Screen options={{ title }} />
        <View accessibilityLiveRegion="polite" style={{ gap: 14, paddingVertical: 12 }}>
          <Text accessibilityRole="header" style={[typo('title', ct('Well done'), 26 * x.textScale, 36 * x.textScale), { color: look.ink, textAlign: 'center' }]}>{ct('Well done')}</Text>
          <LText x={x} center>{cards.length ? ct('You spoke {n} times.', { n: spoken }) : ct('Nothing to say again today. Come back tomorrow.')}</LText>
          {hard.length ? <LText x={x} bold>{ct('These come back first:')}</LText> : null}
          {hard.map((r) => <Line key={r.id} x={x} row={r} who={who} small />)}
          {next && next.id !== id ? <GameButton x={x} title={ct('Next lesson: {title}', { title: ct(next.title) })} icon="arrow-forward" tone="accent" onPress={() => router.replace(`/learn/talk?l=${next.id}`)} /> : null}
          <GameButton x={x} title={ct('All the lessons')} onPress={() => backOr('/learn/speak')} />
        </View>
      </Screen>
    );
  }

  const turns = card.kind === 'talk' ? card.turns : [];
  const now = turns[turn];
  const asks = card.kind === 'recall' || card.kind === 'change' || now?.part === 'you say'; // the learner speaks before the line is shown
  const show = () => setShown(true);
  // The one large button: show the line first, then go on.
  const next = asks && !shown ? { word: ct('Show the line'), icon: 'eye' as const, go: show }
    : card.kind === 'recall' ? { word: ct('It was easy'), icon: 'checkmark' as const, go: () => mark(card.row, 'easy') }
      : card.kind === 'talk' && turn < turns.length - 1 ? { word: ct('Next line'), icon: 'arrow-forward' as const, go: () => { top(); setShown(false); setTurn(turn + 1); } }
        : { word: at === cards.length - 1 ? ct('Finish') : ct('Next line'), icon: at === cards.length - 1 ? 'checkmark' as const : 'arrow-forward' as const, go: () => move(at + 1) };
  const back = () => {
    if (card.kind === 'talk' && turn > 0) { top(); setShown(false); setTurn(turn - 1); } else if (at > 0) move(at - 1); else backOr('/learn/speak');
  };
  const heading = { say: 'Hear it and say it', recall: 'Say it in Punjabi', change: 'Change one word', talk: 'Now you talk' }[card.kind];
  const place = id && at === 0 ? ct(SPEAK_LESSONS[lessonIndex(id)].place) : '';
  return (
    <View style={{ flex: 1, backgroundColor: look.t.bg }}>
      <Stack.Screen options={{ title }} />
      <ScrollView ref={scroller} style={{ flex: 1 }} contentContainerStyle={[column, { padding: 20, paddingBottom: 28, gap: 14 }]}>
        <ProgressBar value={(at + (turns.length ? turn / turns.length : 0)) / cards.length} />
        {place ? <LText x={x} muted>{place}</LText> : null}
        <Text accessibilityRole="header" style={[typo('title', ct(heading), 22 * x.textScale, 30 * x.textScale), { color: look.ink }]}>{ct(heading)}</Text>
        {card.kind === 'say' ? <Line x={x} row={card.row} who={who} hear /> : null}
        {card.kind === 'recall' ? <Line x={x} row={card.row} who={who} hear hidden={!shown} /> : null}
        {card.kind === 'change' ? <>{card.from ? <Line x={x} row={card.from} who={who} small /> : null}<Line x={x} row={card.row} who={who} hear hidden={!shown} /></> : null}
        {card.kind === 'talk' ? turns.slice(Math.max(0, turn - 1), turn + 1).map((r) => ( // what was just said, and the line in hand
          <View key={r.id} style={{ gap: 4 }}>
            <LText x={x} muted>{ct(r.part === 'you say' ? 'You' : 'The other person')}</LText>
            <Line x={x} row={r} who={who} small={r !== now} hear={r === now} hidden={r === now && r.part === 'you say' && !shown} />
          </View>
        )) : null}
        {card.kind === 'talk' && now.part !== 'you say' ? null : <Try x={x} mine={mine} />}
        {card.kind === 'recall' && shown ? (
          <View style={{ gap: 10 }}>
            <LText x={x} bold>{ct('How did it go?')}</LText>
            <GameButton x={x} title={ct('Nearly: ask me tomorrow')} onPress={() => mark(card.row, 'nearly')} />
            <GameButton x={x} title={ct('Hard: ask me again today')} onPress={() => mark(card.row, 'hard')} />
          </View>
        ) : null}
      </ScrollView>
      <LessonBar x={x} back={ct('Back')} onBack={back} next={next.word} icon={next.icon} onNext={next.go} />
    </View>
  );
}

// A line in all its writings. `hidden`: the meaning only, until it is asked for.
function Line({ x, row, who, hear, hidden, small }: { x: Experience; row: SpeakRow; who: 'man' | 'woman'; hear?: boolean; hidden?: boolean; small?: boolean }) {
  const look = useLook(x);
  const ct = useChrome();
  const lang = useChromeLang();
  const normal = useSpeech(x.speechRate), slow = useSpeech(x.speechRate * 0.65);
  const s = x.textScale, size = (small ? 20 : 30) * Math.min(s, 1.3);
  const form = formOf(row, who);
  // The learner's own language first, the other one under it.
  const meanings = (lang === 'hi' ? [row.hindi, row.english] : [row.english, row.hindi]).filter(Boolean);
  const meaning = (m: string, i: number) => <Text key={i} style={[typo('body', m, (i ? 15 : 17) * s, (i ? 22 : 25) * s), { color: i ? look.sub : look.ink, textAlign: small ? 'left' : 'center' }]}>{m}</Text>;
  if (small) {
    return (
      <View style={{ backgroundColor: look.t.sand, borderRadius: radius.chip, padding: 12, gap: 2 }}>
        <Text style={{ fontFamily: fonts.gurmukhi, color: look.ink, fontSize: size, lineHeight: GURMUKHI_LINE(size) }}>{form.gurmukhi}</Text>
        <LText x={x} muted>{form.roman}</LText>
        {meaning(meanings[0], 0)}
      </View>
    );
  }
  return (
    <View accessibilityLiveRegion="polite" style={[raised(look.t), { padding: 16, gap: 10 }]}>
      {hidden ? null : (
        <>
          <Text style={{ fontFamily: fonts.gurmukhiBold, color: look.ink, fontSize: size, lineHeight: GURMUKHI_LINE(size), textAlign: 'center' }}>{form.gurmukhi}</Text>
          <Text style={[typo('bodyStrong', form.roman, 18 * s, 26 * s), { color: look.ink, textAlign: 'center' }]}>{form.roman}</Text>
        </>
      )}
      {meanings.map(meaning)}
      {hear && !hidden ? (
        normal.available ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
            <HearIt text={form.gurmukhi} speech={normal} x={x} />
            <HearIt text={form.gurmukhi} speech={slow} x={x} label={ct('Hear it slowly')} />
          </View>
        ) : normal.checked ? <NoVoice x={x} /> : null
      ) : null}
    </View>
  );
}

function NoVoice({ x }: { x: Experience }) {
  const ct = useChrome();
  return (
    <View style={{ gap: 4 }}>
      <LText x={x} bold>{ct('This phone has no Punjabi voice yet')}</LText>
      <ReadMore x={x} words={{ more: ct('Read more'), less: ct('Show less') }}>
        <LText x={x}>{Platform.OS === 'android' ? ct("So the sounds are written in English letters. You can add one: open Settings, then Accessibility, then Text-to-speech output, choose Google's engine and install the Punjabi (India) voice. Then close and open the app again. It is a computer voice, so check Gurbani with a Giani or teacher.") : ct('So the sounds are written in English letters. This device has no Punjabi text-to-speech voice, so ask a Punjabi reader to say the letters with you.')}</LText>
      </ReadMore>
    </View>
  );
}

// The learner's own voice: record, hear it back, record again.
function Try({ x, mine }: { x: Experience; mine: ReturnType<typeof useClipRecorder> }) {
  const ct = useChrome();
  if (!mine.canRecord || mine.state === 'unavailable') return <LText x={x} muted>{ct('Recording yourself is not available here. You can still say it out loud.')}</LText>;
  return (
    <View style={{ gap: 10 }}>
      {mine.state === 'recording' ? <GameButton x={x} title={ct('Stop recording')} icon="stop" tone="accent" onPress={mine.stop} /> : <GameButton x={x} title={ct(mine.state === 'ready' ? 'Record again' : 'Record myself')} icon="mic" tone="primary" onPress={mine.start} />}
      {mine.state === 'ready' ? <GameButton x={x} title={ct(mine.playing ? 'Stop' : 'Play my recording')} icon={mine.playing ? 'stop' : 'play'} onPress={mine.playing ? mine.stopPlaying : mine.play} /> : null}
      {mine.state === 'silent' ? <LText x={x}>{ct('No voice was heard. Check that the microphone is on, then try again.')}</LText> : null}
      {mine.state === 'denied' ? <LText x={x}>{ct('The microphone was not allowed, so recording is off. You can still say it out loud.')}</LText> : null}
      {mine.state === 'idle' ? <LText x={x} muted>{ct('Say it out loud, or record yourself to compare. Your voice stays on this device until the next line, and is never sent anywhere.')}</LText> : null}
    </View>
  );
}
