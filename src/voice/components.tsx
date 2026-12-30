// Hear your lessons (Voice Tutor until 29 Dec 2026) on screen: the bar in each step (Play and Pause, Repeat, speed, Auto-read, the words being said with
// the current sentence lit), the note when the phone has no Hindi voice, and Hear it for human recordings.
// Each screen adds one small piece from here, so the shared screens change very little.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { router } from 'expo-router';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { useContent } from '@/content';
import { freePlayer } from '@/listen/freePlayer';
import { useListen } from '@/listen/PlayerProvider';
import { effectiveGain } from '@/listen/volume';
import { Button, Card, Pill, typo, useTheme, radius } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import type { CourseStep } from '@/harmonium/course';
import { MIDDLE_SA, SWARA_PA } from '@/harmonium/basics';
import type { Page, StepSpec } from '@/data/course';
import { LETTERS, NUKTA_LETTERS, SIGNS, VOWELS } from '@/data/gurmukhi';
import { GAMES } from '@/learn/logic';
import type { CoachNote } from '@/learn/coach';
import { StateNote } from '@/page/parts';
import { NO_ENGLISH_VOICE, NO_HINDI_VOICE } from './notes';
import { useScripts } from './useScripts';
import {
  clipList, coachLines, gameIntro, harmoniumLearn, harmoniumPrompt, harmoniumRecap, harmoniumSlip, harmoniumTry, LANGS, pageClips, punjabiPage,
  sargamClips, type Clip, type Item, type Lang, type V as Scripts,
} from './logic';
import { useVoice, type Voice as Engine } from './engine';
import { hasRecording, RECORDINGS } from './recordings';
import { usePrefs } from './store';
import { drop, take } from './floor';
import { FloorLink } from './FloorLink';

export const CLIPS: Clip[] = clipList({ letters: LETTERS, vowels: VOWELS, signs: SIGNS, nukta: NUKTA_LETTERS, swara: SWARA_PA });
const NO_ITEMS: Item[] = [];

// The tutor on one screen: what it says is made from the scripts, which are read in once it is switched on. Until they are
// there it has nothing to say; `lost`: they could not be loaded, and this asks for them again.
type Voice = Engine & { lost?: (() => void) | null };
function useTutor(key: string, build: (lang: Lang, V: Scripts) => Item[], quiet?: { note?: boolean; listen?: boolean }): { voice: Voice; V: Scripts | undefined } {
  const feature = useContent().on('voice');
  const [prefs] = usePrefs();
  const { V, failed, again } = useScripts(feature && prefs.on);
  const voice = useVoice(V ? key : `${key}:waiting`, (lang) => (V ? build(lang, V) : NO_ITEMS), quiet);
  return { voice: { ...voice, lost: failed ? again : null }, V };
}

