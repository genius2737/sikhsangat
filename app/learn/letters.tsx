import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Button, Card, fonts, GText, H, P, Pill, ProgressBar, Row, Screen, type, useTheme } from '@/ui';
import { LETTERS, VOWELS } from '@/data/gurmukhi';
import { useGurmukhiProgress } from '@/gurmukhiProgress';
import { GURMUKHI_FONT } from '@/gurmukhi/font';
import { LetterGrid } from '@/gurmukhi/LetterGrid';
import { LetterDetail } from '@/gurmukhi/LetterDetail';
import { Practice } from '@/gurmukhi/Practice';
import { ROUND_LENGTH } from '@/gurmukhi/quiz';
import { useContent } from '@/content';
import { progressCardSvg, cardFileName } from '@/sharecard/logic';
import { shareCard } from '@/sharecard/share';

export default function Letters() {
  const t = useTheme();
  const { on } = useContent();
  const router = useRouter();
  const { progress, toggleLearned, recordScore } = useGurmukhiProgress();
  const [mode, setMode] = useState<'letters' | 'practice'>('letters');
  const [open, setOpen] = useState<number | null>(null);
  const learnedCount = LETTERS.filter((l) => progress.learned.includes(l.glyph)).length;

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Alphabet and sounds' }} />

      <Card>
        <Text style={[type.heading, { color: t.ink }]}>
          {learnedCount} of {LETTERS.length} learned
        </Text>
        <View style={{ marginVertical: 10 }}>
          <ProgressBar value={learnedCount / LETTERS.length} />
        </View>
        {on('share_card') ? <Button title="Share picture" tone="ghost" onPress={() => { shareCard(progressCardSvg({ title: 'Alphabet and sounds', done: learnedCount, total: LETTERS.length, line: progress.rounds ? `Best practice score: ${progress.best} / ${ROUND_LENGTH}` : undefined }), cardFileName('progress')).catch(() => {}); }} /> : null}
        <P muted>{progress.rounds ? `Best practice score: ${progress.best} / ${ROUND_LENGTH}` : 'No practice rounds yet.'}</P>
      </Card>

      <Row>
        <Pill label="Letters" active={mode === 'letters'} onPress={() => setMode('letters')} />
        <Pill label="Practice" active={mode === 'practice'} onPress={() => setMode('practice')} />
      </Row>
      <View style={{ height: 12 }} />

      {mode === 'practice' ? (
        <Practice best={progress.best} onFinish={recordScore} onExit={() => setMode('letters')} />
      ) : (
        <>
          <P muted style={{ marginBottom: 10 }}>
            Tap a letter to see it large, hear how it sounds in English letters, and try some words. Audio may come in a later update.
          </P>
          <H>Letters</H>
          <LetterGrid learned={progress.learned} onOpen={setOpen} />
          <Button title={`Practice: ${ROUND_LENGTH} questions`} onPress={() => setMode('practice')} />
          <View style={{ height: 16 }} />

          {on('barakhadi') ? <Button title="Barakhadi: every letter with every vowel sign" tone="ghost" onPress={() => router.push('/learn/barakhadi')} /> : null}
          <View style={{ height: 16 }} />
          <H>Vowel signs</H>
          <P muted style={{ marginBottom: 10 }}>Each sign is shown on ਕ. With no sign (mukta), ਕ reads "ka".</P>
          {VOWELS.map((v) => (
            <Card key={v.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              <GText size={34} style={{ minWidth: 56, textAlign: 'center' }}>ਕ{v.sign}</GText>
              <View style={{ flex: 1 }}>
                <P style={{ fontFamily: fonts.bold }}>{v.name}</P>
                <P muted>{v.sound}</P>
                <P muted>
                  <Text style={{ fontFamily: GURMUKHI_FONT }}>{v.example.word}</Text> · {v.example.roman} · {v.example.meaning}
                </P>
              </View>
            </Card>
          ))}
        </>
      )}

      <LetterDetail
        index={open}
        learned={progress.learned}
        onToggleLearned={toggleLearned}
        onChange={setOpen}
        onClose={() => setOpen(null)}
      />
    </Screen>
  );
}
