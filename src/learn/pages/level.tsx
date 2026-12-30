import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, fonts, GText, GURMUKHI_LINE, P, ProgressBar, Screen, type, typo, useTheme } from '@/ui';
import { useChrome, useLesson, useSaid } from '@/chrome/useChrome';
import { Dropdown } from '@/dropdown/Dropdown';
import { LHeading, LearnRow } from '@/learn/components';
import { LetterGrid } from '@/gurmukhi/LetterGrid';
import { useExperience, useCoursePath, useLearn, useLearnData, useLook } from '@/learn/hooks';
import type { LessonSpeech } from '@/gurmukhi/joinSpeech';
import { useLessonSpeech } from '@/gurmukhi/useLessonSpeech';
import { HearIt } from '@/learn/components';
import { LAST_LEVEL, LEVELS, mastery, MASTERY_WINDOW, SOUND_COUNT, TRACING_LEVEL, UNLOCK_AT, unitLevel } from '@/learn/logic';
import { useContent } from '@/content';
import { GamesGate } from '@/learn/screens';
import { LearnButton } from '@/learn/wayOn';

export default function LevelScreen() {
  return <GamesGate><LevelPage /></GamesGate>;
}

function LevelPage() {
  const t = useTheme();
  const ct = useChrome();
  const { n: raw } = useLocalSearchParams<{ n?: string }>();
  const n = Math.min(LAST_LEVEL, Math.max(1, Math.floor(Number(raw)) || 1));
  const level = LEVELS[n - 1];
  const { state, ready, skipTrace } = useLearn();
  const path = useCoursePath(); // feat_learn_gurmukhi_v2: levels the course has opened are open here too
  const x = useExperience();
  const look = useLook(x);
  const speech = useLessonSpeech(x.speechRate);
  const s = x.textScale;
  if (!ready || (path.on && !path.ready)) return <Screen><Stack.Screen options={{ title: ct('Level {n}', { n }) }} /></Screen>;
  const open = n <= state.reached;
  const m = mastery(state, n);
  const right = (state.answers[String(n)] ?? []).reduce((a, b) => a + b, 0);
  // Lines made once, so typo() can give each the face and line height of its script. Lesson data (level names in Gurmukhi) is left as it is.
  const levelTitle = ct(level.title), levelAbout = ct(level.about);
  const metaLine = `${ct('Level {n} of {total}', { n, total: LAST_LEVEL })} · ${level.skills.map((k) => ct(k)).join(', ')}`;
  const answersLine = `${ct('{right} of your last {total} answers right.', { right, total: MASTERY_WINDOW })} ${n < LAST_LEVEL ? (n < state.reached ? ct('Level {n} is open.', { n: n + 1 }) : ct('{percent}% opens Level {n}.', { percent: Math.round(UNLOCK_AT * 100), n: n + 1 })) : ct('Keep reviewing what is due.')}`;
  const lockedLine = path.on && unitLevel(n)
    ? ct('This level opens when you pass that part of the steps, or reach 80% in Level {before}, or after the placement check.', { before: n - 1 })
    : n === TRACING_LEVEL + 1 ? ct('This level opens when you reach 80% in Level {before}, or when you skip tracing there.', { before: n - 1 })
    : ct('This level opens when you reach 80% in Level {before}, or after the placement check.', { before: n - 1 });
  return (
    <Screen>
      <Stack.Screen options={{ title: ct('Level {n}: {title}', { n, title: levelTitle }) }} />
      <View>
        <Text accessibilityRole="header" style={[typo('title', levelTitle, 26 * s, 34 * s), { color: t.ink }]}>{levelTitle}</Text>
        {levelTitle === level.gurmukhi ? null : <GText size={22 * s} muted>{level.gurmukhi}</GText>}
        <Text style={[typo('small', metaLine, 14 * s, 20 * s), { color: look.sub, marginBottom: 8 }]}>{metaLine}</Text>
        <P style={typo('body', levelAbout, 16 * s, 25 * s)}>{levelAbout}</P>
        {open ? (
          <View style={{ marginTop: 14 }}>
            <ProgressBar value={m} />
            <Text style={[typo('small', answersLine, 14 * s, 20 * s), { color: look.sub, marginTop: 6 }]}>{answersLine}</Text>
            <View style={{ marginTop: 14 }}><Button title={n === 7 ? ct('Read and answer') : ct('Practise this level')} icon="play" tone="accent" onPress={() => router.push(`/learn/play?level=${n}`)} /></View>
            {n === TRACING_LEVEL && state.reached === TRACING_LEVEL ? <View style={{ marginTop: 10 }}><Button title={ct('Skip tracing and open Level {n}', { n: n + 1 })} icon="arrow-forward" tone="ghost" onPress={() => { skipTrace(); router.replace(`/learn/level?n=${n + 1}`); }} /></View> : null}
          </View>
        ) : (
          <View style={{ gap: 14 }}>
            <P muted style={{ ...typo('body', lockedLine, 15 * s), marginTop: 12 }}>{lockedLine}</P>
            <Button title={ct('Find your level')} icon="arrow-forward" onPress={() => router.push('/learn/placement')} />
          </View>
        )}
      </View>
      {open ? <LearnPart n={n} speech={speech} /> : null}
      <LearnButton />
    </Screen>
  );
}

