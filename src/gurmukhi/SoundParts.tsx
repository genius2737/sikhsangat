// Gurmukhi sound (feat_gurmukhi_sound): the speaker buttons, the barakhadi grid and the pronunciation tutor.
// Every screen that uses these first checks on('gurmukhi_sound'); while it is off none of this is drawn.
import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, GText, P, radius, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { LHeading } from '@/learn/components';
import { useChrome, useSaid } from '@/chrome/useChrome';
import { useClipRecorder } from './clipRecorder';
import { VOWELS, type Letter } from '@/data/gurmukhi';
import { LetterGrid } from './LetterGrid';
import { CONSONANTS, barakhadiRow, mouthHint, nextStep, sourceLabel, type Source, type Speed, type TutorStep } from './sound';
import type { Sound } from './useSound';

// Every new word on these screens, in English. The screens show them through ct() (feat_chrome_i18n): the Punjabi and Hindi
// drafts are in src/chrome/learnArea.ts, waiting for a native reader. The mouth-position hints of sound.ts go
// through say() (drafts in src/learn/lessonText.ts, for a Punjabi speaker to check: they teach pronunciation).
export const S = {
  hear: 'Hear it', slow: 'Hear it slowly', hearLabel: (w: string) => `Hear ${w}`, slowLabel: (w: string) => `Hear ${w} slowly`,
  none: 'Sound not added yet', loading: 'Looking for recordings', offline: 'Offline: recordings cannot be reached, so the phone\'s own voice is used when it has one.',
  failed: 'The recording did not open. Check the internet and try again.', failedVoice: 'The recording did not open, so the phone\'s own voice was used.',
  speed: 'Speed', normal: 'Normal', slowSpeed: 'Slow',
  barakhadi: 'Barakhadi: a letter with each vowel sign', barakhadiHelp: 'Pick a letter, then tap each box to hear it.', pickLetter: (n: string) => `Letter ${n}`,
  tutor: 'Pronunciation tutor', stepOf: (n: number) => `Step ${n} of 3`,
  mouth: 'Mouth position', mouthNote: 'A guide in words.',
  s1: 'Listen', s1Help: 'Hear the sound a few times, slowly first.',
  s2: 'Say it', s2Help: 'Now say it out loud. Take your time.',
  s3: 'Compare', s3Help: 'Hear the sound again and compare it with yours.',
  next: 'Next step', again: 'Start again',
  consent: 'You can record yourself to compare. The recording stays on this phone or in this browser, is used only here, and is deleted when you leave this letter. It is never sent anywhere.',
  record: 'Record myself', recording: 'Stop recording', mine: 'Play my recording', stopMine: 'Stop', discard: 'Delete my recording',
  again2: 'Record again', silent: 'No voice was heard. Check that the microphone is on, then try again.', recorded: 'Recorded. Go to the next step to compare it with the sound.',
  denied: 'The microphone was not allowed, so recording is off. You can still say it out loud.',
  noRecord: 'Recording yourself is not available here. You can still say it out loud.',
  quizHear: 'Listen, then pick the letter', quizNone: 'The sound quiz needs a recording, or a Punjabi or Hindi voice on this phone, and none is here yet.',
};

// Where a sound comes from, in the app language (sourceLabel in sound.ts gives the English).
function sourceWord(src: Source, ct: (en: string, v?: Record<string, string | number>) => string) {
  return src.kind === 'recording' && src.speaker ? ct('Recording: {name}', { name: src.speaker }) : ct(sourceLabel(src));
}

// A recording that would not open is never a silent tap: it says so, and what was heard in its place.
export function SoundFailed({ sound, text, center }: { sound: Sound; text?: string; center?: boolean }) {
  const ct = useChrome();
  const f = sound.failed;
  if (!f || (text !== undefined && f.text !== text)) return null;
  return <View accessibilityLiveRegion="polite"><P style={{ textAlign: center ? 'center' : 'left' }}>{ct(f.voice ? S.failedVoice : S.failed)}</P></View>;
}

