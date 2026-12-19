import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, fonts, GText, GURMUKHI_LINE, P, Pill, ProgressBar, Row, Screen, type, useTheme } from '@/ui';
import { LHeading, LearnRow } from '@/learn/components';
import { LetterGrid } from '@/gurmukhi/LetterGrid';
import { useExperience, useCoursePath, useLearn, useLearnData, useLook, useSpeech } from '@/learn/hooks';
import { HearIt } from '@/learn/components';
import { LAST_LEVEL, LEVELS, mastery, MASTERY_WINDOW, SOUND_COUNT, UNLOCK_AT, unitLevel } from '@/learn/logic';
import { useContent } from '@/content';
import { GamesGate } from '@/learn/screens';

export default function LevelScreen() {
  return <GamesGate><LevelPage /></GamesGate>;
}

function LevelPage() {
  const t = useTheme();
  const { n: raw } = useLocalSearchParams<{ n?: string }>();
  const n = Math.min(LAST_LEVEL, Math.max(1, Number(raw) || 1));
  const level = LEVELS[n - 1];
  const { state, ready } = useLearn();
  const path = useCoursePath(); // feat_learn_gurmukhi_v2: levels the course has opened are open here too
  const x = useExperience();
  const look = useLook(x);
  const speech = useSpeech(x.speechRate);
  const s = x.textScale;
  if (!ready || (path.on && !path.ready)) return <Screen><Stack.Screen options={{ title: `Level ${n}` }} /></Screen>;
  const open = n <= state.reached;
  const m = mastery(state, n);
  const right = (state.answers[String(n)] ?? []).reduce((a, b) => a + b, 0);
  return (
    <Screen>
      <Stack.Screen options={{ title: `Level ${n}: ${level.title}` }} />
      <View>
        <Text accessibilityRole="header" style={[type.title, { color: t.ink, fontSize: 26 * s, lineHeight: 34 * s }]}>{level.title}</Text>
        <GText size={22 * s} muted>{level.gurmukhi}</GText>
        <Text style={[type.small, { color: look.sub, fontSize: 14 * s, lineHeight: 20 * s, marginBottom: 8 }]}>Level {n} of {LAST_LEVEL} · {level.skills.join(', ')}</Text>
        <P style={{ fontSize: 16 * s, lineHeight: 25 * s }}>{level.about}</P>
        {open ? (
          <View style={{ marginTop: 14 }}>
            <ProgressBar value={m} />
            <Text style={[type.small, { color: look.sub, marginTop: 6, fontSize: 14 * s, lineHeight: 20 * s }]}>
              {right} of your last {MASTERY_WINDOW} answers right.{' '}
              {n < LAST_LEVEL ? (n < state.reached ? `Level ${n + 1} is open.` : `${Math.round(UNLOCK_AT * 100)}% opens Level ${n + 1}.`) : 'Keep reviewing what is due.'}
            </Text>
            <View style={{ marginTop: 14 }}><Button title={n === 7 ? 'Read and answer' : 'Practise this level'} icon="play" onPress={() => router.push(`/learn/play?level=${n}`)} /></View>
          </View>
        ) : (
          <P muted style={{ marginTop: 12, fontSize: 15 * s }}>{path.on && unitLevel(n) ? `This level opens when you pass that part of the steps, or reach 80% in Level ${n - 1}, or after the placement check.` : `This level opens when you reach 80% in Level ${n - 1}, or after the placement check.`}</P>
        )}
      </View>
      {open ? <LearnPart n={n} speech={speech} /> : null}
    </Screen>
  );
}

