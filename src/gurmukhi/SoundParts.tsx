// Gurmukhi sound (feat_gurmukhi_sound): the speaker buttons, the barakhadi grid and the pronunciation tutor.
// Every screen that uses these first checks on('gurmukhi_sound'); while it is off none of this is drawn.
import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, GText, P, radius, type, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { LHeading } from '@/learn/components';
import { useClipRecorder } from './clipRecorder';
import { VOWELS, type Letter } from '@/data/gurmukhi';
import { LetterGrid } from './LetterGrid';
import { CONSONANTS, barakhadiRow, mouthHint, nextStep, sourceLabel, type Speed, type TutorStep } from './sound';
import type { Sound } from './useSound';

// Every new word on these screens. The Punjabi and Hindi versions are not written yet: they wait for a Punjabi speaker (see notes).
export const S = {
  hear: 'Hear it', slow: 'Hear it slowly', hearLabel: (w: string) => `Hear ${w}`, slowLabel: (w: string) => `Hear ${w} slowly`,
  none: 'Sound not added yet', loading: 'Looking for recordings', offline: 'Offline: recordings cannot be reached, so the phone\'s own voice is used when it has one.',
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

// Hear it / Hear it slowly, with the name of the voice under them. With no sound at all it says so plainly and shows no button.
// `rate` and `scale` (optional) follow the learner's speech speed and text size, as in the Learn course.
export function SpeakRow({ sound, text, name, center, rate = 1, scale = 1 }: { sound: Sound; text: string; name: string; center?: boolean; rate?: number; scale?: number }) {
  const t = useTheme();
  const src = sound.source(text);
  if (!sound.enabled) return null;
  if (src.kind === 'none') {
    return <P muted style={{ textAlign: center ? 'center' : 'left', ...(scale !== 1 ? { fontSize: 15 * scale } : null) }}>{sound.state === 'loading' ? S.loading : sound.state === 'offline' ? S.offline : S.none}</P>;
  }
  const Btn = ({ speed }: { speed: Speed }) => (
    <Pressable
      onPress={() => sound.play(text, speed, rate)}
      accessibilityRole="button"
      accessibilityLabel={speed === 'slow' ? S.slowLabel(name) : S.hearLabel(name)}
      style={({ pressed }) => ({ minHeight: 48, minWidth: 48, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: radius.chip, borderWidth: 1, borderColor: t.line, backgroundColor: pressed ? t.sand : t.card })}
    >
      <Icon name="volume-high" size={20} color={t.ink} />
      <Text style={[type.bodyStrong, { color: t.ink, ...(scale !== 1 ? { fontSize: 15 * scale } : null) }]}>{speed === 'slow' ? S.slow : S.hear}</Text>
    </Pressable>
  );
  return (
    <View style={{ alignItems: center ? 'center' : 'flex-start', gap: 6 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: center ? 'center' : 'flex-start' }}>
        <Btn speed="normal" />
        <Btn speed="slow" />
      </View>
      <P muted style={scale !== 1 ? { fontSize: 15 * scale } : undefined}>{sourceLabel(src)}{sound.state === 'offline' && src.kind !== 'recording' ? '. ' + S.offline : ''}</P>
    </View>
  );
}

// Normal / Slow choice used by the grid.
function SpeedPick({ value, onChange }: { value: Speed; onChange: (s: Speed) => void }) {
  const t = useTheme();
  return (
    <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
      <P muted>{S.speed}</P>
      {(['normal', 'slow'] as Speed[]).map((s) => (
        <Pressable
          key={s}
          onPress={() => onChange(s)}
          accessibilityRole="radio"
          accessibilityState={{ checked: value === s }}
          aria-checked={value === s}
          style={{ minHeight: 48, minWidth: 48, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', borderRadius: radius.chip, borderWidth: value === s ? 2 : 1, borderColor: value === s ? t.primary : t.line, backgroundColor: value === s ? t.sand : t.card }}
        >
          <Text style={[type.bodyStrong, { color: t.ink }]}>{s === 'slow' ? S.slowSpeed : S.normal}</Text>
        </Pressable>
      ))}
    </View>
  );
}

// Barakhadi: pick a consonant, tap each vowel-sign box to hear it. A box with no sound at all is only shown, never a dead button.
export function Barakhadi({ sound }: { sound: Sound }) {
  const t = useTheme();
  const [pick, setPick] = useState(0);
  const [speed, setSpeed] = useState<Speed>('normal');
  if (!sound.enabled) return null;
  const letter = CONSONANTS[pick];
  const cells = barakhadiRow(letter);
  return (
    <View>
      <LHeading>{S.barakhadi}</LHeading>
      <P muted style={{ marginBottom: 10 }}>{S.barakhadiHelp}</P>
      <LetterGrid letters={CONSONANTS} selected={pick} onOpen={setPick} labelOf={(l) => S.pickLetter(l.name)} />
      <SpeedPick value={speed} onChange={setSpeed} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {cells.map((c, i) => {
          const speakable = sound.source(c.text).kind !== 'none';
          const body = (
            <>
              <GText size={40}>{c.text}</GText>
              <Text style={[type.small, { color: t.sub }]}>{VOWELS[i].name}</Text>
            </>
          );
          const box = { width: '30%' as const, flexGrow: 1, minHeight: 84, borderRadius: radius.chip, borderWidth: 1, borderColor: t.line, alignItems: 'center' as const, justifyContent: 'center' as const };
          return speakable ? (
            <Pressable key={c.text} onPress={() => sound.play(c.text, speed)} accessibilityRole="button" accessibilityLabel={`${S.hearLabel(`${letter.name} with ${VOWELS[i].name}`)}`} style={({ pressed }) => [box, { backgroundColor: pressed ? t.sand : t.card }]}>
              {body}
            </Pressable>
          ) : (
            <View key={c.text} style={[box, { backgroundColor: t.card }]}>{body}</View>
          );
        })}
      </View>
      {cells.every((c) => sound.source(c.text).kind === 'none') ? <P muted style={{ marginTop: 10 }}>{sound.state === 'loading' ? S.loading : S.none}</P> : null}
      {sound.state === 'offline' ? <P muted style={{ marginTop: 6 }}>{S.offline}</P> : null}
    </View>
  );
}

// Hear, repeat, compare for one letter, with the mouth position in words.
export function Tutor({ letter, sound }: { letter: Letter; sound: Sound }) {
  const t = useTheme();
  const [step, setStep] = useState<TutorStep>('hear');
  // The learner's own try, for comparing: kept on this phone or browser only, deleted on leaving, never sent.
  const mine = useClipRecorder();
  const { discard } = mine;
  useEffect(() => { setStep('hear'); discard(); }, [letter.glyph, discard]);
  if (!sound.enabled) return null;
  const n = step === 'hear' ? 1 : step === 'repeat' ? 2 : 3;
  const hint = mouthHint(letter);
  return (
    <View style={{ borderTopWidth: 1, borderTopColor: t.line, paddingTop: 12, marginBottom: 12 }}>
      <Text accessibilityRole="header" style={[type.heading, { color: t.ink }]}>{S.tutor}</Text>
      <P muted>{S.stepOf(n)}: {step === 'hear' ? S.s1 : step === 'repeat' ? S.s2 : S.s3}</P>
      <P style={{ marginVertical: 8 }}>{step === 'hear' ? S.s1Help : step === 'repeat' ? S.s2Help : S.s3Help}</P>

      {hint ? (
        <View style={{ marginBottom: 10 }}>
          <Text style={[type.bodyStrong, { color: t.ink }]}>{S.mouth}</Text>
          <P>{hint}</P>
          <P muted>{S.mouthNote}</P>
        </View>
      ) : null}

      {step !== 'repeat' ? <SpeakRow sound={sound} text={letter.glyph} name={letter.name} /> : null}

      {step === 'repeat' ? (
        mine.state === 'unavailable' || !mine.canRecord ? <P muted>{S.noRecord}</P> : (
          <View style={{ gap: 10 }}>
            {mine.state === 'idle' || mine.state === 'denied' ? <P muted>{S.consent}</P> : null}
            {mine.state === 'denied' ? <P>{S.denied}</P> : null}
            {mine.state === 'silent' ? <P>{S.silent}</P> : null}
            {mine.state === 'recording' ? <Button title={S.recording} icon="stop" tone="accent" onPress={mine.stop} /> : <Button title={mine.state === 'ready' ? S.again2 : S.record} icon="mic" tone="ghost" onPress={mine.start} />}
            {mine.state === 'ready' ? <P muted>{S.recorded}</P> : null}
          </View>
        )
      ) : null}

      {step === 'compare' && mine.state === 'ready' ? (
        <View style={{ gap: 10, marginTop: 10 }}>
          <Button title={mine.playing ? S.stopMine : S.mine} icon={mine.playing ? 'stop' : 'play'} tone="ghost" onPress={mine.playing ? mine.stopPlaying : mine.play} />
          <Button title={S.discard} icon="trash-outline" tone="ghost" onPress={mine.discard} />
        </View>
      ) : null}

      <View style={{ marginTop: 12 }}>
        {step !== 'compare' ? <Button title={S.next} onPress={() => { if (mine.state === 'recording') mine.stop(); setStep(nextStep(step)); }} /> : <Button title={S.again} tone="ghost" onPress={() => { mine.discard(); setStep('hear'); }} />}
      </View>
    </View>
  );
}