// ---------- the bar ----------
// onSettings: the bar is on the Hear your lessons page itself (to try the voice), so Settings (which opens that page) and the
// speed, Auto-read and Off that stand above it there are left out.
export function VoiceBar({ voice, clips = [], scale = 1, onSettings }: { voice: Voice; clips?: Clip[]; scale?: number; onSettings?: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  const { feature, active, prefs, setPrefs, q, status, playPause, again, waiting } = voice;
  const heard = clips.filter((c) => hasRecording(c.file));
  if (!feature) return null;
  const name = ct('Hear your lessons'), about = ct('A voice reads this aloud, in Hindi or English.');
  if (!active) {
    return (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10, alignItems: 'center' }}>
        <FloorLink />
        <Pill label={name} icon="volume-medium" onPress={() => setPrefs({ on: true })} accessibilityLabel={`${name}. ${about}`} />
        <Text style={[typo('small', about), { color: t.sub, flexGrow: 1, flexShrink: 1, flexBasis: 160 }]}>{about}</Text>
        {heard.map((c) => <HearClip key={c.file} clip={c} />)}
      </View>
    );
  }
  const lang = LANGS.find((l) => l.id === prefs.lang)!;
  const playing = q.status === 'playing';
  const heading = onSettings ? ct('Try the voice') : name;
  return (
    <Card tone="sand" style={{ marginTop: 12 }}>
      <FloorLink />
      <Text style={[typo('overline', heading), { color: t.ink }]}>{`${heading.toUpperCase()} · ${lang.native.toUpperCase()}`}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        <Pill label={ct(playing ? 'Pause' : 'Play')} icon={playing ? 'pause' : 'play'} active={playing} onPress={playPause} disabled={!voice.allowed || !q.items.length}
          accessibilityLabel={ct(playing ? 'Pause the voice' : 'Play: read this aloud')} />
        <Pill label={ct('Repeat')} icon="refresh" onPress={again} disabled={!voice.allowed || !q.items.length} accessibilityLabel={ct('Read it again from the start')} />
        {onSettings ? null : <>
        <Pill label={ct('Slow')} icon="speedometer-outline" active={prefs.speed === 'slow'} onPress={() => setPrefs({ speed: prefs.speed === 'slow' ? 'normal' : 'slow' })}
          accessibilityLabel={ct(prefs.speed === 'slow' ? 'Speed: slow. Tap for normal speed' : 'Speed: normal. Tap for slow speed')} />
        <Pill label={ct('Auto-read')} icon="reader-outline" active={prefs.auto} onPress={() => setPrefs({ auto: !prefs.auto })}
          accessibilityLabel={ct(prefs.auto ? 'Auto-read is on: each step is read by itself, then the voice waits for you' : 'Auto-read is off')} />
        </>}
        {onSettings ? null : <Pill label={ct('Settings')} icon="settings-outline" onPress={() => router.push('/voice')} accessibilityLabel={ct('Hear your lessons, settings: language and more')} />}
        {onSettings ? null : <Pill label={ct('Off')} icon="volume-mute" onPress={() => setPrefs({ on: false })} accessibilityLabel={ct('Turn off the voice that reads the lessons')} />}
      </View>
      {status === 'missing' ? <NoVoiceNote lang={prefs.lang} onEnglish={() => setPrefs({ lang: 'en-IN' })} /> : null}
      {voice.lost ? <StateNote kind="offline" body={ct('This part could not be loaded. Check your internet and try again.')} action={ct('Try again')} onAction={voice.lost} /> : null}
      {waiting ? <Text style={[typo('small', heading), { color: t.sub, marginTop: 8 }]}>{ct(waiting === 'mic' ? 'The voice waits while Listen to me is listening.' : 'The voice waits while the harmonium plays.')}</Text> : null}
      <Transcript items={q.items} at={q.at} lit={playing} scale={scale} />
      {heard.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>{heard.map((c) => <HearClip key={c.file} clip={c} />)}</View> : null}
    </Card>
  );
}

// The words being said, one sentence per line; the one being spoken is lit, those already said are lighter.
function Transcript({ items, at, lit, scale }: { items: Item[]; at: number; lit: boolean; scale: number }) {
  const t = useTheme();
  if (!items.length) return null;
  return (
    <View style={{ marginTop: 10, gap: 4 }}>
      {items.map((it, i) => {
        const now = i === at && lit;
        return (
          <Text key={i} accessibilityState={{ selected: now }}
            style={[typo('body', it.text, 17 * scale, 27 * scale), { color: now ? t.onAccent : i < at ? t.sub : t.ink, backgroundColor: now ? t.accent : 'transparent', borderRadius: radius.mark, paddingHorizontal: 6, paddingVertical: 2, fontWeight: it.kind === 'next' ? '700' : '400' }]}>
            {it.text}
          </Text>
        );
      })}
    </View>
  );
}

export function NoVoiceNote({ lang, onEnglish }: { lang: string; onEnglish?: () => void }) {
  const t = useTheme();
  const ct = useChrome();
  if (lang !== 'hi-IN') return <Text style={[typo('small', ct(NO_ENGLISH_VOICE)), { color: t.ink, marginTop: 8 }]}>{ct(NO_ENGLISH_VOICE)}</Text>;
  const N = NO_HINDI_VOICE;
  return (
    <View style={{ marginTop: 10, padding: 10, borderRadius: radius.chip, backgroundColor: t.card, gap: 4 }}>
      <Text style={[typo('bodyStrong', N.hi), { color: t.ink }]}>{N.hi}</Text>
      <Text style={[typo('body', ct(N.en)), { color: t.ink }]}>{ct(N.en)}</Text>
      <Text style={[typo('small', Platform.OS === 'ios' ? N.ios : N.android), { color: t.sub }]}>{Platform.OS === 'ios' ? N.ios : N.android}</Text>
      <Text style={[typo('small', ct(N.other)), { color: t.sub }]}>{ct(N.other)}</Text>
      {onEnglish ? <View style={{ marginTop: 6 }}><Button title={ct('Use Indian English')} tone="ghost" icon="language" onPress={onEnglish} /></View> : null}
    </View>
  );
}