// Hear it / Hear it slowly, with the name of the voice under them. With no sound at all it says so plainly and shows no button.
// `rate` and `scale` (optional) follow the learner's speech speed and text size, as in the Learn course.
export function SpeakRow({ sound, text, name, center, rate = 1, scale = 1 }: { sound: Sound; text: string; name: string; center?: boolean; rate?: number; scale?: number }) {
  const t = useTheme();
  const ct = useChrome();
  const src = sound.source(text);
  if (!sound.enabled) return null;
  // A size for the learner's text size, with the line height of the script the words come out in.
  const sized = (s: string) => (scale !== 1 ? typo('body', s, 15 * scale) : undefined);
  if (src.kind === 'none') {
    // sized() needs only the script, which is the same for the three lines (all three are in the table)
    return <P muted style={{ textAlign: center ? 'center' : 'left', ...sized(ct(S.none)) }}>{ct(sound.state === 'loading' ? S.loading : sound.state === 'offline' ? S.offline : S.none)}</P>;
  }
  const Btn = ({ speed }: { speed: Speed }) => {
    const word = ct(speed === 'slow' ? S.slow : S.hear);
    return (
      <Pressable
        onPress={() => sound.play(text, speed, rate)}
        accessibilityRole="button"
        accessibilityLabel={speed === 'slow' ? ct('Hear {name} slowly', { name }) : ct('Hear {name}', { name })}
        style={({ pressed }) => ({ minHeight: 48, minWidth: 48, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: radius.chip, borderWidth: 1, borderColor: t.line, backgroundColor: pressed ? t.sand : t.card })}
      >
        <Icon name="volume-high" size={20} color={t.ink} />
        <Text style={[typo('bodyStrong', word, scale !== 1 ? 15 * scale : undefined), { color: t.ink }]}>{word}</Text>
      </Pressable>
    );
  };
  const from = sourceWord(src, ct) + (sound.state === 'offline' && src.kind !== 'recording' ? '. ' + ct(S.offline) : '');
  return (
    <View style={{ alignItems: center ? 'center' : 'flex-start', gap: 6 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: center ? 'center' : 'flex-start' }}>
        <Btn speed="normal" />
        <Btn speed="slow" />
      </View>
      <P muted style={sized(from)}>{from}</P>
      <SoundFailed sound={sound} text={text} center={center} />
    </View>
  );
}

