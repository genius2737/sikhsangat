import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, Card, fonts, GText, H, MIN_TOUCH, P, Pill, ProgressBar, radius, Row, Screen, SectionTitle, type, useIconText, useTheme } from '@/ui';
import { useExperience, useLearn, useLearnData, useLook, useSpeech } from '@/learn/hooks';
import { HearIt } from '@/learn/components';
import { LAST_LEVEL, LEVELS, mastery, MASTERY_WINDOW, UNLOCK_AT } from '@/learn/logic';
import { GamesGate } from '@/learn/screens';

export default function LevelScreen() {
  return <GamesGate><LevelPage /></GamesGate>;
}

function LevelPage() {
  const t = useTheme();
  const it = useIconText();
  const { n: raw } = useLocalSearchParams<{ n?: string }>();
  const n = Math.min(LAST_LEVEL, Math.max(1, Number(raw) || 1));
  const level = LEVELS[n - 1];
  const { state, ready } = useLearn();
  const x = useExperience();
  const look = useLook(x);
  const speech = useSpeech(x.speechRate);
  const s = x.textScale;
  if (!ready) return <Screen><Stack.Screen options={{ title: `Level ${n}` }} /></Screen>;
  const open = n <= state.reached;
  const m = mastery(state, n);
  const right = (state.answers[String(n)] ?? []).reduce((a, b) => a + b, 0);
  return (
    <Screen>
      <Stack.Screen options={{ title: `Level ${n}: ${level.title}` }} />
      <Card>
        <Text style={[type.overline, { color: it }]}>LEVEL {n} OF {LAST_LEVEL}</Text>
        <Text accessibilityRole="header" style={{ fontFamily: fonts.serifBold, color: t.ink, fontSize: 26 * s, lineHeight: 34 * s, marginTop: 4 }}>{level.title}</Text>
        <GText size={24 * s} muted>{level.gurmukhi}</GText>
        <P style={{ fontSize: 15 * s, lineHeight: 22 * s }}>{level.about}</P>
        <Row gap={6} style={{ marginTop: 10 }}>
          {level.skills.map((k) => (
            <View key={k} style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, backgroundColor: t.sand }}>
              <Text style={[type.label, { color: t.ink, fontSize: 13 * s }]}>{k}</Text>
            </View>
          ))}
        </Row>
        {open ? (
          <View style={{ marginTop: 14 }}>
            <ProgressBar value={m} />
            <Text style={[type.small, { color: look.sub, marginTop: 6, fontSize: 13 * s, lineHeight: 18 * s }]}>
              {right} of your last {MASTERY_WINDOW} answers right.{' '}
              {n < LAST_LEVEL ? (n < state.reached ? `Level ${n + 1} is open.` : `${Math.round(UNLOCK_AT * 100)}% opens Level ${n + 1}.`) : 'Keep reviewing what is due.'}
            </Text>
            <View style={{ marginTop: 14 }}><Button title={n === 7 ? 'Read and answer' : 'Practise this level'} icon="play" onPress={() => router.push(`/learn/play?level=${n}`)} /></View>
          </View>
        ) : (
          <P muted style={{ marginTop: 12, fontSize: 15 * s }}>This level opens when you reach 80% in Level {n - 1}, or after the placement check.</P>
        )}
      </Card>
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
  const [theme, setTheme] = useState<string>('');
  const s = x.textScale;
  const themes = useMemo(() => [...new Set((n === 6 ? d.sentences : d.words).map((w) => w.theme))], [d, n]);
  const row = (key: string, big: string, lines: string[], say: string) => (
    <View key={key} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, marginBottom: 8, borderRadius: radius.card, borderWidth: look.border, borderColor: look.line, backgroundColor: t.card }}>
      <Text style={{ fontFamily: fonts.gurmukhiBold, color: t.ink, fontSize: 30 * s, lineHeight: 48 * s, minWidth: 60 * s, textAlign: 'center' }}>{big}</Text>
      <View style={{ flex: 1 }}>{lines.filter(Boolean).map((l, i) => <Text key={i} style={[i ? type.small : type.bodyStrong, { color: i ? look.sub : t.ink, fontSize: (i ? 13 : 15) * s, lineHeight: (i ? 18 : 22) * s }]}>{l}</Text>)}</View>
      <HearIt text={say} speech={speech} x={{ ...x, textScale: 0.85 }} label="Hear" />
    </View>
  );

  if (n === 1 || n === 2) {
    const l = pick == null ? null : d.letters[pick];
    return (
      <>
        <SectionTitle title="The 35 letters" />
        <P muted style={{ marginBottom: 8, fontSize: 14 * s }}>Tap a letter to see its name and sound.</P>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          {d.letters.map((le, i) => (
            <Pressable key={le.glyph} onPress={() => { setPick(i); speech.speak(le.glyph); }} accessibilityRole="button" accessibilityLabel={`${le.name}, says ${d.base[le.glyph]}`}
              style={({ pressed }) => ({ width: '18.4%', minHeight: 64 * Math.min(s, 1.3), borderRadius: radius.chip, borderWidth: pick === i ? 2 : look.border, borderColor: pick === i ? t.ink : look.line, backgroundColor: pick === i ? t.sand : t.card, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.85 : 1 })}>
              <Text style={{ fontFamily: fonts.gurmukhi, color: t.ink, fontSize: 28 * Math.min(s, 1.3), lineHeight: 44 * Math.min(s, 1.3) }}>{le.glyph}</Text>
            </Pressable>
          ))}
        </View>
        {l ? row(l.glyph, l.glyph, [`${l.name} (${l.roman})`, `Sound: ${d.base[l.glyph]}. ${l.sound}`, l.examples.length ? `As in ${l.examples.map((e) => `${e.word} ${e.roman} (${e.meaning})`).join(', ')}` : l.note ?? ''], l.glyph) : null}
      </>
    );
  }
  if (n === 3) {
    return (
      <>
        <SectionTitle title="Vowel signs on ਕ" />
        <P muted style={{ marginBottom: 8, fontSize: 14 * s }}>With no sign (mukta), ਕ reads "ka".</P>
        {d.vowels.map((v) => row(v.name, 'ਕ' + v.sign, [`${v.name}: k${v.roman}`, v.sound, `${v.example.word} ${v.example.roman} (${v.example.meaning})`], 'ਕ' + v.sign))}
      </>
    );
  }
  if (n === 4) {
    return (
      <>
        <SectionTitle title="Special signs" />
        {d.signs.map((g) => row(g.id, g.shown, [g.name, g.what, g.examples.map((e) => `${e.word} ${e.roman} (${e.meaning})`).join(', ')], g.examples[0]?.word ?? g.shown))}
        <SectionTitle title="Letters with a dot at the foot" />
        {d.nukta.map((l) => row(l.glyph, l.glyph, [l.name, l.sound, l.examples.map((e) => `${e.word} ${e.roman} (${e.meaning})`).join(', ') || (l.note ?? '')], l.glyph))}
      </>
    );
  }
  if (n === 5 || n === 6) {
    const shown = theme || x.themes.find((th) => themes.includes(th)) || themes[0] || '';
    return (
      <>
        <SectionTitle title={n === 5 ? 'Words by theme' : 'Sentences by theme'} />
        <Row gap={8} style={{ marginBottom: 12 }}>
          {themes.map((th) => <Pill key={th} label={th[0].toUpperCase() + th.slice(1)} active={th === shown} onPress={() => setTheme(th)} />)}
        </Row>
        {n === 5
          ? d.words.filter((w) => w.theme === shown).map((w) => row(w.id, w.emoji || '·', [w.gurmukhi, `${w.roman}: ${w.english}`], w.gurmukhi))
          : d.sentences.filter((w) => w.theme === shown).map((w) => (
            <View key={w.id} style={{ padding: 12, marginBottom: 8, borderRadius: radius.card, borderWidth: look.border, borderColor: look.line, backgroundColor: t.card }}>
              <GText size={22 * s}>{w.gurmukhi + w.end}</GText>
              <Text style={[type.small, { color: look.sub, fontSize: 13 * s, lineHeight: 18 * s }]}>{w.roman}</Text>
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
        <SectionTitle title="Passages" />
        {d.passages.map((p) => (
          <Pressable key={p.id} onPress={() => router.push(`/learn/play?level=7&passage=${p.id}`)} accessibilityRole="button" accessibilityLabel={`Read ${p.titleEnglish}`}
            style={({ pressed }) => ({ minHeight: MIN_TOUCH + 20, padding: 12, marginBottom: 8, borderRadius: radius.card, borderWidth: look.border, borderColor: look.line, backgroundColor: t.card, opacity: pressed ? 0.85 : 1 })}>
            <GText size={22 * s} bold>{p.title}</GText>
            <Text style={[type.small, { color: look.sub, fontSize: 13 * s }]}>{p.titleEnglish} · {p.lines.length} lines</Text>
          </Pressable>
        ))}
      </>
    );
  }
  return (
    <Card tone="sand">
      <H>{n === 8 ? 'How tracing works' : n === 9 ? 'How spelling works' : 'How review works'}</H>
      <P style={{ fontSize: 15 * s, lineHeight: 22 * s }}>
        {n === 8 ? 'A grey letter or word appears. Go over it with your finger, then tap Done. The app only checks that you covered the shape; it does not read handwriting.'
          : n === 9 ? (speech.available ? 'Listen to the word (or look at the picture), then tap the letter bubbles in order to build it.' : 'Look at the picture and meaning, then tap the letter bubbles in order to build the word. Your phone has no Punjabi voice, so listening is not available.')
          : 'Things you have learned come back after 1, 3, 7, 14 and 30 days. A miss brings an item back the same day, so it gets another chance.'}
      </P>
    </Card>
  );
}
