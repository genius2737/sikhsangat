// Sing along and record, over a kirtan recording that has line timings. The singer records their own voice while the
// track plays (headphones advised, so the microphone hears only them); then hears the take back over the track with
// separate volumes for the track and their voice, gets feedback on timing line by line, and can export the take.
//
// Honest limits, said on screen too:
//  - The words are not checked: that needs Gurmukhi speech recognition, which does not run on the phone. So there is
//    no overall score (it is led by the words, src/library/singing.ts WEIGHTS); the timing part is shown on its own.
//  - Only the singer's own voice is exported, never the kirtan recording (it is the artist's, under its own licence).
//  - The take is kept only until the next take or leaving the screen. Nothing is uploaded.
import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { explainFirst } from '@/onboarding/explain';
import {
  RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioPlayer, useAudioRecorder,
} from 'expo-audio';
import { MIN_TOUCH, typo, useTheme, radius } from '@/ui';
import { useChrome, useSaid } from '@/chrome/useChrome';
import { trTakeFeedback } from '@/listen/words';
import { useListen } from '@/listen/PlayerProvider';
import { effectiveGain } from '@/listen/volume';
import { clock, type KirtanTimings } from './kirtansync';
import {
  MAX_TAKE_S, SAMPLE_MS, feedbackOf, overallScore, stepVolume, timingOf, type LevelSample, type TimingResult,
} from './singing';
import { startAlong, stopAlong, type AlongEvent } from './alongLog';
import { useContent } from '@/content';
import { recognise, wordFeedback, wordScore, practiceOverall, type WordResult } from './practiceScore';
import { canMixHarmonium, exportTake as writeExport, type ExportChoice } from './exportTake';
import { takeShouldStop } from '@/sing/studio';

