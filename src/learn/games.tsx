import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { fonts, GURMUKHI_LINE, latinText, MIN_TOUCH, ProgressBar, radius, typo } from '@/ui';
import {
  afterRetry, hintNote, notThisOne, Answer, buildOnTrack, checkBuild, checkMatch, checkPick, Experience, feedback, meaningOf, nextBuildHint, normalize, Passage, pickHint, Point, pressPick,
  Question, roundMessage, shuffle, traceCheck, Word, isMarked, scoreCount,
} from './logic';
import { Bubble, BubbleState, GameButton, HearIt, LText, PromptCard } from './components';
import { saveRound, useLook } from './hooks';
import { router } from 'expo-router';
import { useContent } from '@/content';
import { useLesson, useSaid } from '@/chrome/useChrome';
import { useScrollTop } from '@/scrollTop';
import { coachBuild, coachMatch, CoachNote, coachPick, unitOfKey } from './coach';
import { useCoach } from './coachStore';
import type { LessonSpeech } from '@/gurmukhi/joinSpeech';
import { hush } from '@/voice/floor';
import { CoachCard } from './CoachCard';

type Speech = LessonSpeech;
// What a game reports once its question is solved. `scored` false: Speak and Read steps, which are never marked.
export type Solved = { answers: Answer[]; correct: boolean; scored: boolean; explain?: string };
type GameProps<K extends Question['kind']> = { q: Extract<Question, { kind: K }>; x: Experience; speech: Speech; onSolved: (s: Solved) => void; solved: boolean };

// The sentences below are made in English (src/learn/logic.ts, coach.ts) and shown in the app language with say().
function Note({ x, text }: { x: Experience; text: string }) {
  const say = useSaid('learn');
  if (!text) return null;
  return <View accessibilityLiveRegion="polite"><LText x={x} center muted style={{ marginTop: 10 }}>{say(text)}</LText></View>;
}

// ---------- Letter Pop: pop the bubble that matches ----------
export function PickGame({ q, x, speech, onSolved, solved }: GameProps<'pick'>) {
  const [tried, setTried] = useState<string[]>([]);
  const [faded, setFaded] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  const [note, setNote] = useState('');
  const coach = useCoach();
  const say = useSaid('learn');
  const lesson = useLesson();
  // An answer in the app's own words ("no sign", the answers of the first check), a word's meaning, or a letter's or sign's name.
  const own = (o: { text: string; gurmukhi?: boolean }) => (o.gurmukhi ? o.text : o.text === 'no sign' || q.key.startsWith('intro:') ? say(o.text) : lesson.answer(o.text));
  // A sound told in Punjabi names the letter itself: under "which letter says ...?" that would give the answer, so it is left out.
  const gives = !!q.prompt.english && /^[\u0A05-\u0A74]\u0A3C?$/.test(q.answer) && !q.prompt.english.includes(q.answer) && lesson.clue(q.prompt.english).includes(q.answer);
  const prompt = gives ? { ...q.prompt, english: undefined } : q.prompt;
  const [tip, setTip] = useState<CoachNote | null>(null);
  const [shown, setShown] = useState(false);
  const hint = () => { setFaded(pickHint(q, Math.random)); setNote(hintNote(x.age)); };
  const showMe = () => { setShown(true); setFaded(q.options.filter((o) => o.id !== q.answer).map((o) => o.id)); };
  const tap = (id: string) => {
    if (solved || right) return;
    if (checkPick(q, id)) {
      setRight(true); setNote(''); setTip(null);
      const correct = tried.length === 0 && faded.length === 0;
      if (correct) coach.right(unitOfKey(q.key));
      onSolved({ answers: [{ level: q.level, key: q.key, correct }], correct, scored: true, explain: correct ? undefined : q.explain });
      return;
    }
    const misses = tried.length + 1;
    setTried([...tried, id]);
    const autoHint = misses >= x.hintAfter && !faded.length;
    setNote(autoHint ? `${feedback(x.age, false, misses)} ${hintNote(x.age)}` : feedback(x.age, false, misses));
    const c = coachPick(q, id, misses, coach.data, x.age);
    setTip(c);
    if (misses === 1) coach.miss(c.focus);
    if (autoHint) setFaded(pickHint(q, Math.random));
  };
  return (
    <View>
      <PromptCard prompt={prompt} x={x} speech={speech} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 14 * x.textScale, paddingVertical: 8 }}>
        {q.options.map((o, i) => {
          const state: BubbleState = right && o.id === q.answer ? 'right' : shown && o.id === q.answer ? 'hint' : tried.includes(o.id) ? 'tried' : faded.includes(o.id) || (right && o.id !== q.answer) ? 'faded' : 'idle';
          return <Bubble key={o.id} text={own(o)} gurmukhi={o.gurmukhi} x={x} state={state} onPress={() => tap(o.id)} onPressDone={right ? undefined : () => setNote(notThisOne(x.age))} delay={i} size={x.age === 'little' ? 'lg' : 'md'} />;
        })}
      </View>
      <Note x={x} text={note} />
      {right ? null : <CoachCard note={tip} x={x} speech={speech} shown={shown} onShowMe={showMe} />}
      {!right && !faded.length && x.hints ? <View style={{ alignItems: 'center', marginTop: 10 }}><GameButton title={say('Hint')} icon="bulb-outline" onPress={hint} x={x} /></View> : null}
    </View>
  );
}