// ---------- Hear it: a person's own recording, only when the file exists ----------
export function HearClip({ clip }: { clip: Clip }) {
  const ct = useChrome();
  const player = useRef<AudioPlayer | null>(null);
  // The app's Volume and Mute (src/listen/volume.ts) apply to these recordings too.
  const { appVolume, muted, volumeSupport } = useListen();
  const id = `clip:${clip.file}`;
  useEffect(() => () => { drop(id); if (player.current) freePlayer(player.current); player.current = null; }, [id]);
  if (!hasRecording(clip.file)) return null;
  const play = () => {
    try {
      take(id, () => { if (player.current) freePlayer(player.current); player.current = null; }); // the tutor's voice and kirtan pause while the recording plays
      if (player.current) freePlayer(player.current);
      player.current = createAudioPlayer(RECORDINGS[clip.file]);
      player.current.volume = effectiveGain({ level: volumeSupport === 'full' ? appVolume : 1, muted });
      player.current.muted = muted;
      player.current.play();
    } catch { /* a missing native module on an old build: nothing plays */ }
  };
  return <Pill label={ct('Hear it: {word}', { word: clip.gurmukhi })} icon="ear-outline" onPress={play} accessibilityLabel={ct('Hear it, recorded by a Punjabi speaker: {name}', { name: clip.say })} />;
}

// ---------- one piece per screen ----------
// Learn Gurmukhi / Punjabi: one page of a course step.
export function LearnPageVoice({ step, index, page, last, scale }: { step: StepSpec; index: number; page: Page; last: boolean; scale?: number }) {
  const { voice } = useTutor(`learn:${step.id}:${index}`, (lang, V) => punjabiPage(step, index, page, last, lang, V, LETTERS));
  const clips = useMemo(() => pageClips(step, index, page, CLIPS), [step, index, page]);
  return <VoiceBar voice={voice} clips={clips} scale={scale} />;
}
// Learn Gurmukhi / Punjabi: a game's intro, when it opens.
export function GameIntroVoice({ game }: { game: string }) {
  const g = GAMES.find((y) => y.id === game);
  const { voice } = useTutor(`game:${game}`, (lang, V) => (g ? gameIntro(g.id, g.title, g.about, lang, V) : NO_ITEMS));
  return <View style={{ marginBottom: 12 }}><VoiceBar voice={voice} /></View>;
}
// Learn Gurmukhi / Punjabi: the coach's hint after a miss. Only a short line, shown when the tutor is on.
export function CoachVoice({ note }: { note: CoachNote }) {
  const key = `${note.focus}:${note.why}:${note.showMe}:${!!note.big}`;
  const { voice } = useTutor(`coach:${key}`, (lang, V) => coachLines(note, lang, V));
  return voice.active ? <VoiceBar voice={voice} /> : null;
}

// Learn Harmonium, Start here: the step's voice. The step screen tells it the phase, where the learner is, the slips
// and whether the app is playing; it tells the step screen when a key goes down or up (the voice waits for notes).
export function useHarmoniumVoice(step: CourseStep, last: boolean, phase: 'learn' | 'try' | 'recap', at: number, targets: (number | string)[], slips: number, listening: boolean) {
  const [held, setHeld] = useState(0);
  const build = (lang: Lang, V: Scripts) => {
    if (phase === 'learn') return harmoniumLearn(step, lang, V);
    if (phase === 'recap') return harmoniumRecap(step, last, lang, V);
    const first = harmoniumPrompt(step, targets[0], 0, targets.length, MIDDLE_SA, lang, V, partLabel(targets[0]));
    return [...harmoniumTry(step, lang, V), ...(first ? [first] : [])];
  };
  const { voice, V } = useTutor(`harmonium:${step.id}:${phase}`, build, { note: held > 0, listen: listening });
  const lang = voice.prefs.lang;
  // As the learner goes: the next thing to do, and after a slip, kind words and the key again.
  const seen = useRef({ at, slips });
  useEffect(() => {
    const before = seen.current;
    seen.current = { at, slips };
    if (phase !== 'try' || !V) return;
    if (at !== before.at && at > 0) voice.prompt(harmoniumPrompt(step, targets[at], at, targets.length, MIDDLE_SA, lang, V, partLabel(targets[at])));
    else if (slips > before.slips && typeof targets[at] === 'number') voice.prompt(harmoniumSlip(targets[at] as number, MIDDLE_SA, lang, V));
  }, [at, slips]); // eslint-disable-line react-hooks/exhaustive-deps
  const down = () => { setHeld((n) => n + 1); voice.acted(); };
  const up = () => setHeld((n) => Math.max(0, n - 1));
  const clips = useMemo(() => sargamClips(step.pa, SWARA_PA, CLIPS), [step]);
  return { voice, down, up, clips };
}
const PART_LABEL: Record<string, string> = { bellows: 'bellows', keys: 'keys', stops: 'stops', drone: 'drone stops' };
const partLabel = (t: number | string | undefined) => (typeof t === 'string' ? PART_LABEL[t] : undefined);