const PLAYBACK = { playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix', interruptionModeAndroid: 'doNotMix', allowsRecording: false, shouldRouteThroughEarpiece: false } as const;
const OPTIONS = { ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true };
// starting: asking for the microphone, preparing and waiting for the track; the Record button is off, so a second tap
// cannot start a second take that the first one's clean-up would stop (review finding 6, 2026-11-29).
type Phase = 'idle' | 'starting' | 'recording' | 'saving' | 'take' | 'hearing';
const EXPORT_FILE = 'Sangat Saathi practice'; // the start of the exported file's name (takeFileName in singing.ts)
const pct = (v: number) => `${Math.round(v * 100)}%`;
// Voice-in-step steps when hearing a take back (seconds): phones add about 0.05 to 0.3 s between what is heard and what
// is recorded; Bluetooth headphones can add more.
const LAG_STEP = 0.05;
const MAX_LAG = 0.6;

// onHearing: a take is being played back over the track (the sing-along controls that move or pause the track, or change
// its speed, wait for it to end).
export default function KirtanSing({ tm, current, now, onRecording, onHearing }: { tm: KirtanTimings; current: number; now: number; onRecording?: (on: boolean) => void; onHearing?: (on: boolean) => void }) {
  const t = useTheme();
  const ct = useChrome();
  const say = useSaid();
  const listen = useListen();
  const recorder = useAudioRecorder(OPTIONS);
  const takePlayer = useAudioPlayer(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [problem, setProblem] = useState<string | null>(null);
  const [take, setTake] = useState<{ uri: string; from: number; to: number; result: TimingResult; at: Date; along: AlongEvent[] } | null>(null);
  const [choice, setChoice] = useState<ExportChoice>('voice');
  // Practice score (feat_practice_score, off): word accuracy of the take, when a recogniser is plugged in.
  const scoreOn = useContent().on('practice_score');
  const [words, setWords] = useState<WordResult | null>(null);
  const [trackVol, setTrackVol] = useState(0.5);
  const [voiceVol, setVoiceVol] = useState(1);
  const [exported, setExported] = useState<string | null>(null);
  // The voice in a take is late by the device's output and input delay (the singer sings to what they hear, and the
  // microphone adds its own delay). No portable API gives that delay, so the singer sets it by ear: the take starts this
  // many seconds in when heard back (C-4). Kept per screen visit; 0 to start.
  const [lag, setLag] = useState(0);
  const lagRef = useRef(lag);
  lagRef.current = lag;
  const nowRef = useRef(now);
  nowRef.current = now;
  const listenRef = useRef(listen);
  listenRef.current = listen;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const samples = useRef<LevelSample[]>([]);
  const from = useRef(0);
  const startedAt = useRef(0); // wall clock, for MAX_TAKE_S whatever the track does
  const recordedOver = useRef<string | null>(null); // the Listen item the take is sung over
  // Bumped by every new take, track change and unmount: a stop() still awaiting the recorder drops its result.
  const takeToken = useRef(0);
  const live = useRef(true);

  // Wait (up to 4 s) until the player itself reports playing at `at` (its reported position, not the running estimate,
  // which still holds the old position until the seek lands), so the recorder or the take starts in step with it
  // (review finding 4, 2026-11-29).
  const whenTrackPlays = (at: number, tok: number) => new Promise<boolean>((resolve) => {
    const until = Date.now() + 4000;
    const tick = () => {
      if (takeToken.current !== tok || !live.current) return resolve(false);
      const pos = listenRef.current.currentTime;
      if (listenRef.current.phase === 'playing' && pos >= at - 0.25 && pos <= at + 1.0) return resolve(true);
      if (Date.now() > until) return resolve(true); // start anyway; the samples carry the track's own clock
      setTimeout(tick, 50);
    };
    tick();
  });

  // Ends the recorder and puts the playback audio mode back. Never throws.
  const endRecorder = async () => {
    try { await recorder.stop(); } catch {}
    await setAudioModeAsync(PLAYBACK).catch(() => {});
    return recorder.uri;
  };

  // Leaving the screen (or the lines being hidden) mid-take: stop the microphone, restore the audio mode and the
  // track's volume. The take is dropped.
  useEffect(() => () => {
    live.current = false;
    takeToken.current++;
    if (phaseRef.current === 'starting' || phaseRef.current === 'recording' || phaseRef.current === 'saving') endRecorder();
    try { takePlayer.pause(); } catch {}
    listenRef.current.setVolume(1);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Level sampling while recording, against the kirtan recording's own clock. A take stops by itself after
  // MAX_TAKE_S of wall-clock time, or when the track is paused (lock screen, mini player) or fails.
  useEffect(() => {
    if (phase !== 'recording') return;
    const id = setInterval(() => {
      try {
        const s = recorder.getStatus();
        if (s.isRecording && typeof s.metering === 'number') samples.current.push({ t: nowRef.current, db: s.metering });
      } catch {}
      const lp = listenRef.current.phase;
      if (Date.now() - startedAt.current > MAX_TAKE_S * 1000 || lp === 'paused' || lp === 'error' || lp === 'idle') stop();
    }, SAMPLE_MS);
    return () => clearInterval(id);
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // A new track drops a take in progress and the old take (it was sung over another recording). The new track is
  // not paused: the listener (or playing on) chose it.
  useEffect(() => {
    takeToken.current++;
    if (phaseRef.current === 'starting' || phaseRef.current === 'recording' || phaseRef.current === 'saving') endRecorder();
    try { takePlayer.pause(); } catch {}
    setTake(null); setPhase('idle'); setExported(null);
  }, [tm.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Tells the practice controls a take is starting or running (they are off then), and that it is over.
  useEffect(() => { onRecording?.(phase === 'starting' || phase === 'recording' || phase === 'saving'); }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => onRecording?.(false), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { onHearing?.(phase === 'hearing'); }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => onHearing?.(false), []); // eslint-disable-line react-hooks/exhaustive-deps
  // The track is quieter only while recording or hearing a take back; otherwise it is at full volume.
  useEffect(() => {
    listen.setVolume(phase === 'recording' || phase === 'hearing' ? trackVol : 1);
  }, [phase, trackVol]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = async () => {
    if (phaseRef.current === 'starting' || phaseRef.current === 'recording' || phaseRef.current === 'saving') return;
    setProblem(null); setExported(null);
    const before: Phase = phaseRef.current;
    phaseRef.current = 'starting'; setPhase('starting');
    const tok = ++takeToken.current;
    // Every way out before recording puts the phase and the track's volume back (review finding 5, 2026-11-29).
    const back = (p: Phase = before === 'hearing' ? 'take' : before) => {
      if (takeToken.current === tok && live.current) { phaseRef.current = p; setPhase(p); }
      listenRef.current.setVolume(1);
    };
    try {
      const ok = (await explainFirst('microphone')) && (await requestRecordingPermissionsAsync()).granted;
      if (takeToken.current !== tok) return back();
      if (!ok) { setProblem(ct('The microphone is not allowed. Allow it for this app (on a phone: Settings), then try again.')); return back(); }
      takePlayer.pause();
      await setAudioModeAsync({ ...PLAYBACK, allowsRecording: true });
      await recorder.prepareToRecordAsync();
      if (takeToken.current !== tok) { endRecorder(); return back(); }
      // Start at the line being sung (or where the track is now), so the take lines up with the timings.
      const at = current >= 0 ? Math.max(0, tm.sequence[current].start - 0.4) : nowRef.current;
      samples.current = [];
      recordedOver.current = listen.item?.key ?? null;
      listen.setVolume(trackVol);
      listen.setSpeed(1); // a take is always at normal speed (feat_sing_slow)
      listen.playFrom(at);
      if (!(await whenTrackPlays(at, tok))) { endRecorder(); return back(); }
      from.current = Math.max(0, Math.min(at, listenRef.current.currentTime || nowRef.current));
      startedAt.current = Date.now();
      recorder.record();
      startAlong();
      phaseRef.current = 'recording';
      setPhase('recording');
    } catch {
      setProblem(ct('Recording could not start on this device. The karaoke still works without it.'));
      setAudioModeAsync(PLAYBACK).catch(() => {});
      back('idle');
    }
  };

  async function stop() {
    if (phaseRef.current !== 'recording') return;
    phaseRef.current = 'saving';
    setPhase('saving');
    const tok = takeToken.current;
    // The take's end: the furthest point of the track heard while recording (a seek back does not shorten it).
    const ts = samples.current.map((s) => s.t);
    const to = Math.max(from.current, nowRef.current, ...ts);
    const along = stopAlong();
    const uri = await endRecorder();
    if (!live.current || takeToken.current !== tok) return;
    if (listenRef.current.item?.key === recordedOver.current) listenRef.current.pause();
    if (!uri) { setProblem(ct('Nothing was recorded. Try again.')); setPhase('idle'); return; }
    setTake({ uri, from: from.current, to, result: timingOf(tm, samples.current, from.current, to, { harmonium: along.some((e) => e.d === 1) }), at: new Date(), along });
    setChoice('voice');
    setWords(null);
    setPhase('take');
    if (scoreOn) {
      const rec = await recognise({ uri, from: from.current, to, lang: 'pa' });
      if (rec && live.current && takeToken.current === tok) setWords(wordScore(tm, rec, from.current, to));
    }
  }

  const hear = async () => {
    if (!take) return;
    const tok = takeToken.current;
    try {
      takePlayer.replace({ uri: take.uri });
      takePlayer.volume = voiceGain;
      takePlayer.muted = listen.muted;
      setPhase('hearing');
      listen.setSpeed(1); // the take was recorded at normal speed, so it is heard back at normal speed
      listen.playFrom(take.from);
      // The voice starts once the track is playing at the take's start, so the two stay in step.
      if (!(await whenTrackPlays(take.from, tok)) || phaseRef.current !== 'hearing') return;
      if (lagRef.current) await Promise.resolve(takePlayer.seekTo(lagRef.current)).catch(() => {});
      takePlayer.play();
      setVoiceOn(true);
    } catch { setProblem(ct('The take could not be played.')); setPhase('take'); }
  };
  // The track stopped while the take is heard (lock screen, headphones, a call, the mini player) or failed: the voice
  // stops with it, so it never plays on alone (src/sing/studio.ts takeShouldStop).
  const [voiceOn, setVoiceOn] = useState(false);
  useEffect(() => {
    if (phase !== 'hearing') { if (voiceOn) setVoiceOn(false); return; }
    if (!takeShouldStop({ voiceStarted: voiceOn, phase: listen.phase, sameTrack: listen.item?.key === recordedOver.current })) return;
    setVoiceOn(false);
    try { takePlayer.pause(); } catch {}
    phaseRef.current = 'take';
    setPhase('take');
  }, [phase, voiceOn, listen.phase, listen.item?.key]); // eslint-disable-line react-hooks/exhaustive-deps
  // Voice earlier / later while hearing: the take is moved to where it should be against the track now.
  const nudge = (d: number) => {
    const v = Math.max(0, Math.min(MAX_LAG, Math.round((lag + d) * 100) / 100));
    setLag(v);
    // From the take player's own position (the track's clock only updates every 500 ms: C-4 review).
    if (phaseRef.current === 'hearing' && take) { try { takePlayer.seekTo(Math.max(0, takePlayer.currentTime + (v - lag))).catch(() => {}); } catch {} }
  };
  const stopHearing = () => { phaseRef.current = 'take'; takePlayer.pause(); listen.pause(); setPhase('take'); };
  // The take ends: stop the track too.
  useEffect(() => {
    if (phase !== 'hearing') return;
    const sub = takePlayer.addListener('playbackStatusUpdate', (s) => { if (s.didJustFinish) { listenRef.current.pause(); setPhase('take'); } });
    return () => sub.remove();
  }, [phase, takePlayer]);
  // The singer's voice follows the app's Volume and Mute too (src/listen/volume.ts), so turning the whole app down keeps
  // the balance set with Track and My voice. On iPhone / iPad web only Mute applies (the browser ignores levels).
  // The even-volume gain of the track is applied to the voice too, so Track and My voice keep the balance the sliders
  // show (review finding 8 of d8f3331).
  const voiceGain = effectiveGain({ level: listen.volumeSupport === 'full' ? listen.appVolume : 1, muted: listen.muted, mix: voiceVol, track: listen.trackGain });
  useEffect(() => { try { takePlayer.volume = voiceGain; takePlayer.muted = listen.muted; } catch {} }, [voiceGain, listen.muted, takePlayer]);

  const exportTake = async () => {
    if (!take) return;
    try {
      const r = await writeExport({ uri: take.uri, title: listen.item?.title || tm.text, at: take.at, choice, events: take.along, shareTitle: ct('Share your practice from Sangat Saathi'), voiceLag: lag });
      setExported(r.tagged ? r.name : ct("{name} (without the Sangat Saathi tags: this phone's file type is not one the app can tag)", { name: r.name }));
    } catch { setProblem(ct('The recording could not be exported on this device.')); }
  };

  const btn = (label: string, a11y: string, onPress: () => void, opts: { disabled?: boolean; strong?: boolean } = {}) => (
    <Pressable key={label} onPress={onPress} disabled={opts.disabled} accessibilityRole="button" accessibilityLabel={a11y} accessibilityState={{ disabled: !!opts.disabled }}
      style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, borderWidth: 1, borderColor: opts.strong ? t.accent : t.onNavySub, backgroundColor: opts.strong ? t.accent : 'transparent', alignItems: 'center', justifyContent: 'center', opacity: opts.disabled ? 0.4 : 1 }, pressed && { opacity: 0.85 }]}>
      <Text style={[typo('label', label), { color: opts.strong ? t.onAccent : t.onNavy }]}>{label}</Text>
    </Pressable>
  );
  const small = (text: string, color: string, extra: object = {}, live = false) => (
    <Text style={[typo('small', text), { color }, extra]} accessibilityLiveRegion={live ? 'polite' : undefined}>{text}</Text>
  );
  const vol = (what: string, v: number, set: (v: number) => void) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      {small(`${what}: ${pct(v)}`, t.onNavy, { width: 96 }, true)}
      {btn(ct('Quieter'), ct('{what} quieter, now {level}', { what, level: pct(v) }), () => set(stepVolume(v, -1)), { disabled: v <= 0 })}
      {btn(ct('Louder'), ct('{what} louder, now {level}', { what, level: pct(v) }), () => set(stepVolume(v, 1)), { disabled: v >= 1 })}
    </View>
  );

  const r = take?.result;
  // What the singer sings over (brief 9): every Library kirtan recording here is the ragi's full recording with their
  // voice; one is listed as instrumental. No backing track without the voice exists, and the app separates no voices.
  const instrumental = /instrumental/i.test(`${listen.item?.title || ''} ${(listen.item as { album?: string } | null)?.album || ''}`);
  const overall = r ? (scoreOn ? practiceOverall(words, r, null) : overallScore({ words: null, timing: r.score, pitch: null })) : null;
  return (
    <View style={{ marginTop: 16 }}>
      <Text style={[typo('label', ct('Sing and record')), { color: t.onNavy, marginBottom: 4 }]}>{ct('Sing and record')}</Text>
      {small(ct('Use headphones, so the microphone hears only you. Your voice stays on this device until you export it.'), t.onNavySub, { marginBottom: 8 })}
      {small(ct(instrumental
        ? 'This recording is listed as instrumental: there is no voice in it to follow, only the lines lit on screen.'
        : "You sing over the ragi's own recording, their voice included: turn the Track down to hear yourself. There is no backing track without the voice, and the app does not separate voices."), t.onNavySub, { marginBottom: 8 })}
      <View style={{ gap: 8 }}>
        {vol(ct('Track'), trackVol, setTrackVol)}
        {take ? vol(ct('My voice'), voiceVol, setVoiceVol) : null}
        {/* iPhone / iPad browsers ignore page volume levels, so these two cannot change the mix there (review finding 6). */}
        {listen.volumeSupport !== 'full' ? small(ct('On iPhone and iPad browsers the Track and My voice levels cannot be changed: both play at full. Use headphones, or the app on the phone.'), t.onNavySub) : null}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {phase === 'recording'
          ? btn(ct('Stop recording'), ct('Stop recording your voice'), () => { stop(); }, { strong: true })
          : btn(ct(take ? 'Record again' : 'Record my voice'), ct(take ? 'Record a new take; the last one is replaced' : 'Record your voice while the track plays from the line being sung'), start, { disabled: phase === 'starting' || phase === 'saving' || phase === 'hearing', strong: !take })}
        {take && phase !== 'recording' ? (phase === 'hearing'
          ? btn(ct('Stop'), ct('Stop hearing the take'), stopHearing)
          : btn(ct('Hear my take'), ct('Hear your take over the track'), hear, { disabled: phase === 'saving' })) : null}
        {take && phase === 'take' ? btn(ct('Export recording'), ct(choice === 'voice' ? 'Export recording: your voice, as a file named {file}' : 'Export recording: your voice and the harmonium you played, as a file named {file}', { file: EXPORT_FILE }), exportTake) : null}
      </View>
      {phase === 'recording' ? small(ct('Recording from {time}. Sing along with the lit line.', { time: clock(from.current) }), t.accent, { marginTop: 8 }, true) : null}
      {problem ? small(problem, t.accent, { marginTop: 8 }, true) : null}
      {take && r ? (
        <View style={{ marginTop: 10, gap: 4 }} accessibilityLabel={ct('Feedback on your take')}>
          {small(ct('Take: {from} to {to}', { from: clock(take.from), to: clock(take.to) }), t.onNavy)}
          {small(r.leak ? ct('Timing: not scored: the microphone heard the track or the room') : r.score == null ? ct('Timing: not scored') : ct('Timing: {score} / 100 ({sung} of {total} lines sung along)', { score: r.score, sung: r.sungLines, total: r.totalLines }), t.onNavy)}
          {words ? (
            <>
              {small([words.score == null ? ct('Words: not scored') : ct('Words: {score} / 100', { score: words.score }), overall?.score != null ? ct('Overall: {score} / 100', { score: overall.score }) : ''].filter(Boolean).join('. '), t.onNavy)}
              {wordFeedback(words).map((f) => <React.Fragment key={f}>{small(say(f), t.onNavy)}</React.Fragment>)}
            </>
          ) : small(`${ct('Words: not checked on this device.')} ${overall?.why ? trTakeFeedback(ct, overall.why) : ''}`.trim(), t.onNavySub)}
          {feedbackOf(r).map((f) => <React.Fragment key={f}>{small(trTakeFeedback(ct, f), t.onNavy)}</React.Fragment>)}
          {take && phase !== 'recording' ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {small(ct('My voice in step: {x}', { x: lag ? ct('{n} s earlier', { n: lag.toFixed(2) }) : ct('as recorded') }), t.onNavy, {}, true)}
              {btn(ct('Voice earlier'), ct('Move my voice earlier against the track, now {n} seconds', { n: lag.toFixed(2) }), () => nudge(LAG_STEP), { disabled: lag >= MAX_LAG })}
              {btn(ct('Voice later'), ct('Move my voice later against the track, now {n} seconds', { n: lag.toFixed(2) }), () => nudge(-LAG_STEP), { disabled: lag <= 0 })}
            </View>
          ) : null}
          {take && phase === 'take' ? (
            <View style={{ gap: 6 }}>
              {small(ct('In the exported file:'), t.onNavy)}
              <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                {([['voice', ct('My voice')], ['voice+harmonium', ct('My voice and harmonium')]] as const).map(([k, label]) => {
                  const off = k === 'voice+harmonium' && (!canMixHarmonium() || !take.along.length);
                  return (
                    <Pressable key={k} onPress={() => { setChoice(k); setExported(null); }} disabled={off} accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ checked: choice === k, disabled: off }} aria-checked={choice === k}
                      style={{ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, borderWidth: 1, borderColor: choice === k ? t.accent : t.onNavySub, backgroundColor: choice === k ? t.accent : 'transparent', alignItems: 'center', justifyContent: 'center', opacity: off ? 0.4 : 1 }}>
                      <Text style={[typo('label', label), { color: choice === k ? t.onAccent : t.onNavy }]}>{label}</Text>
                    </Pressable>
                  );
                })}
              </View>
              {small(
                (!take.along.length ? ct('No harmonium was played during this take. ') : !canMixHarmonium() ? ct('On a phone the harmonium cannot be mixed in (no audio encoder in the app here). ') : '')
                + (take.result.leak ? ct("The microphone heard the track, so this take may hold the ragi's recording: record again with headphones before you share it. ") : '')
                + ct("The kirtan recording is never mixed in: it is the artist's. The file carries the name Sangat Saathi in its details{extra}.", { extra: ct(Platform.OS === 'web' ? ' (a {format} file: no cover picture in this format)' : ', with the app picture as cover', { format: 'WAV' }) }),
                t.onNavySub)}
            </View>
          ) : null}
          {exported ? small(ct('Exported: {name}', { name: exported }), t.onNavySub, {}, true) : null}
        </View>
      ) : null}
    </View>
  );
}