// ---------- Word Builder and Sentence Bubbles: tap the bubbles in order ----------
export function BuildGame({ q, x, speech, onSolved, solved }: GameProps<'build'>) {
  const [placed, setPlaced] = useState<string[]>([]); // tile ids in the answer row
  const say = useSaid('learn');
  const [bounced, setBounced] = useState<string | null>(null);
  const [misses, setMisses] = useState(0);
  const [hinted, setHinted] = useState(false);
  const [done, setDone] = useState(false);
  const [note, setNote] = useState('');
  const coach = useCoach();
  const [tip, setTip] = useState<CoachNote | null>(null);
  const [shown, setShown] = useState(false);
  const textOf = (id: string) => q.tiles.find((t) => t.id === id)?.text ?? '';
  const chosen = placed.map(textOf);
  const left = q.tiles.filter((t) => !placed.includes(t.id));
  const sentence = q.joiner === ' ';

  const finish = (usedHint: boolean, missCount: number) => {
    setDone(true); setNote(''); setTip(null);
    const correct = missCount === 0 && !usedHint;
    if (correct) coach.right(unitOfKey(q.key));
    onSolved({ answers: [{ level: q.level, key: q.key, correct }], correct, scored: true, explain: correct ? undefined : `${q.answer.join(q.joiner)}${q.end ?? ''}` });
  };
  const giveHint = (ids = placed, missCount = misses) => {
    const h = nextBuildHint(q, ids.map(textOf));
    const keep = ids.slice(0, h.keep);
    const tile = q.tiles.find((t) => !keep.includes(t.id) && normalize(t.text) === normalize(h.text));
    if (!tile) return;
    const next = [...keep, tile.id];
    setPlaced(next); setHinted(true);
    if (checkBuild(q, next.map(textOf))) finish(true, missCount);
  };
  // The coach looks at the attempt; the first miss in a question is remembered for Practice what I missed.
  const coachMiss = (attempt: string[], m: number) => {
    const c = coachBuild(q, attempt, m, coach.data, x.age);
    setTip(c); setShown(false);
    if (m === 1) coach.miss(c.focus);
  };
  const showMe = () => { setShown(true); setPlaced([]); setBounced(null); };
  const add = (id: string) => {
    if (done || solved) return;
    const next = [...placed, id];
    if (x.easy && !buildOnTrack(q, next.map(textOf))) {
      // Easy mode: a tile that does not fit yet goes straight back.
      const m = misses + 1;
      setMisses(m); setBounced(id); setNote(feedback(x.age, false, m));
      coachMiss(next.map(textOf), m);
      if (m >= x.hintAfter) giveHint(placed, m);
      return;
    }
    setBounced(null); setPlaced(next);
    if (next.length < q.answer.length) return;
    if (checkBuild(q, next.map(textOf))) return finish(hinted, misses);
    // Not right: the tiles that are already in the right place stay, the rest go back.
    const m = misses + 1;
    const keep = nextBuildHint(q, next.map(textOf)).keep;
    setMisses(m); setPlaced(next.slice(0, keep));
    setNote(`${feedback(x.age, false, m)}${keep ? ` The first ${keep} ${keep === 1 ? 'is' : 'are'} right.` : ''}`);
    coachMiss(next.map(textOf), m);
    if (m >= x.hintAfter) giveHint(next.slice(0, keep), m);
  };
  const remove = (id: string) => { if (!done && !solved) setPlaced(placed.filter((p) => p !== id)); };

  const look = useLook(x);
  return (
    <View>
      <PromptCard prompt={q.prompt} x={x} speech={speech} />
      <View
        accessibilityLabel={say(chosen.length ? `Your answer so far: ${chosen.join(q.joiner)}` : 'Your answer is empty')}
        style={{ minHeight: 84 * x.textScale, borderRadius: radius.card, borderWidth: look.border, borderStyle: 'dashed', borderColor: look.line, padding: 10, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 8 }}
      >
        {placed.map((id) => <Bubble key={id} text={textOf(id)} gurmukhi x={x} state={done ? 'right' : 'chosen'} onPress={() => remove(id)} size="sm" label={say(`${textOf(id)}, tap to take back`)} />)}
        {placed.length ? null : <LText x={x} muted>{say('Tap the bubbles below in order')}</LText>}
        {sentence && q.end && placed.length ? <Text style={{ fontFamily: fonts.gurmukhiBold, color: look.ink, fontSize: 28 * x.textScale }}>{q.end}</Text> : null}
      </View>
      {!sentence && chosen.length ? <Text style={{ fontFamily: fonts.gurmukhiBold, color: look.ink, fontSize: 40 * x.textScale, lineHeight: GURMUKHI_LINE(40 * x.textScale), textAlign: 'center' }}>{chosen.join('')}</Text> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 * x.textScale, paddingVertical: 14 }}>
        {left.map((t, i) => <Bubble key={t.id} text={t.text} gurmukhi x={x} state={bounced === t.id ? 'tried' : 'idle'} onPress={() => add(t.id)} delay={i} size={sentence ? 'sm' : 'md'} />)}
      </View>
      <Note x={x} text={note} />
      {done ? null : <CoachCard note={tip} x={x} speech={speech} shown={shown} onShowMe={showMe} />}
      {!done ? (
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
          {x.hints ? <GameButton title={say('Hint')} icon="bulb-outline" onPress={() => giveHint()} x={x} /> : null}
          <GameButton title={say('Start again')} icon="refresh" onPress={() => { setPlaced([]); setBounced(null); }} x={x} disabled={!placed.length} />
        </View>
      ) : null}
    </View>
  );
}