// What there is to look at before practising. Every Gurmukhi item can be heard when the phone has a Punjabi voice.
function LearnPart({ n, speech }: { n: number; speech: { available: boolean; speak: (s: string) => void } }) {
  const t = useTheme();
  const x = useExperience();
  const look = useLook(x);
  const d = useLearnData();
  const [pick, setPick] = useState<number | null>(null);
  const tutor = useContent().on('gurmukhi_sound'); // Gurmukhi sound (job 118): the tutor is on Alphabet and sounds
  const [theme, setTheme] = useState<string>('');
  const s = x.textScale;
  const themes = useMemo(() => [...new Set((n === 6 ? d.sentences : d.words).map((w) => w.theme))], [d, n]);
  const row = (key: string, big: string, lines: string[], say: string) => (
    <LearnRow key={key} x={x} left={<Text style={{ fontFamily: fonts.gurmukhiBold, color: t.ink, fontSize: 28 * s, lineHeight: GURMUKHI_LINE(28 * s), minWidth: 60 * s, textAlign: 'center' }}>{big}</Text>}
      title={lines[0] ?? ''} right={<HearIt text={say} speech={speech} x={{ ...x, textScale: 0.85 }} label="Hear" />}>
      {lines.slice(1).filter(Boolean).map((l, i) => <Text key={i} style={[type.small, { color: look.sub, fontSize: 14 * s, lineHeight: 20 * s }]}>{l}</Text>)}
    </LearnRow>
  );

  if (n === 1 || n === 2) {
    const l = pick == null ? null : d.letters[pick];
    return (
      <>
        <LHeading x={x}>The 35 letters</LHeading>
        <P muted style={{ marginBottom: 8, fontSize: 14 * s }}>Tap a letter to see its name and sound.{n === 1 ? ` ${SOUND_COUNT}` : ''}</P>
        {n === 1 && tutor ? <Button title="Pronunciation tutor" icon="volume-high" tone="ghost" onPress={() => router.push('/learn/letters')} style={{ marginBottom: 10 }} /> : null}
        <LetterGrid letters={d.letters} selected={pick} scale={Math.min(s, 1.3)} labelOf={(le) => `${le.name}, says ${d.base[le.glyph]}`} onOpen={(i) => { setPick(i); speech.speak(d.letters[i].glyph); }} />
        {l ? row(l.glyph, l.glyph, [`${l.name} (${l.roman})`, `Sound: ${d.base[l.glyph]}. ${l.sound}`, l.examples.length ? `As in ${l.examples.map((e) => `${e.word} ${e.roman} (${e.meaning})`).join(', ')}` : l.note ?? ''], l.glyph) : null}
      </>
    );
  }
  if (n === 3) {
    return (
      <>
        <LHeading x={x}>Vowel signs on ਕ</LHeading>
        <P muted style={{ marginBottom: 8, fontSize: 14 * s }}>With no sign (mukta), ਕ reads "ka".</P>
        {d.vowels.map((v) => row(v.name, 'ਕ' + v.sign, [`${v.name}: k${v.roman}`, v.sound, `${v.example.word} ${v.example.roman} (${v.example.meaning})`], 'ਕ' + v.sign))}
      </>
    );
  }
  if (n === 4) {
    return (
      <>
        <LHeading x={x}>Special signs</LHeading>
        {d.signs.map((g) => row(g.id, g.shown, [g.name, g.what, g.examples.map((e) => `${e.word} ${e.roman} (${e.meaning})`).join(', ')], g.examples[0]?.word ?? g.shown))}
        <LHeading x={x}>Letters with a dot at the foot</LHeading>
        {d.nukta.map((l) => row(l.glyph, l.glyph, [l.name, l.sound, l.examples.map((e) => `${e.word} ${e.roman} (${e.meaning})`).join(', ') || (l.note ?? '')], l.glyph))}
      </>
    );
  }
  if (n === 5 || n === 6) {
    const shown = theme || x.themes.find((th) => themes.includes(th)) || themes[0] || '';
    return (
      <>
        <LHeading x={x}>{n === 5 ? 'Words by theme' : 'Sentences by theme'}</LHeading>
        <Row gap={8} style={{ marginBottom: 12 }}>
          {themes.map((th) => <Pill key={th} label={th[0].toUpperCase() + th.slice(1)} active={th === shown} onPress={() => setTheme(th)} />)}
        </Row>
        {n === 5
          ? d.words.filter((w) => w.theme === shown).map((w) => row(w.id, w.gurmukhi, [w.english, w.roman], w.gurmukhi))
          : d.sentences.filter((w) => w.theme === shown).map((w) => (
            <View key={w.id} style={{ paddingVertical: 12, borderBottomWidth: look.border, borderBottomColor: look.line }}>
              <GText size={22 * s}>{w.gurmukhi + w.end}</GText>
              <Text style={[type.small, { color: look.sub, fontSize: 14 * s, lineHeight: 20 * s }]}>{w.roman}</Text>
              <Text style={[type.body, { color: t.ink, fontSize: 15 * s }]}>{w.english}</Text>
              <View style={{ alignSelf: 'flex-start', marginTop: 6 }}><HearIt text={w.gurmukhi} speech={speech} x={{ ...x, textScale: 0.85 }} label="Hear" /></View>
            </View>
          ))}
      </>
    );
  }
  if (n === 7) {
    return (
      <>
        <LHeading x={x}>Passages</LHeading>
        {d.passages.map((p) => (
          <LearnRow key={p.id} x={x} title={p.titleEnglish} detail={`${p.lines.length} lines`} label={`Read ${p.titleEnglish}`} onPress={() => router.push(`/learn/play?level=7&passage=${p.id}`)}>
            <GText size={22 * s}>{p.title}</GText>
          </LearnRow>
        ))}
      </>
    );
  }
  return (
    <View>
      <LHeading x={x}>{n === 8 ? 'How tracing works' : n === 9 ? 'How spelling works' : 'How review works'}</LHeading>
      <P style={{ fontSize: 15 * s, lineHeight: 22 * s }}>
        {n === 8 ? 'A grey letter or word appears. Go over it with your finger, then tap Done. The app only checks that you covered the shape; it does not read handwriting.'
          : n === 9 ? (speech.available ? 'Listen to the word (or look at the picture), then tap the letter bubbles in order to build it.' : 'Look at the picture and meaning, then tap the letter bubbles in order to build the word. Your phone has no Punjabi voice, so listening is not available.')
          : 'Things you have learned come back after 1, 3, 7, 14 and 30 days. A miss brings an item back the same day, so it gets another chance.'}
      </P>
    </View>
  );
}