// Normal / Slow choice used by the grid.
function SpeedPick({ value, onChange }: { value: Speed; onChange: (s: Speed) => void }) {
  const t = useTheme();
  const ct = useChrome();
  return (
    <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
      <P muted>{ct(S.speed)}</P>
      {(['normal', 'slow'] as Speed[]).map((s) => (
        <Pressable
          key={s}
          onPress={() => onChange(s)}
          accessibilityRole="radio"
          accessibilityState={{ checked: value === s }}
          aria-checked={value === s}
          style={{ minHeight: 48, minWidth: 48, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', borderRadius: radius.chip, borderWidth: value === s ? 2 : 1, borderColor: value === s ? t.primary : t.line, backgroundColor: value === s ? t.sand : t.card }}
        >
          <Text style={[typo('bodyStrong', ct(s === 'slow' ? S.slowSpeed : S.normal)), { color: t.ink }]}>{ct(s === 'slow' ? S.slowSpeed : S.normal)}</Text>
        </Pressable>
      ))}
    </View>
  );
}

// Barakhadi: pick a consonant, tap each vowel-sign box to hear it. A box with no sound at all is only shown, never a dead button.
export function Barakhadi({ sound }: { sound: Sound }) {
  const t = useTheme();
  const ct = useChrome();
  const say = useSaid('learn');
  const [pick, setPick] = useState(0);
  const [speed, setSpeed] = useState<Speed>('normal');
  if (!sound.enabled) return null;
  const letter = CONSONANTS[pick];
  const cells = barakhadiRow(letter);
  return (
    <View>
      <LHeading>{ct(S.barakhadi)}</LHeading>
      <P muted style={{ marginBottom: 10 }}>{ct(S.barakhadiHelp)}</P>
      <LetterGrid letters={CONSONANTS} selected={pick} onOpen={setPick} labelOf={(l) => ct('Letter {name}', { name: say(l.name) })} />
      <SpeedPick value={speed} onChange={setSpeed} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {cells.map((c, i) => {
          const speakable = sound.source(c.text).kind !== 'none';
          const body = (
            <>
              <GText size={40}>{c.text}</GText>
              <Text style={[typo('small', say(VOWELS[i].name)), { color: t.sub }]}>{say(VOWELS[i].name)}</Text>
            </>
          );
          const box = { width: '30%' as const, flexGrow: 1, maxWidth: '33%' as const, minHeight: 84, borderRadius: radius.chip, borderWidth: 1, borderColor: t.line, alignItems: 'center' as const, justifyContent: 'center' as const };
          return speakable ? (
            <Pressable key={c.text} onPress={() => sound.play(c.text, speed)} accessibilityRole="button" accessibilityLabel={ct('Hear {name}', { name: ct('{letter} with {sign}', { letter: say(letter.name), sign: say(VOWELS[i].name) }) })} style={({ pressed }) => [box, { backgroundColor: pressed ? t.sand : t.card }]}>
              {body}
            </Pressable>
          ) : (
            <View key={c.text} style={[box, { backgroundColor: t.card }]}>{body}</View>
          );
        })}
      </View>
      {cells.every((c) => sound.source(c.text).kind === 'none') ? <P muted style={{ marginTop: 10 }}>{ct(sound.state === 'loading' ? S.loading : S.none)}</P> : null}
      {sound.state === 'offline' ? <P muted style={{ marginTop: 6 }}>{ct(S.offline)}</P> : null}
      <SoundFailed sound={sound} />
    </View>
  );
}

// Hear, repeat, compare for one letter, with the mouth position in words.
export function Tutor({ letter, sound }: { letter: Letter; sound: Sound }) {
  const t = useTheme();
  const ct = useChrome();
  const say = useSaid('learn');
  const [step, setStep] = useState<TutorStep>('hear');
  // The learner's own try, for comparing: kept on this phone or browser only, deleted on leaving, never sent.
  const mine = useClipRecorder();
  const { discard } = mine;
  useEffect(() => { setStep('hear'); discard(); }, [letter.glyph, discard]);
  if (!sound.enabled) return null;
  const n = step === 'hear' ? 1 : step === 'repeat' ? 2 : 3;
  const hint = say(mouthHint(letter));
  const mouthWord = ct(S.mouth);
  return (
    <View style={{ paddingTop: 12, paddingHorizontal: 6 }}>
      <P muted>{ct('Step {n} of 3', { n })}: {ct(step === 'hear' ? S.s1 : step === 'repeat' ? S.s2 : S.s3)}</P>
      <P style={{ marginVertical: 8 }}>{ct(step === 'hear' ? S.s1Help : step === 'repeat' ? S.s2Help : S.s3Help)}</P>

      {hint ? (
        <View style={{ marginBottom: 10 }}>
          <Text style={[typo('bodyStrong', mouthWord), { color: t.ink }]}>{mouthWord}</Text>
          <P>{hint}</P>
          <P muted>{ct(S.mouthNote)}</P>
        </View>
      ) : null}

      {step !== 'repeat' ? <SpeakRow sound={sound} text={letter.glyph} name={say(letter.name)} /> : null}

      {step === 'repeat' ? (
        mine.state === 'unavailable' || !mine.canRecord ? <P muted>{ct(S.noRecord)}</P> : (
          <View style={{ gap: 10 }}>
            {mine.state === 'idle' || mine.state === 'denied' ? <P muted>{ct(S.consent)}</P> : null}
            {mine.state === 'denied' ? <P>{ct(S.denied)}</P> : null}
            {mine.state === 'silent' ? <P>{ct(S.silent)}</P> : null}
            {mine.state === 'recording' ? <Button title={ct(S.recording)} icon="stop" tone="accent" onPress={mine.stop} /> : <Button title={ct(mine.state === 'ready' ? S.again2 : S.record)} icon="mic" tone="ghost" onPress={mine.start} />}
            {mine.state === 'ready' ? <P muted>{ct(S.recorded)}</P> : null}
          </View>
        )
      ) : null}

      {step === 'compare' && mine.state === 'ready' ? (
        <View style={{ gap: 10, marginTop: 10 }}>
          <Button title={ct(mine.playing ? S.stopMine : S.mine)} icon={mine.playing ? 'stop' : 'play'} tone="ghost" onPress={mine.playing ? mine.stopPlaying : mine.play} />
          <Button title={ct(S.discard)} icon="trash-outline" tone="ghost" onPress={mine.discard} />
        </View>
      ) : null}

      <View style={{ marginTop: 12 }}>
        {step !== 'compare' ? <Button title={ct(S.next)} onPress={() => { if (mine.state === 'recording') mine.stop(); setStep(nextStep(step)); }} /> : <Button title={ct(S.again)} tone="ghost" onPress={() => { mine.discard(); setStep('hear'); }} />}
      </View>
    </View>
  );
}