// ---------- Match Pairs: join each Gurmukhi bubble with its partner ----------
export function MatchGame({ q, x, speech, onSolved, solved }: GameProps<'match'>) {
  const say = useSaid('learn');
  const lesson = useLesson();
  const rights = useMemo(() => shuffle(q.pairs, Math.random), [q]);
  const [pickL, setPickL] = useState<string | null>(null);
  const [pickR, setPickR] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [slips, setSlips] = useState<string[]>([]);
  const [hint, setHint] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const coach = useCoach();
  const [tip, setTip] = useState<CoachNote | null>(null);
  const [shown, setShown] = useState(false);
  const missesOf = useRef<Record<string, number>>({}); // misses for each left bubble
  const [missLeft, setMissLeft] = useState<string | null>(null);
  const pairOf = (id: string) => q.pairs.find((p) => p.id === id)!;

  const tryPair = (l: string | null, r: string | null) => {
    if (!l || !r) return;
    if (checkMatch(pairOf(l), l, r)) {
      const m = [...matched, l];
      setMatched(m); setNote(''); setHint(null); setTip(null); setShown(false);
      if (!slips.includes(l)) coach.right(unitOfKey(pairOf(l).key));
      if (m.length === q.pairs.length) {
        const answers = q.pairs.map((p) => ({ level: q.level, key: p.key, correct: !slips.includes(p.id) }));
        onSolved({ answers, correct: slips.length === 0, scored: true });
      }
    } else {
      const s = [...new Set([...slips, l, r])];
      setSlips(s); setNote(feedback(x.age, false, s.length));
      const mm = (missesOf.current[l] ?? 0) + 1;
      missesOf.current[l] = mm;
      const c = coachMatch(q, l, r, mm, coach.data, x.age);
      setTip(c); setShown(false); setMissLeft(l);
      if (mm === 1) coach.miss(c.focus);
      if (s.length >= x.hintAfter * 2) setHint(q.pairs.find((p) => !matched.includes(p.id))?.id ?? null);
    }
    setPickL(null); setPickR(null);
  };
  const state = (id: string, picked: string | null): BubbleState =>
    matched.includes(id) ? 'right' : picked === id ? 'chosen' : hint === id ? 'hint' : 'idle';
  return (
    <View>
      <PromptCard prompt={q.prompt} x={x} speech={speech}><LText x={x} muted center>{say('Tap one on the left, then its partner on the right.')}</LText></PromptCard>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
        <View style={{ flex: 1, gap: 12, alignItems: 'center' }}>
          {q.pairs.map((p, i) => <Bubble key={p.id} text={p.left} gurmukhi={p.leftG} x={x} size="sm" delay={i} state={state(p.id, pickL)} onPress={solved ? undefined : () => { const l = pressPick(pickL, p.id); setPickL(l); tryPair(l, pickR); }} />)}
        </View>
        <View style={{ flex: 1, gap: 12, alignItems: 'center' }}>
          {rights.map((p, i) => <Bubble key={p.id} text={p.rightG ? p.right : lesson.answer(p.right)} gurmukhi={p.rightG} x={x} size="sm" delay={i + 2} state={state(p.id, pickR)} onPress={solved ? undefined : () => { const r = pressPick(pickR, p.id); setPickR(r); tryPair(pickL, r); }} label={p.rightG ? p.right : lesson.answer(p.right)} />)}
        </View>
      </View>
      <Note x={x} text={note} />
      {matched.length < q.pairs.length ? <CoachCard note={tip} x={x} speech={speech} shown={shown} onShowMe={() => { setShown(true); setHint(missLeft); }} /> : null}
      {matched.length < q.pairs.length && x.hints ? (
        <View style={{ alignItems: 'center', marginTop: 10 }}>
          <GameButton title={say('Hint')} icon="bulb-outline" onPress={() => setHint(q.pairs.find((p) => !matched.includes(p.id))?.id ?? null)} x={x} />
        </View>
      ) : null}
    </View>
  );
}

