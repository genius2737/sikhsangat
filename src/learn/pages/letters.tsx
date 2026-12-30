import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Button, GText, P, ProgressBar, Screen, typo, useTheme } from '@/ui';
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
import { useChrome, useLesson, useSaid } from '@/chrome/useChrome';
import { saveRound } from '@/learn/hooks';
import { progressCardSvg, cardFileName } from '@/sharecard/logic';
import { shareCard } from '@/sharecard/share';
import { FloorLink } from '@/voice/FloorLink';
import { LearnButton } from '@/learn/wayOn';

export default function Letters() {
  const t = useTheme();
  const ct = useChrome();
  const say = useSaid('learn');
  const { meaning } = useLesson();
  const { on } = useContent();
  const router = useRouter();
  const { progress, toggleLearned, recordScore } = useGurmukhiProgress();
  const sound = useSound(); // Gurmukhi sound: sound.enabled is false while feat_gurmukhi_sound is off
  const [mode, setMode] = useState<'letters' | 'practice' | 'sound'>('letters');
  const [open, setOpen] = useState<number | null>(null);
  const has = (text: string) => sound.source(text).kind !== 'none';
  const canHear = sound.enabled && LETTERS.every((l) => sound.source(l.glyph).kind !== 'none'); // no promise of a sound that is not there
  const heard = sound.enabled ? LETTERS.filter((l) => has(l.glyph)).length : 0;
  const openLetter = (i: number) => {
    const g = LETTERS[i].glyph;
    if (sound.enabled && sound.source(g).kind !== 'none') sound.play(g, 'normal'); else sound.stop();
    setOpen(i);
  };
  const learnedCount = LETTERS.filter((l) => progress.learned.includes(l.glyph)).length;
  const learnedLine = ct('{n} of {total} learned', { n: learnedCount, total: LETTERS.length });

  return (
    <Screen>
      <FloorLink />
      <Stack.Screen options={{ title: ct('Alphabet and sounds') }} />

      <Tabs role="button" fill items={[{ key: 'letters', label: ct('Letters') }, { key: 'practice', label: ct('Practice') }, ...(sound.enabled ? [{ key: 'sound', label: ct('Sound quiz') }] : [])]} value={mode} onChange={(k) => setMode(k as typeof mode)} style={{ marginBottom: 14 }} />

      {mode === 'sound' ? (
        soundPool(sound).length >= 4 ? <Practice onFinish={(n) => saveRound(ct('Sound quiz'), n, ROUND_LENGTH)} onExit={() => setMode('letters')} sound={sound} /> : (
          <View><P muted>{ct(sound.state === 'loading' ? SOUND.loading : SOUND.quizNone)}</P><Button title={ct('Back to letters')} tone="ghost" onPress={() => setMode('letters')} style={{ marginTop: 10 }} /></View>
        )
      ) : mode === 'practice' ? (
        <Practice best={progress.best} beginner={!progress.rounds} onFinish={(n) => { recordScore(n); saveRound(ct('Letter practice'), n, ROUND_LENGTH); }} onExit={() => setMode('letters')} />
      ) : (
        <>
          {/* The letters first: one short line, then the grid. A tap plays the letter where there is a sound and opens it large. */}
          <P style={{ marginBottom: 10 }}>{canHear ? ct('Tap a letter to hear it and see it large.') : heard ? ct('Tap a letter to see it large. {n} of the {total} letters can be heard too.', { n: heard, total: LETTERS.length }) : ct('Tap a letter to see it large, with its sound in English letters and some words to try.')}</P>
          <LetterGrid learned={progress.learned} onOpen={openLetter} />
          <Text style={[typo('small', learnedLine), { color: t.sub, marginBottom: 6 }]}>{learnedLine}</Text>
          <View style={{ marginBottom: 14 }}><ProgressBar value={learnedCount / LETTERS.length} /></View>
          <Button title={ct('Practice: {n} questions', { n: ROUND_LENGTH })} icon="play" tone="accent" onPress={() => setMode('practice')} />

          <LHeading>{ct('Vowel signs')}</LHeading>
          <P muted style={{ marginBottom: 10 }}>{ct('Each sign is shown on ਕ. With no sign (mukta), ਕ reads "ka".')}</P>
          <View style={{ borderTopWidth: 1, borderTopColor: t.line }}>
            {VOWELS.map((v) => (
              <LearnRow key={v.name} left={<GText size={32} style={{ minWidth: 56, textAlign: 'center' }}>ਕ{v.sign}</GText>} title={say(v.name)} detail={say(v.sound)}>
                <P muted style={typo('body', meaning(v.example.meaning))}>
                  <Text style={{ fontFamily: GURMUKHI_FONT }}>{v.example.word}</Text> · {v.example.roman} · {meaning(v.example.meaning)}
                </P>
                {sound.enabled && has('ਕ' + v.sign) ? <SpeakRow sound={sound} text={'ਕ' + v.sign} name={say(v.name)} /> : null}
              </LearnRow>
            ))}
          </View>
          <Barakhadi sound={sound} />
          {on('barakhadi') ? <Button title={ct('Open Painti Akhri: the whole chart')} tone="ghost" onPress={() => router.push('/learn/barakhadi')} style={{ marginTop: 14 }} /> : null}

          <LHeading>{ct('Your practice')}</LHeading>
          <P muted>{progress.rounds ? ct('Best practice score: {best} / {total}', { best: progress.best, total: ROUND_LENGTH }) : ct('No practice rounds yet.')}</P>
          {/* The shared picture keeps its English words: it is drawn in a Latin face (src/sharecard). */}
          {on('share_card') ? <Button title={ct('Share picture')} tone="ghost" onPress={() => { shareCard(progressCardSvg({ title: 'Alphabet and sounds', done: learnedCount, total: LETTERS.length, line: progress.rounds ? `Best practice score: ${progress.best} / ${ROUND_LENGTH}` : undefined }), cardFileName('progress')).catch(() => {}); }} style={{ marginTop: 10, alignSelf: 'flex-start' }} /> : null}
        </>
      )}

      <LetterDetail
        index={open}
        learned={progress.learned}
        onToggleLearned={toggleLearned}
        onChange={openLetter} // Next and Previous sound the letter too, as a tap on it does
        onClose={() => { sound.stop(); setOpen(null); }}
        sound={sound.enabled ? sound : undefined}
      />
      <LearnButton />
    </Screen>
  );
}
