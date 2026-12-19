import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Button, GText, P, ProgressBar, Screen, type, useTheme } from '@/ui';
import { LHeading, LearnRow } from '@/learn/components';
import { Tabs } from '@/listen/page';
import { LETTERS, VOWELS } from '@/data/gurmukhi';
import { useGurmukhiProgress } from '@/gurmukhiProgress';
import { GURMUKHI_FONT } from '@/gurmukhi/font';
import { LetterGrid } from '@/gurmukhi/LetterGrid';
import { LetterDetail } from '@/gurmukhi/LetterDetail';
import { Practice, soundPool } from '@/gurmukhi/Practice';
import { Barakhadi, SpeakRow, S as SOUND } from '@/gurmukhi/SoundParts';
import { useSound } from '@/gurmukhi/useSound';
import { ROUND_LENGTH } from '@/gurmukhi/quiz';
import { useContent } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { saveRound } from '@/learn/hooks';
import { progressCardSvg, cardFileName } from '@/sharecard/logic';
import { shareCard } from '@/sharecard/share';

export default function Letters() {
  const t = useTheme();
  const ct = useChrome();
  const { on } = useContent();
  const router = useRouter();
  const { progress, toggleLearned, recordScore } = useGurmukhiProgress();
  const sound = useSound(); // Gurmukhi sound: sound.enabled is false while feat_gurmukhi_sound is off
  const [mode, setMode] = useState<'letters' | 'practice' | 'sound'>('letters');
  const [open, setOpen] = useState<number | null>(null);
  const learnedCount = LETTERS.filter((l) => progress.learned.includes(l.glyph)).length;

  return (
    <Screen>
      <Stack.Screen options={{ title: ct('Alphabet and sounds') }} />

      <Text style={[type.heading, { color: t.ink }]}>
        {learnedCount} of {LETTERS.length} learned
      </Text>
      <View style={{ marginVertical: 10 }}>
        <ProgressBar value={learnedCount / LETTERS.length} />
      </View>
      <P muted>{progress.rounds ? `Best practice score: ${progress.best} / ${ROUND_LENGTH}` : 'No practice rounds yet.'}</P>
      {on('share_card') ? <Button title="Share picture" tone="ghost" onPress={() => { shareCard(progressCardSvg({ title: 'Alphabet and sounds', done: learnedCount, total: LETTERS.length, line: progress.rounds ? `Best practice score: ${progress.best} / ${ROUND_LENGTH}` : undefined }), cardFileName('progress')).catch(() => {}); }} style={{ marginTop: 10, alignSelf: 'flex-start' }} /> : null}

      <Tabs role="button" fill items={[{ key: 'letters', label: 'Letters' }, { key: 'practice', label: 'Practice' }, ...(sound.enabled ? [{ key: 'sound', label: 'Sound quiz' }] : [])]} value={mode} onChange={(k) => setMode(k as typeof mode)} style={{ marginTop: 14, marginBottom: 16 }} />

      {mode === 'sound' ? (
        soundPool(sound).length >= 4 ? <Practice best={progress.best} onFinish={() => {}} onExit={() => setMode('letters')} sound={sound} /> : (
          <View><P muted>{sound.state === 'loading' ? SOUND.loading : SOUND.quizNone}</P><Button title="Back to letters" tone="ghost" onPress={() => setMode('letters')} style={{ marginTop: 10 }} /></View>
        )
      ) : mode === 'practice' ? (
        <Practice best={progress.best} beginner={!progress.rounds} onFinish={(n) => { recordScore(n); saveRound('Letter practice', n, ROUND_LENGTH); }} onExit={() => setMode('letters')} />
      ) : (
        <>
          <P muted style={{ marginBottom: 10 }}>
            Tap a letter to see it large, hear how it sounds in English letters, and try some words.{sound.enabled ? '' : ' Audio may come in a later update.'}
          </P>
          <LetterGrid learned={progress.learned} onOpen={setOpen} />
          <Button title={`Practice: ${ROUND_LENGTH} questions`} onPress={() => setMode('practice')} />

          {on('barakhadi') ? <Button title="Barakhadi: every letter with every vowel sign" tone="ghost" onPress={() => router.push('/learn/barakhadi')} /> : null}
          <LHeading>Vowel signs</LHeading>
          <P muted style={{ marginBottom: 10 }}>Each sign is shown on ਕ. With no sign (mukta), ਕ reads "ka".</P>
          <View style={{ borderTopWidth: 1, borderTopColor: t.line }}>
            {VOWELS.map((v) => (
              <LearnRow key={v.name} left={<GText size={32} style={{ minWidth: 56, textAlign: 'center' }}>ਕ{v.sign}</GText>} title={v.name} detail={v.sound}>
                <P muted>
                  <Text style={{ fontFamily: GURMUKHI_FONT }}>{v.example.word}</Text> · {v.example.roman} · {v.example.meaning}
                </P>
                {sound.enabled ? <SpeakRow sound={sound} text={ 'ਕ' + v.sign} name={v.name} /> : null}
              </LearnRow>
            ))}
          </View>
          <Barakhadi sound={sound} />
        </>
      )}

      <LetterDetail
        index={open}
        learned={progress.learned}
        onToggleLearned={toggleLearned}
        onChange={setOpen}
        onClose={() => setOpen(null)}
        sound={sound.enabled ? sound : undefined}
      />
    </Screen>
  );
}