// ---------- Trace It: draw over the grey shape. A coarse check only: it never claims to read handwriting ----------
export function TraceGame({ q, x, speech, onSolved, solved, onTouching, screenReader }: GameProps<'trace'> & { onTouching: (on: boolean) => void; screenReader: boolean }) {
  const look = useLook(x);
  const { t } = look;
  const say = useSaid('learn');
  const { width: screen } = useWindowDimensions();
  const word = Array.from(q.text).length > 2;
  const w = Math.min(screen - 40, word ? 380 : 320), h = Math.round(w * (word ? 0.55 : 0.85));
  const strokes = useRef<Point[][]>([]);
  const [, redraw] = useState(0);
  const [note, setNote] = useState('');
  const [passed, setPassed] = useState(false);
  const tries = useRef(0);
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onStartShouldSetPanResponderCapture: () => true,
    onMoveShouldSetPanResponderCapture: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => { onTouching(true); strokes.current.push([{ x: e.nativeEvent.locationX, y: e.nativeEvent.locationY }]); redraw((n) => n + 1); },
    onPanResponderMove: (e) => {
      const s = strokes.current[strokes.current.length - 1];
      const p = { x: e.nativeEvent.locationX, y: e.nativeEvent.locationY };
      const last = s?.[s.length - 1];
      if (s && (!last || Math.hypot(p.x - last.x, p.y - last.y) > 4)) { s.push(p); redraw((n) => n + 1); }
    },
    onPanResponderRelease: () => onTouching(false),
    onPanResponderTerminate: () => onTouching(false),
  }), [onTouching]);
  useEffect(() => () => onTouching(false), [onTouching]);

  const clear = () => { strokes.current = []; setNote(''); redraw((n) => n + 1); };
  const check = () => {
    tries.current++;
    const r = traceCheck(strokes.current, w, h);
    if (r.ok) {
      setPassed(true); setNote(x.age === 'seniors' ? 'Well done. You went over the whole shape.' : 'Nice tracing!');
      onSolved({ answers: [{ level: q.level, key: q.key, correct: tries.current === 1 }], correct: tries.current === 1, scored: true });
    } else setNote(r.reason === 'short' ? 'Keep going: follow every part of the grey shape.' : 'Try to cover more of the shape, from top to bottom.');
  };
  const dots = strokes.current.flat();
  return (
    <View>
      <PromptCard prompt={q.prompt} x={x} speech={speech} />
      {screenReader ? <LText x={x} muted center style={{ marginBottom: 8 }}>{say('Tracing needs a finger on the screen. You can skip it below; skipping is not marked.')}</LText> : null}
      <View
        {...pan.panHandlers}
        accessibilityLabel={say(`Tracing area for ${q.text}`)}
        style={{ width: w, height: h, alignSelf: 'center', borderRadius: radius.card, borderWidth: look.border, borderColor: look.line, backgroundColor: t.card, overflow: 'hidden' }}
      >
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
          {/* gurmukhi-line-ok: one grey letter or word centred in the fixed tracing box, its line the box's own height; never a line of reading text */}
          <Text selectable={false} style={{ userSelect: 'none', fontFamily: fonts.gurmukhi, fontSize: h * (word ? 0.42 : 0.55), lineHeight: h * 0.95, color: x.highContrast ? t.onNavySub : t.line, opacity: (x.highContrast ? 1 : 0.9) * x.guide }}>{q.text}</Text>
        </View>
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}>
          {dots.map((p, i) => <View key={i} style={{ position: 'absolute', left: p.x - 6, top: p.y - 6, width: 12, height: 12, borderRadius: radius.round, backgroundColor: t.icon }} />)}
        </View>
      </View>
      <LText x={x} muted center style={{ marginTop: 8 }}>{x.guide < 1 ? say('The grey shape is fainter now, because you are getting good at this.') + ' ' : ''}{say('This checks that you went over the shape, not your handwriting.')}</LText>
      <Note x={x} text={note} />
      {!passed && !solved ? (
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
          <GameButton title={say('Clear')} icon="refresh" onPress={clear} x={x} disabled={!dots.length} />
          <GameButton title={say('Done')} icon="checkmark" tone="primary" onPress={check} x={x} disabled={!dots.length} />
          <GameButton title={say('Skip')} onPress={() => onSolved({ answers: [], correct: false, scored: false })} x={x} />
        </View>
      ) : null}
    </View>
  );
}