// What there is to look at before practising. Every Gurmukhi item can be heard when the phone has a Punjabi voice.
function LearnPart({ n, speech }: { n: number; speech: LessonSpeech }) {
  const t = useTheme();
  const ct = useChrome();
  const say = useSaid('learn');
  const { meaning } = useLesson();
  const x = useExperience();
  const look = useLook(x);
  const d = useLearnData();
  const [pick, setPick] = useState(0); // a letter is always shown above the grid, so a tap never moves the grid under the finger
  const tutor = useContent().on('gurmukhi_sound'); // Gurmukhi sound (job 118): the tutor is on Alphabet and sounds
  const [theme, setTheme] = useState<string>('');
  const s = x.textScale;
  const themes = useMemo(() => [...new Set((n === 6 ? d.sentences : d.words).map((w) => w.theme))], [d, n]);
  const row = (key: string, big: string, lines: string[], hear: string) => (
    <LearnRow key={key} x={x} left={<Text style={{ fontFamily: fonts.gurmukhiBold, color: t.ink, fontSize: 28 * s, lineHeight: GURMUKHI_LINE(28 * s), minWidth: 60 * s, textAlign: 'center' }}>{big}</Text>}
      title={lines[0] ?? ''} right={<HearIt text={hear} speech={speech} x={{ ...x, textScale: 0.85 }} label={ct('Hear')} />}>
      {lines.slice(1).filter(Boolean).map((l, i) => <Text key={i} style={[typo('small', l, 14 * s, 20 * s), { color: look.sub }]}>{l}</Text>)}
    </LearnRow>
  );

  if (n === 1 || n === 2) {
    const l = d.letters[pick];
    const tapLine = ct('Tap a letter to see its name and sound.') + (n === 1 ? ` ${ct(SOUND_COUNT)}` : '');
    return (
      <>
        <LHeading x={x}>{ct('The 35 letters')}</LHeading>
        <P muted style={{ ...typo('body', tapLine, 14 * s), marginBottom: 8 }}>{tapLine}</P>
        {n === 1 && tutor ? <Button title={ct('Pronunciation tutor')} icon="volume-high" tone="ghost" onPress={() => router.push('/learn/letters')} style={{ marginBottom: 10 }} /> : null}
        {/* Above the grid, where it stays in place while the letters are gone through. */}
        {l ? row(l.glyph, l.glyph, [`${say(l.name)} (${l.roman})`, ct('Sound: {base}. {sound}', { base: d.base[l.glyph], sound: say(l.sound) }), l.examples.length ? ct('As in {examples}', { examples: l.examples.map((e) => `${e.word} ${e.roman} (${meaning(e.meaning)})`).join(', ') }) : say(l.note ?? '')], l.glyph) : null}
        <LetterGrid letters={d.letters} selected={pick} scale={Math.min(s, 1.3)} labelOf={(le) => ct('{name}, says {sound}', { name: say(le.name), sound: d.base[le.glyph] })} onOpen={(i) => { setPick(i); speech.speak(d.letters[i].glyph); }} />
      </>
    );
  }
  if (n === 3) {
    const muktaLine = ct('With no sign (mukta), ਕ reads "ka".');
    return (
      <>
        <LHeading x={x}>{ct('Vowel signs on ਕ')}</LHeading>
        <P muted style={{ ...typo('body', muktaLine, 14 * s), marginBottom: 8 }}>{muktaLine}</P>
        {d.vowels.map((v) => row(v.name, 'ਕ' + v.sign, [`${say(v.name)}: k${v.roman}`, say(v.sound), `${v.example.word} ${v.example.roman} (${meaning(v.example.meaning)})`], 'ਕ' + v.sign))}
      </>
    );
  }
  if (n === 4) {
    return (
      <>
        <LHeading x={x}>{ct('Special signs')}</LHeading>
        {d.signs.map((g) => row(g.id, g.shown, [say(g.name), say(g.what), g.examples.map((e) => `${e.word} ${e.roman} (${meaning(e.meaning)})`).join(', ')], g.examples[0]?.word ?? g.shown))}
        <LHeading x={x}>{ct('Letters with a dot at the foot')}</LHeading>
        {d.nukta.map((l) => row(l.glyph, l.glyph, [say(l.name), say(l.sound), l.examples.map((e) => `${e.word} ${e.roman} (${meaning(e.meaning)})`).join(', ') || say(l.note ?? '')], l.glyph))}
      </>
    );
  }
  if (n === 5 || n === 6) {
    const shown = theme || x.themes.find((th) => themes.includes(th)) || themes[0] || '';
    return (
      <>
        <LHeading x={x}>{n === 5 ? ct('Words by theme') : ct('Sentences by theme')}</LHeading>
        <Dropdown style={{ marginBottom: 12, maxWidth: 420 }} label={ct('Word topic')} value={shown} onChange={setTheme}
          choices={themes.map((th) => ({ value: th, label: ct(th === 'home' ? 'The home' : th[0].toUpperCase() + th.slice(1)) }))} />
        {n === 5
          ? d.words.filter((w) => w.theme === shown).map((w) => row(w.id, w.gurmukhi, [meaning(w.english), w.roman], w.gurmukhi))
          : d.sentences.filter((w) => w.theme === shown).map((w) => (
            <View key={w.id} style={{ paddingVertical: 12, borderBottomWidth: look.border, borderBottomColor: look.line }}>
              <GText size={22 * s}>{w.gurmukhi + w.end}</GText>
              <Text style={[type.small, { color: look.sub, fontSize: 14 * s, lineHeight: 20 * s }]}>{w.roman}</Text>
              <Text style={[typo('body', meaning(w.english), 15 * s), { color: t.ink }]}>{meaning(w.english)}</Text>
              <View style={{ alignSelf: 'flex-start', marginTop: 6 }}><HearIt text={w.gurmukhi} speech={speech} x={{ ...x, textScale: 0.85 }} label={ct('Hear')} /></View>
            </View>
          ))}
      </>
    );
  }
  if (n === 7) {
    return (
      <>
        <LHeading x={x}>{ct('Passages')}</LHeading>
        {d.passages.map((p) => (
          <LearnRow key={p.id} x={x} title={meaning(p.titleEnglish)} detail={ct('{n} lines', { n: p.lines.length })} label={ct('Read {title}', { title: meaning(p.titleEnglish) })} onPress={() => router.push(`/learn/play?level=7&passage=${p.id}`)}>
            <GText size={22 * s}>{p.title}</GText>
          </LearnRow>
        ))}
      </>
    );
  }
  const howLine = n === 8 ? ct('A grey letter or word appears. Go over it with your finger, then tap Done. The app only checks that you covered the shape; it does not read handwriting.')
    : n === 9 ? (speech.available ? ct('Listen to the word (or read its meaning), then tap the letter bubbles in order to build it.') : ct('Read the meaning, then tap the letter bubbles in order to build the word. Your phone has no Punjabi voice, so listening is not available.'))
    : ct('Things you have learned come back after 1, 3, 7, 14 and 30 days. A miss brings an item back the same day, so it gets another chance.');
  return (
    <View>
      <LHeading x={x}>{n === 8 ? ct('How tracing works') : n === 9 ? ct('How spelling works') : ct('How review works')}</LHeading>
      <P style={typo('body', howLine, 15 * s, 22 * s)}>{howLine}</P>
    </View>
  );
}