// ---------- Speak: hear it, then say it out loud. The learner rates themself; pronunciation is never judged ----------
export function SpeakCard({ q, x, speech, onSolved, solved }: GameProps<'speak'>) {
  const look = useLook(x);
  const say = useSaid('learn');
  const lesson = useLesson();
  const heard = speech.can?.(q.text) ?? speech.available;
  const heading = say(heard ? q.prompt.text : 'Read it, then say it out loud');
  const tutor = useContent().on('gurmukhi_sound'); // Gurmukhi sound (job 118): the tutor is on Alphabet and sounds
  return (
    <View style={{ paddingVertical: 12, alignItems: 'center', gap: 10 }}>
      <Text accessibilityRole="header" style={[typo('heading', heading, 18 * x.textScale), { color: look.ink, textAlign: 'center' }]}>{heading}</Text>
      <Text style={{ fontFamily: fonts.gurmukhiBold, color: look.ink, fontSize: 56 * x.textScale, lineHeight: GURMUKHI_LINE(56 * x.textScale), textAlign: 'center' }}>{q.text}</Text>
      <LText x={x} bold center>{q.roman}</LText>
      {q.prompt.english ? <LText x={x} muted center>{lesson.clue(q.prompt.english)}</LText> : null}
      {heard
        ? <HearIt text={q.text} speech={speech} x={x} />
        : <LText x={x} muted center>{say('Your phone has no Punjabi voice, so read the spelling above out loud.')}</LText>}
      <LText x={x} muted center>{say('The app does not listen, so this card is not marked.')}</LText>
      {tutor ? <GameButton title={say('Pronunciation tutor')} icon="volume-high" onPress={() => router.push('/learn/letters')} x={x} /> : null}
      {!solved ? <GameButton title={say('Carry on')} icon="arrow-forward" tone="accent" onPress={() => onSolved({ answers: [], correct: true, scored: false })} x={x} /> : null}
    </View>
  );
}

// ---------- Reading with tap-for-meaning ----------
export function ReadPassage({ passage, words, x, speech, onDone, done }: { passage: Passage; words: Word[]; x: Experience; speech: Speech; onDone?: () => void; done?: boolean }) {
  const look = useLook(x);
  const { t } = look;
  const say = useSaid('learn');
  const { meaning } = useLesson();
  const titleLine = `${meaning(passage.titleEnglish)}. ${say('Tap any word to see what it means.')}`;
  const noMeaning = say('No meaning added for that word yet.');
  const [roman, setRoman] = useState(x.age === 'little' || x.age === 'seniors');
  const [english, setEnglish] = useState(false);
  const [tapped, setTapped] = useState<{ word: string; meaning: string; roman?: string } | null | 'none'>(null);
  const size = 24 * x.textScale;
  return (
    <View>
      <View style={{ borderBottomColor: look.line, borderBottomWidth: look.border, paddingBottom: 14, marginBottom: 14 }}>
        <Text accessibilityRole="header" style={{ fontFamily: fonts.gurmukhiBold, color: look.ink, fontSize: 28 * x.textScale, lineHeight: GURMUKHI_LINE(28 * x.textScale) }}>{passage.title}</Text>
        <LText x={x} muted>{titleLine}</LText>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
          <GameButton title={say(roman ? 'Hide English letters' : 'Show English letters')} onPress={() => setRoman(!roman)} x={x} />
          <GameButton title={say(english ? 'Hide English' : 'Show English')} onPress={() => setEnglish(!english)} x={x} />
        </View>
      </View>
      {passage.lines.map((l, i) => (
        <View key={i} style={{ marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }}>
            {l.gurmukhi.split(' ').map((tok, j) => (
              <Pressable
                key={j}
                onPress={() => setTapped(meaningOf(tok, passage, words) ?? 'none')}
                accessibilityRole="button"
                accessibilityLabel={say(`${tok}, show meaning`)}
                style={({ pressed }) => ({ minHeight: MIN_TOUCH, justifyContent: 'center', paddingHorizontal: 3, borderRadius: radius.chip, backgroundColor: pressed ? t.sand : 'transparent' })}
              >
                <Text style={{ fontFamily: fonts.gurmukhi, fontSize: size, lineHeight: GURMUKHI_LINE(size), color: look.ink }}>{tok}</Text>
              </Pressable>
            ))}
            <HearIt text={l.gurmukhi} speech={speech} x={{ ...x, textScale: 0.8 }} label={say('Hear line')} />
          </View>
          {roman && l.roman ? <LText x={x} muted>{l.roman}</LText> : null}
          {english && l.english ? <LText x={x} muted style={latinText(meaning(l.english)) ? { fontStyle: 'italic' } : undefined}>{meaning(l.english)}</LText> : null}
        </View>
      ))}
      {tapped ? (
        <View accessibilityLiveRegion="polite" style={{ backgroundColor: t.navy, borderRadius: radius.card, padding: 14, marginBottom: 12 }}>
          {tapped === 'none'
            ? <Text style={[typo('body', noMeaning, 15 * x.textScale), { color: t.onNavy }]}>{noMeaning}</Text>
            : <>
                <Text style={{ fontFamily: fonts.gurmukhiBold, color: t.onNavy, fontSize: 26 * x.textScale, lineHeight: GURMUKHI_LINE(26 * x.textScale) }}>{tapped.word}</Text>
                <Text style={[typo('bodyStrong', meaning(tapped.meaning), 16 * x.textScale), { color: t.accent }]}>{`${meaning(tapped.meaning)}${tapped.roman ? ` (${tapped.roman})` : ''}`}</Text>
              </>}
        </View>
      ) : null}
      {onDone && !done ? <GameButton title={say('I have read it')} icon="checkmark" tone="primary" onPress={onDone} x={x} /> : null}
    </View>
  );
}

// ---------- a round: one question at a time, calm retries, a kind summary ----------
export type RoundResult = { level: number; correct: boolean };
export function Round({ questions, x, speech, passages, words, onAnswer, onResult, notice, finishExtra, onFinish, onRestart, onExit, stopwatch, screenReader, onTouching, finishView, exitLabel, name }: {
  questions: Question[]; x: Experience; speech: Speech; passages: Passage[]; words: Word[];
  onAnswer?: (a: Answer) => void; onFinish?: (results: RoundResult[]) => void; onRestart?: () => void; onExit: () => void;
  stopwatch: boolean; screenReader: boolean; onTouching: (on: boolean) => void;
  finishView?: (results: RoundResult[]) => React.ReactNode; // replaces the usual summary (the course's quick check)
  exitLabel?: string;
  // The adaptive games: each solved question with how long it took, and what to say under question i once it is solved.
  onResult?: (q: Question, s: Solved, ms: number, i: number) => void;
  notice?: (i: number) => React.ReactNode;
  finishExtra?: React.ReactNode; // under the usual summary
  name?: string; // what My progress calls this round once it is finished: in English, it is turned when it is shown
}) {
  const look = useLook(x);
  const say = useSaid('learn');
  const [i, setI] = useState(0);
  const [solved, setSolved] = useState<Solved | null>(null);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [finished, setFinished] = useState(false);
  const [skipped, setSkipped] = useState(0); // marked kinds left unmarked (a skipped tracing)
  const toTop = useScrollTop();
  const [seconds, setSeconds] = useState(0);
  const shownAt = useRef(Date.now()); // when the question on screen appeared
  useEffect(() => { shownAt.current = Date.now(); }, [i]);
  useEffect(() => {
    if (!stopwatch || finished) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [stopwatch, finished]);

  if (!questions.length) {
    return <View style={{ gap: 12 }}><LText x={x} center>{say('There is nothing to practise here yet.')}</LText><GameButton title={say('Back')} onPress={onExit} x={x} /></View>;
  }
  const scored = results.length;
  const right = results.filter((r) => r.correct).length;
  if (finished && finishView) return <>{finishView(results)}</>;
  if (finished) {
    return (
      <View style={{ paddingVertical: 20, alignItems: 'center', gap: 10 }}>
        <LText x={x} muted>{say('Round complete')}</LText>
        <Text style={{ color: look.ink, fontFamily: fonts.serifBold, fontSize: 48 * x.textScale, lineHeight: 60 * x.textScale }}>{right} / {scored}</Text>
        <LText x={x} center>{say(roundMessage(x.age, right, scored))}</LText>
        {stopwatch ? <LText x={x} muted>{say(`Time: ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`)}</LText> : null}
        {finishExtra}
        <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 8 }}>
          {onRestart ? <GameButton title={say('Play again')} tone="primary" onPress={onRestart} x={x} /> : null}
          <GameButton title={say('Back')} onPress={onExit} x={x} />
        </View>
      </View>
    );
  }

  const q = questions[i];
  const solve = (s: Solved) => {
    setSolved(s);
    s.answers.forEach((a) => onAnswer?.(a));
    if (s.scored) setResults((r) => [...r, { level: q.level, correct: s.correct }]);
    else if (isMarked(q)) setSkipped((n) => n + 1);
    onResult?.(q, s, Date.now() - shownAt.current, i);
  };
  const next = () => {
    hush(); // the word of the question before does not run into this one
    setSolved(null);
    if (i + 1 < questions.length) setI(i + 1);
    else { setFinished(true); onFinish?.(results); if (name) saveRound(name, results.filter((r) => r.correct).length, results.length); }
    toTop();
  };
  const count = scoreCount(questions, i, solved && !solved.scored && isMarked(q) ? skipped - 1 : skipped);
  const passage = q.kind === 'read' ? passages.find((p) => `passage:${p.id}` === q.key) : undefined;
  const common = { x, speech, onSolved: solve, solved: !!solved };
  return (
    <View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <LText x={x} muted>{say(count.n == null ? 'Not marked' : `Question ${count.n} of ${count.of}`)}</LText>
        {stopwatch ? <LText x={x} muted>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</LText> : null}
      </View>
      <View style={{ marginBottom: 14 }}><ProgressBar value={i / questions.length} /></View>
      <View key={i}>
        {q.kind === 'pick' ? <PickGame q={q} {...common} />
          : q.kind === 'build' ? <BuildGame q={q} {...common} />
          : q.kind === 'match' ? <MatchGame q={q} {...common} />
          : q.kind === 'trace' ? <TraceGame q={q} {...common} onTouching={onTouching} screenReader={screenReader} />
          : q.kind === 'speak' ? <SpeakCard q={q} {...common} />
          : passage ? <ReadPassage passage={passage} words={words} x={x} speech={speech} done={!!solved} onDone={() => solve({ answers: [], correct: true, scored: false })} />
          : <GameButton title={say('Next')} onPress={() => solve({ answers: [], correct: true, scored: false })} x={x} />}
      </View>
      {solved ? (
        <View style={{ marginTop: 16, gap: 10 }} accessibilityLiveRegion="polite">
          {solved.scored ? <LText x={x} bold center>{say(solved.correct ? feedback(x.age, true, i) : afterRetry(x.age))}</LText> : null}
          {solved.explain ? <LText x={x} muted center>{say(solved.explain)}</LText> : null}
          {notice?.(i)}
          <GameButton title={say(i + 1 < questions.length ? 'Next' : 'See how I did')} icon="arrow-forward" tone="primary" onPress={next} x={x} />
        </View>
      ) : null}
      <View style={{ marginTop: 18 }}><GameButton title={exitLabel ?? say('End round')} onPress={onExit} x={x} /></View>
    </View>
  );
}
