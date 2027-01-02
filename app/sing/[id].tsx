// Sing (from More > Sing Kirtan): the StarMaker-style singing screen for one kirtan recording that has its line
// timings and its tune (the 3 sample kirtans first, owner 20 Dec 2026). The flow follows a karaoke app's, step by step:
//  1. The song page: title and ragi, Start singing, headphones advised, a microphone test ("I can hear you"), and the
//     choices: the ragi's voice as a guide (off: music only, the music-only copy made on the PC), skip long breaks (on),
//     record my voice (on), the music's level under the voice, speed (pitch kept). All the words are listed: a tap on a
//     line starts singing there.
//  2. Singing: the music starts a few seconds before the first line, 3, 2, 1 counts the singer in, the Gurbani line
//     fills word by word in time (bold and coloured as it is sung), the next line waits below, the pitch lane above
//     scrolls the ragi's notes with the singer's own note drawn on it, and each line ends with Perfect, Great, Good or
//     Keep going and the score so far. Long breaks between timed lines are skipped (counted in again with 3, 2, 1).
//     Pause, the ragi's voice on or off, start again and Finish stay on screen.
//  3. The result: the score and grade (S to D), line by line, practise the weakest line (that line alone), hear my
//     singing with the music (the take is played back with the same jumps and speed), the voice's and the music's
//     levels, the voice timing (earlier or later), save my recording (the voice alone: the kirtan's music is the
//     artist's, docs/KARAOKE-PRACTICE.md C-5), sing again. The session is kept in the practice log (feat_sing_log).
// Not copied from StarMaker on purpose: posting to a feed, duets, gifts and followers (a social app's), voice effects
// and key change (the app's player cannot process the sound on a phone). Nothing is uploaded. Text: BaniDB.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Stack, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import { useAudioPlayer } from 'expo-audio';
import { Button, Card, fonts, GURMUKHI_LINE, MIN_TOUCH, Screen, SectionTitle, type, typo, useTheme, radius } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { EmptyListen } from '@/art';
import { StateNote } from '@/page/parts';
import { useAwakeWhileFocused } from '@/safeKeepAwake';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { useListen } from '@/listen/PlayerProvider';
import { usePlaybackTime } from '@/library/SyncedText';
import { useKirtanLinesState, useSingWords, useTuneState } from '@/library/hooks';
import { phraseFill, phraseFits, phraseTune, sungTimings } from '@/sing/words';
import { backingUrl, hasBacking } from '@/library/api';
import { lineText } from '@/library/kirtansync';
import { centsOff, matchTune, onTune } from '@/library/singGuide';
import { midiOfHz, type Pitch } from '@/harmonium/coach';
import { askMic } from '@/harmonium/mic';
import { addPractice } from '@/library/practiceLogStore';
import { useKirtanLibrary } from '@/kirtanlibrary/hooks';
import { singId, toPlayerItem } from '@/kirtanlibrary/logic';
import { isClosingMark, joinClosingMarks, keepMark } from '@/reader/closing';
import SingMic, { primeMic } from '@/sing/SingMic';
import { saveTake } from '@/sing/saveTake';
import { HomeButton } from '@/page/WayOn';
import {
  AFTER_LINE_S, LEAD_S, OFFSET_STEP, barsOf, grade, nudge, takeTimeFor, countdown, foldInto, laneRange, lineAt, lineProgress, litWords, nextLine, rating, scoreLine, sessionScore,
  sessionStart, skipTo, splitWords, takeShouldStop, trackTimeFor, wordWeights, type Heard, type Jump, type LineScore,
} from '@/sing/studio';

const NBSP = '\u00a0';
// The space before word i of a line on the singing card: a no-break space before the last word when it carries the
// closing mark (॥), so the mark and its word never wrap onto a line of their own (src/reader/closing.ts).
const wordGap = (ws: string[], i: number) => (!i ? '' : i === ws.length - 1 && ws[i].split(' ').some(isClosingMark) ? NBSP : ' ');
const HOLD_S = 1.5; // a breath shorter than this between two phrases keeps the one just sung on screen
const LANE_H = 120, BEHIND_S = 1.5, AHEAD_S = 3.5, TRAIL_S = 1.5;
const SPEEDS = [0.75, 0.9, 1] as const;
type Stage = 'ready' | 'singing' | 'done';
type Source = { at: number; url: string }; // from this second of the take, the music was this address
type Take = { uri: string; seconds: number; from: number; jumps: Jump[]; sources: Source[]; rate: number };
const LEVELS = [{ v: 0.4, label: 'Soft' }, { v: 0.7, label: 'Middle' }, { v: 1, label: 'Full' }] as const;

// A line of words in the app language: the face and the line height follow the script (Gurmukhi at 1.9 or more).
function Tx({ v, text, style, polite }: { v: 'small' | 'label' | 'body' | 'heading' | 'title'; text: string; style?: object; polite?: boolean }) {
  return <Text accessibilityLiveRegion={polite ? 'polite' : undefined} style={[typo(v, text), style]}>{text}</Text>;
}

const others = () => router.replace('/kirtan-karaoke');

export default function Sing() {
  useAwakeWhileFocused('sing');
  const { id } = useLocalSearchParams<{ id: string }>();
  const trackId = /^([0-9a-f]{12}|[0-9a-f]{16})$/.test(String(id || '')) ? String(id) : ''; // a Library track, or one of our own recordings
  const t = useTheme();
  const ct = useChrome(), lang = useAppLang();
  const { on } = useContent();
  const listen = useListen();
  const { item, phase, currentTime, speed, duration, volume: musicLevel } = listen;
  const { tm: lineTm, state: linesState, retry: retryLines } = useKirtanLinesState(trackId || null);
  const { tune, state: tuneState } = useTuneState(trackId || null, on('sing_guide'));
  // When each word is sung (measured from the ragi's voice): each word goes bold at its own moment. Lines without them
  // fill along the tune instead.
  const { words: sungWords, state: wordsState } = useSingWords(trackId || null, on('sing_guide'));
  // With the phrases, the screen's timeline is what is really sung (each phrase, repeats included); without them, the
  // line timings.
  const sp = sungWords;
  const tm = useMemo(() => (lineTm && sp ? sungTimings(lineTm, sp) : lineTm), [lineTm, sp]);
  const matched = useMemo(() => (!lineTm ? [] : sp ? (tune ? phraseTune(sp, tune.segments) : sp.phrases.map(() => null)) : matchTune(lineTm, tune)), [lineTm, sp, tune]);
  // The recording's entry, for its title, ragi and address: from the same list as Sing Kirtan.
  // While the tune guide is on, Sing Kirtan lists only the recordings with a tune: the same small list here, unless this one
  // has no tune (our own recordings have none yet). A page without this recording is followed by the next one, so a link
  // to any karaoke recording opens.
  const tuned = on('sing_guide') && tuneState !== 'none';
  const lib = useKirtanLibrary({ raga: '', ragi: '', source: '', q: '', karaoke: true, tune: tuned });
  const entry = lib.items.find((e) => singId(e) === trackId) ?? null;
  // Each next page is asked for once; a page that fails or brings nothing new ends the looking ("could not be loaded").
  const pagedAt = useRef(-1);
  const [gaveUp, setGaveUp] = useState(false);
  useEffect(() => { pagedAt.current = -1; setGaveUp(false); }, [tuned]); // another list: the looking begins again
  useEffect(() => {
    if (entry || gaveUp || lib.state !== 'ready' || !lib.hasMore || lib.loadingMore) return;
    if (pagedAt.current === lib.items.length) { setGaveUp(true); return; }
    pagedAt.current = lib.items.length;
    lib.loadMore();
  }, [entry, gaveUp, lib.state, lib.hasMore, lib.loadingMore, lib.items.length]); // eslint-disable-line react-hooks/exhaustive-deps
  // Music only: asked once; no answer (offline, or the server could not say) is taken as not ready, so the ragi is heard.
  const [backing, setBacking] = useState<boolean | null>(null);
  useEffect(() => { let live = true; setBacking(null); if (trackId && on('sing_backing')) hasBacking(trackId).then((v) => { if (live) setBacking(v === true); }, () => { if (live) setBacking(false); }); else setBacking(false); return () => { live = false; }; }, [trackId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Choices on the song page.
  const [guide, setGuide] = useState(false); // the ragi's voice: off = music only
  const [skipBreaks, setSkipBreaks] = useState(true);
  const [record, setRecord] = useState(true);
  const [stage, setStage] = useState<Stage>('ready');
  const [mic, setMic] = useState<'off' | 'on' | 'denied' | 'unavailable'>('off');
  const [micLive, setMicLive] = useState(false); // the microphone runs once the music is at the session's start
  const [singer, setSinger] = useState<number | null>(null);
  const [scores, setScores] = useState<LineScore[]>([]);
  const [flash, setFlash] = useState<{ rating: string; pct: number; until: number } | null>(null);
  const [take, setTake] = useState<Take | null>(null);
  const [hearing, setHearing] = useState(false);
  const [laneW, setLaneW] = useState(0);
  const [rate, setRate] = useState(1); // the chosen speed, applied once the music is this recording
  const [level, setLevel] = useState(1); // the music's level under the voice (the karaoke mix)
  const [voiceLevel, setVoiceLevel] = useState(1); // hearing back: the voice's level
  const [offset, setOffset] = useState(0); // hearing back: the voice moved later (+) or earlier (-)
  const [testing, setTesting] = useState(false); // the song page's microphone test
  const [heardAt, setHeardAt] = useState(0); // the microphone test: when a note was last heard
  const [saved, setSaved] = useState<'' | 'done' | 'unavailable'>('');
  const heard = useRef<Heard[]>([]);
  const from = useRef(0); // where this session started in the track
  const jumps = useRef<Jump[]>([]);
  const sources = useRef<Source[]>([]);
  const recording = useRef(false); // the microphone has started: from here the take runs
  const pendingStart = useRef<number | null>(null);
  const lastLine = useRef(-1);
  const skipping = useRef<number | null>(null);
  const endedAt = useRef<number | null>(null);
  const until = useRef<number | null>(null); // Practise a line: the session ends after it
  const session = useRef(0); // bumped by every start, so a take or a wait from an earlier session is dropped
  const asked = useRef(0); // when the music was last asked to go to the session's start

  const key = trackId.length === 16 ? `kirtan:local:${trackId}` : trackId ? `library:${trackId}` : '';
  const mine = !!item && item.key === key;
  const playing = mine && phase === 'playing';
  const now = usePlaybackTime(mine ? currentTime : 0, playing, speed);
  const nowRef = useRef(now); nowRef.current = now;
  const live = useRef({ phase, mine, url: item?.url ?? '' }); live.current = { phase, mine, url: item?.url ?? '' };
  const music = trackId ? backingUrl(trackId) : '';
  const musicOnly = mine && !!music && item!.url === music;
  const original = entry ? toPlayerItem(entry).url : '';

  // Leaving the screen ends the session (the microphone is closed with it) and stops the music and the take.
  const stageRef = useRef<Stage>('ready'); stageRef.current = stage;
  const leave = useRef<() => void>(() => {});
  leave.current = () => { if (stageRef.current === 'singing') finish(); stopHearing(); setTesting(false); if (live.current.mine) listen.setSpeed(1); listen.setVolume(1); };
  useFocusEffect(useCallback(() => () => leave.current(), []));

  // ---------- starting ----------
  const begin = async (at: number, stopAfter: number | null = null) => {
    if (!tm || !entry) return;
    primeMic(); // inside the tap, before any wait (see SingMic.web.tsx)
    const tok = ++session.current;
    until.current = stopAfter;
    sources.current = []; recording.current = false;
    heard.current = []; jumps.current = []; lastLine.current = -1; endedAt.current = null; skipping.current = null;
    setScores([]); setFlash(null); setTake(null); setSinger(null); setMicLive(false); setTesting(false); setSaved(''); setOffset(0);
    let m: typeof mic = 'off';
    if (record || tune) { const a = await askMic(); m = a === 'granted' ? 'on' : a; }
    if (tok !== session.current) return;
    setMic(m);
    from.current = at;
    pendingStart.current = at;
    const it = toPlayerItem(entry, lang);
    const url = !guide && backing && music ? music : it.url;
    asked.current = Date.now();
    if (live.current.mine && live.current.url === url && live.current.phase !== 'error' && !listen.silent.step) listen.playFrom(at); else listen.playAs(it, url);
    setStage('singing');
  };
  // Once the music plays, jump to the session's start, then open the microphone there so the take lines up.
  useEffect(() => {
    if (stage !== 'singing' || pendingStart.current == null || !playing) return;
    const at = pendingStart.current;
    if (Math.abs(now - at) > 1.2) { if (Date.now() - asked.current > 1500) { asked.current = Date.now(); listen.playFrom(at); } return; }
    pendingStart.current = null;
    if (mic === 'on') setMicLive(true);
  }, [stage, playing, now, mic]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (mine && stage === 'singing' && Math.abs(speed - rate) > 0.001) listen.setSpeed(rate); }, [mine, stage, speed, rate]); // eslint-disable-line react-hooks/exhaustive-deps
  // The music's level under the voice, while singing and hearing back; full again on leaving.
  useEffect(() => { const want = stage === 'ready' ? 1 : level; if (Math.abs(musicLevel - want) > 0.001) listen.setVolume(want); }, [stage, level, musicLevel]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- while singing ----------
  const onPitch = (p: Pitch | null) => {
    const midi = p ? midiOfHz(p.hz) : null;
    setSinger(midi);
    if (heard.current.length < 20000) heard.current.push({ t: nowRef.current, midi });
  };
  const takeTime = (trackT: number) => takeTimeFor(jumps.current, from.current, trackT, rate);
  // The take's first moment: the music's time when the microphone really started (after any permission question),
  // so hearing back lines the voice up with the music from there.
  const onMicStart = (tok: number) => {
    if (tok !== session.current) return;
    from.current = nowRef.current; jumps.current = []; recording.current = true;
    sources.current = [{ at: 0, url: live.current.url }];
  };
  // The ragi's voice turned on or off while singing: kept with its moment, so hearing back changes it at the same place.
  useEffect(() => {
    if (stage !== 'singing' || !recording.current || !mine || !item) return;
    const last = sources.current[sources.current.length - 1];
    if (last && last.url !== item.url) sources.current = [...sources.current, { at: Math.max(0, takeTime(nowRef.current)), url: item.url }];
  }, [item?.url, stage]); // eslint-disable-line react-hooks/exhaustive-deps
  const jumpTo = (to: number) => { if (recording.current) jumps.current = [...jumps.current, { at: Math.max(0, takeTime(nowRef.current)), to }]; listen.seekTo(to); };

  useEffect(() => {
    if (stage !== 'singing' || !tm || pendingStart.current != null) return;
    // The music was changed to another recording (from the player bar): the session ends there.
    if (!mine) { finish(); return; }
    // A line that has just ended: its score and its word.
    const k = lineAt(tm, now);
    if (lastLine.current >= 0 && k !== lastLine.current) {
      const s = scoreLine(tm, matched[lastLine.current] ?? null, lastLine.current, heard.current);
      setScores((xs) => [...xs.filter((x) => x.occurrence !== s.occurrence), s]);
      const r = rating(s.share);
      if (r) setFlash({ rating: r, pct: Math.round((s.share ?? 0) * 100), until: Date.now() + 2200 });
    }
    if (k >= 0) lastLine.current = k;
    else if (lastLine.current >= 0 && k < 0) lastLine.current = -1;
    // A long break: skipped, counted in again.
    if (skipBreaks && playing) {
      const to = skipTo(tm, now);
      if (to != null && skipping.current !== to) { skipping.current = to; jumpTo(to); }
    }
    // After the last line: the result.
    const last = tm.sequence[tm.sequence.length - 1];
    // Practising one line ends just after it (so the next line is not scored); a whole session ends after the last line.
    const done = until.current != null ? now >= until.current + AFTER_LINE_S : !!last && now > last.end + 2.5;
    if (endedAt.current == null && (done || (duration > 0 && now >= duration - 0.6))) { endedAt.current = Date.now(); finish(); }
  }, [now, stage, mine]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!flash) return; const h = setTimeout(() => setFlash(null), Math.max(0, flash.until - Date.now())); return () => clearTimeout(h); }, [flash]);

  const finish = () => {
    // The line being sung when Finish is pressed is scored too.
    if (tm && lastLine.current >= 0) {
      const s = scoreLine(tm, matched[lastLine.current] ?? null, lastLine.current, heard.current);
      if (s.heard > 0) setScores((xs) => [...xs.filter((x) => x.occurrence !== s.occurrence), s]);
      lastLine.current = -1;
    }
    setStage('done');
    setMicLive(false); // the take is delivered by SingMic as it closes
    if (live.current.mine) listen.pause();
  };
  // The take, once the microphone has closed; and the session in the practice log.
  const onTake = (tok: number, uri: string | null, seconds: number) => {
    if (tok !== session.current) return; // a take from a session started again
    if (uri && seconds > 2 && recording.current) setTake({ uri, seconds, from: from.current, jumps: jumps.current, sources: sources.current.length ? sources.current : [{ at: 0, url: live.current.url }], rate });
  };
  useEffect(() => {
    if (stage !== 'done' || !tm || !on('sing_log')) return;
    const got = scores.filter((s) => s.heard > 0);
    if (got.length) addPractice({ at: Date.now(), trackId, title: entry?.title ?? '', kind: 'tune', lines: got.length, score: sessionScore(scores) });
  }, [stage]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- hearing the take back ----------
  const takePlayer = useAudioPlayer(null, { updateInterval: 200 });
  const hearTok = useRef(0);
  const offRef = useRef(0); offRef.current = offset;
  const resync = useRef(false); // the voice timing was changed: the music is moved to it at once
  const seekedAt = useRef(0); // the music is left to settle after a seek before it is checked again
  const voiceOn = useRef(false); // the take's voice has been started (the waits for the music are over)
  const hear = async () => {
    if (!take || !entry) return;
    const tok = ++hearTok.current;
    voiceOn.current = false;
    setHearing(true);
    try { takePlayer.replace({ uri: take.uri }); } catch { setHearing(false); return; }
    const wait = async (ok: () => boolean, ms: number) => {
      const stopAt = Date.now() + ms;
      while (Date.now() < stopAt && hearTok.current === tok) { if (ok()) return true; await new Promise((r) => setTimeout(r, 60)); }
      return false;
    };
    // The music the take was sung over (music only, or with the ragi), from where the session started.
    const firstUrl = take.sources[0].url;
    if (!(live.current.mine && live.current.url === firstUrl && live.current.phase !== 'error')) {
      listen.playAs(toPlayerItem(entry, lang), firstUrl);
      if (!(await wait(() => live.current.mine && live.current.phase === 'playing', 15000))) { if (hearTok.current === tok) stopHearing(); return; }
    }
    listen.setSpeed(take.rate);
    const start = trackTimeFor(take.jumps, take.from, 0, offRef.current, take.rate);
    listen.playFrom(Math.max(0, start));
    if (!(await wait(() => live.current.phase === 'playing' && Math.abs(nowRef.current - start) < 1, 10000))) { if (hearTok.current === tok) stopHearing(); return; }
    try { takePlayer.volume = voiceLevel; takePlayer.seekTo(0); takePlayer.play(); voiceOn.current = true; } catch {}
    resync.current = true; // the music is then put exactly where the voice is
  };
  const stopHearing = () => { hearTok.current++; voiceOn.current = false; setHearing(false); try { takePlayer.pause(); } catch {} if (live.current.mine && live.current.phase === 'playing') listen.pause(); };
  // The music follows the take, with the same jumps as when it was sung; at the take's end both stop.
  useEffect(() => {
    if (!hearing || !take) return;
    const h = setInterval(() => {
      const tt = takePlayer.currentTime || 0;
      if (tt >= take.seconds - 0.2 || (takePlayer.isLoaded && !takePlayer.playing && tt > 1)) { stopHearing(); return; }
      // The music was stopped (lock screen, headphones, a call, the player bar) or failed: the voice stops with it.
      if (takeShouldStop({ voiceStarted: voiceOn.current, phase: live.current.phase, sameTrack: live.current.mine })) { stopHearing(); return; }
      // The music the take was sung over at this moment (music only, or with the ragi).
      let url = take.sources[0].url;
      for (const src of take.sources) if (src.at <= tt) url = src.url;
      if (live.current.url && url !== live.current.url) { listen.swapSource(url); seekedAt.current = Date.now(); return; }
      const want = trackTimeFor(take.jumps, take.from, tt, offRef.current, take.rate);
      const settled = Date.now() - seekedAt.current > 1200;
      if (resync.current || (settled && Math.abs(want - nowRef.current) > 0.2)) { resync.current = false; seekedAt.current = Date.now(); listen.seekTo(Math.max(0, want)); }
    }, 250);
    return () => clearInterval(h);
  }, [hearing, take]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { hearTok.current++; try { takePlayer.pause(); } catch {} }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { try { takePlayer.volume = voiceLevel; } catch {} }, [voiceLevel]); // eslint-disable-line react-hooks/exhaustive-deps
  const moveVoice = (by: number) => { setOffset((o) => nudge(o, by)); resync.current = true; };
  // The microphone test on the song page: a note heard in the last second and a half shows "I can hear you".
  const testHeard = Date.now() - heardAt < 1500;
  const [, setTick] = useState(0);
  useEffect(() => { if (!testing) return; const h = setInterval(() => setTick((n) => n + 1), 500); return () => clearInterval(h); }, [testing]);
  const startTest = async () => {
    primeMic();
    const a = await askMic();
    setMic(a === 'granted' ? 'on' : a);
    if (a === 'granted') { setHeardAt(0); setTesting(true); }
  };

  // ---------- what is shown ----------
  if (!trackId) return <Screen><Stack.Screen options={{ title: ct('Sing') }} /><StateNote art={EmptyListen} body={ct('This recording could not be found.')} action={ct('Choose another one')} onAction={others} /></Screen>;
  if (!on('kirtan_library')) return <Screen><Stack.Screen options={{ title: ct('Sing') }} /><StateNote art={EmptyListen} body={ct('The Kirtan library is not switched on in this version of the app.')}><HomeButton /></StateNote></Screen>;
  if (!tm && linesState !== 'loading') return <Screen><Stack.Screen options={{ title: ct('Sing') }} />{linesState === 'failed'
    ? <StateNote kind="error" art={EmptyListen} body={ct('The words could not be loaded. Check the connection, then tap Try again.')} action={ct('Try again')} onAction={retryLines} />
    : <StateNote art={EmptyListen} body={ct('The words of this recording are not ready to sing with yet.')} action={ct('Choose another one')} onAction={others} />}</Screen>;
  const loading = !tm || (!entry && !gaveUp && (lib.state === 'loading' || (lib.state === 'ready' && !lib.fresh) || lib.hasMore || lib.loadingMore)) || (on('sing_guide') && (tuneState === 'loading' || wordsState === 'loading')) || backing === null;
  if (loading) return <Screen><Stack.Screen options={{ title: ct('Sing') }} /><ActivityIndicator accessibilityLabel={ct('Loading')} style={{ marginTop: 40 }} /></Screen>;
  if (!entry) return <Screen><Stack.Screen options={{ title: ct('Sing') }} />{gaveUp || lib.state === 'offline' || lib.state === 'error'
    // Try again starts the looking over: the first page again, then each next page until this recording is found.
    ? <StateNote kind="error" art={EmptyListen} body={ct('The recording could not be loaded. Check the connection, then tap Try again.')} action={ct('Try again')} onAction={() => { pagedAt.current = -1; setGaveUp(false); lib.retry(); }} />
    : <StateNote art={EmptyListen} body={ct('The words of this recording are not ready to sing with yet.')} action={ct('Choose another one')} onAction={others} />}</Screen>;
  const title = entry.title;
  const mySession = session.current;

  const chip = (label: string, a11y: string, active: boolean, onPress: () => void, disabled = false, kind: 'button' | 'radio' | 'switch' = 'button') => (
    <Pressable key={label} onPress={onPress} disabled={disabled} accessibilityRole={kind} accessibilityLabel={a11y} accessibilityState={kind === 'button' ? { disabled } : { checked: active, disabled }} aria-checked={kind === 'button' ? undefined : active}
      style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderColor: active ? t.accent : t.onNavySub, backgroundColor: active ? t.accent : 'transparent', opacity: disabled ? 0.45 : 1 }, pressed && { opacity: 0.85 }]}>
      <Text style={[typo('label', label), { color: active ? t.onAccent : t.onNavy }]}>{label}</Text>
    </Pressable>
  );
  const cardStyle = { padding: 16, marginTop: 12, borderRadius: radius.card } as const;

  // 1. The song page.
  if (stage === 'ready') {
    return (
      <Screen>
        <Stack.Screen options={{ title: ct('Sing') }} />
        <Card tone="navy" style={cardStyle}>
          <Text style={[typo('title', title), { color: t.onNavy }]}>{title}</Text>
          <Text style={[typo('body', entry.ragi), { color: t.onNavySub }]}>{entry.ragi}</Text>
          <Tx v="small" style={{ color: t.onNavySub, marginTop: 8 }} text={ct(tune ? (backing ? "{n} lines to sing, with the ragi's tune, music only ready." : "{n} lines to sing, with the ragi's tune.") : (backing ? '{n} lines to sing, music only ready.' : '{n} lines to sing.'), { n: tm.sequence.length })} />
          <View style={{ marginTop: 14 }}><Button title={ct('Start singing')} tone="accent" icon="mic" onPress={() => begin(sessionStart(tm))} /></View>
          <Tx v="small" style={{ color: t.onNavySub, marginTop: 10 }} text={ct('Use headphones, so the microphone hears only you and not the music.')} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            {testing ? chip(ct('Stop the test'), ct('Stop the microphone test'), false, () => setTesting(false)) : chip(ct('Test my microphone'), ct('Test the microphone: sing a long note'), false, startTest)}
            {testing ? <Tx v="label" style={{ color: testHeard ? t.accent : t.onNavySub }} polite text={testHeard ? ct('I can hear you. You are ready.') : ct('Sing a long "aa"…')} /> : null}
          </View>
          {mic === 'denied' ? <Tx v="small" style={{ color: t.onNavySub, marginTop: 6 }} text={ct('The microphone is not allowed. Allow it in the phone or browser settings to be scored and recorded.')} /> : null}
          {mic === 'unavailable' ? <Tx v="small" style={{ color: t.onNavySub, marginTop: 6 }} text={ct('The microphone could not be used here.')} /> : null}
        </Card>
        {testing ? <SingMic record={false} paused={false} onPitch={(p) => { if (p) setHeardAt(Date.now()); }} onFail={(why) => { setMic(why); setTesting(false); }} onTake={() => {}} /> : null}
        <SectionTitle title={ct('Before you start')} />
        <Card tone="navy" style={[cardStyle, { gap: 12, marginTop: 0 }]}>
          <View style={{ gap: 6 }}>
            <Tx v="label" style={{ color: t.onNavy }} text={ct("Ragi's voice")} />
            <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {chip(ct('Music only'), ct("Sing over the music only, without the ragi's voice"), !guide && !!backing, () => setGuide(false), !backing, 'radio')}
              {chip(ct('With the ragi'), ct("Sing along with the ragi's voice as a guide"), guide || !backing, () => setGuide(true), false, 'radio')}
            </View>
            {!backing ? <Tx v="small" style={{ color: t.onNavySub }} text={ct('Music only is not made for this recording yet, so the ragi is heard.')} /> : null}
          </View>
          <View style={{ gap: 6 }}>
            <Tx v="label" style={{ color: t.onNavy }} text={ct('Long breaks between lines')} />
            <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {chip(ct('Skip them'), ct('Skip long breaks of music between the lines'), skipBreaks, () => setSkipBreaks(true), false, 'radio')}
              {chip(ct('Play them'), ct('Play the whole recording, breaks included'), !skipBreaks, () => setSkipBreaks(false), false, 'radio')}
            </View>
          </View>
          <View style={{ gap: 6 }}>
            <Tx v="label" style={{ color: t.onNavy }} text={ct('Record my voice')} />
            <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {chip(ct('Record'), ct('Record my singing, to hear it back with the music'), record, () => setRecord(true), false, 'radio')}
              {chip(ct("Don't record"), ct('Do not record my singing'), !record, () => setRecord(false), false, 'radio')}
            </View>
          </View>
          <View style={{ gap: 6 }}>
            <Tx v="label" style={{ color: t.onNavy }} text={ct('Music level under your voice')} />
            <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {LEVELS.map((l) => chip(ct(l.label), ct(`Music ${l.label.toLowerCase()}`), Math.abs(level - l.v) < 0.001, () => setLevel(l.v), false, 'radio'))}
            </View>
          </View>
          {on('sing_slow') ? (
            <View style={{ gap: 6 }}>
              <Tx v="label" style={{ color: t.onNavy }} text={ct('Speed')} />
              <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {SPEEDS.map((v) => chip(v === 1 ? ct('Normal') : `${Math.round(v * 100)}%`, v === 1 ? ct('Normal speed') : ct('{n}% speed, pitch kept', { n: Math.round(v * 100) }), Math.abs(rate - v) < 0.001, () => setRate(v), false, 'radio'))}
              </View>
            </View>
          ) : null}
          <Tx v="small" style={{ color: t.onNavySub }} text={!tune ? ct('The words fill from the start to the end of each line. This recording has no tune guide yet, so there is no score. If you record yourself, your recording stays on this device.') : `${sp ? ct("Each word goes bold at the moment the ragi sings it (measured from the ragi's own voice).") : ct("The words fill along the ragi's tune: this recording has line timings only, so the fill follows the singing closely, not word by word.")} ${ct('The microphone is used to show your note and score you; your recording stays on this device.')}`} />
        </Card>
        <SectionTitle title={ct('The words (tap a line to start there)')} />
        <Card tone="navy" style={[cardStyle, { gap: 2, marginTop: 0 }]}>
          {tm.sequence.map((l, i) => (i > 0 && tm.sequence[i - 1].lineId === l.lineId ? null : (
            <Pressable key={i} onPress={() => begin(Math.max(0, l.start - LEAD_S))} accessibilityRole="button" accessibilityLabel={ct('Sing from {time}: {line}', { time: clock(l.start), line: lineText(tm, i) })}
              style={({ pressed }) => [{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 }, pressed && { opacity: 0.7 }]}>
              <Text style={[type.small, { color: t.onNavySub, minWidth: 44 }]}>{clock(l.start)}</Text>
              <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 18, lineHeight: GURMUKHI_LINE(18), color: t.onNavy, flex: 1 }}>{keepMark(joinClosingMarks(lineText(tm, i)))}</Text>
            </Pressable>
          )))}
        </Card>
      </Screen>
    );
  }

  // 2. Singing, and 3. the result.
  // The phrase being sung; in a short breath between two phrases (under HOLD_S) the one just sung stays, all lit.
  let k = lineAt(tm, now);
  if (k < 0) { const before = tm.sequence.findIndex((o, i) => o.end <= now && (i + 1 >= tm.sequence.length || tm.sequence[i + 1].start > now)); if (before >= 0 && now - tm.sequence[before].end < HOLD_S) k = before; }
  const n = k >= 0 ? k : nextLine(tm, now);
  const words = n >= 0 ? splitWords(joinClosingMarks(lineText(tm, n))) : [];
  const fill = k >= 0 && sp && sp.phrases[k] && phraseFits(sp.phrases[k], words) ? phraseFill(sp.phrases[k], words.length, now)
    : k >= 0 ? { ...litWords(wordWeights(words), lineProgress(tm.sequence[k].start, tm.sequence[k].end, matched[k] ?? null, now)), sung: words.map(() => true) }
      : { current: -1, lit: words.map(() => false), sung: words.map(() => true) };
  const nextWords = n >= 0 && n + 1 < tm.sequence.length ? keepMark(joinClosingMarks(lineText(tm, k >= 0 ? k + 1 : n + 1))) : '';
  const cd = countdown(tm, now);
  const score = sessionScore(scores);

  // The pitch lane.
  const bars = barsOf(matched, now - BEHIND_S, now + AHEAD_S);
  const range = laneRange(bars);
  const xOf = (sec: number) => ((sec - (now - BEHIND_S)) / (BEHIND_S + AHEAD_S)) * laneW;
  const yOf = (note: number) => 6 + (1 - (note - range.low) / Math.max(1, range.high - range.low)) * (LANE_H - 12);
  const trail = heard.current.filter((h) => h.midi != null && h.t > now - TRAIL_S && h.t <= now + 0.05);

  if (stage === 'done') {
    const scoredLines = scores.filter((s) => s.share != null).length;
    const weakest = scores.filter((s) => s.share != null).sort((a, b) => (a.share ?? 0) - (b.share ?? 0))[0];
    return (
      <Screen>
        <Stack.Screen options={{ title: ct('Your singing') }} />
        <Card tone="navy" style={cardStyle}>
          <Tx v="title" style={{ color: t.onNavy }} text={score != null ? ct('Score {score}  ·  Grade {grade}', { score, grade: grade(score) ?? '' }) : ct('Well done')} />
          <Text style={[typo('body', title), { color: t.onNavySub }]}>{title}</Text>
          <Tx v="small" style={{ color: t.onNavySub, marginTop: 8 }} text={score != null ? (scoredLines === 1 ? ct("On the ragi's tune {score}% of the time your voice was heard, over one line.", { score }) : ct("On the ragi's tune {score}% of the time your voice was heard, over {n} lines.", { score, n: scoredLines }))
            : !tune ? ct('This recording has no tune guide yet, so there is no score.')
            : mic === 'denied' ? ct('The microphone was not allowed, so no score: allow it in the phone or browser settings to be scored.')
              : mic === 'unavailable' ? ct('The microphone could not be used here, so no score.')
                : ct('Too little singing was heard to give a score. Sing a little louder, with headphones on.')} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
            {take ? (hearing ? <Button title={ct('Stop')} tone="ghost" icon="stop" onPress={stopHearing} /> : <Button title={ct('Hear my singing')} tone="accent" icon="play" onPress={hear} />) : null}
            <Button title={ct('Sing again')} tone="ghost" icon="refresh" onPress={() => { stopHearing(); setStage('ready'); }} />
            {weakest && (weakest.share ?? 1) < 0.6 ? <Button title={ct('Practise the weakest line')} tone="ghost" onPress={() => { stopHearing(); const l = tm.sequence[weakest.occurrence]; begin(Math.max(0, l.start - LEAD_S), l.end); }} /> : null}
          </View>
          {record && !take && mic === 'on' ? <Tx v="small" style={{ color: t.onNavySub, marginTop: 8 }} text={ct('No recording was kept (too short, or the recorder was not available).')} /> : null}
          {take ? <Tx v="small" style={{ color: t.onNavySub, marginTop: 8 }} text={ct('Your recording ({n} s) plays with the music; it stays on this device until you sing again.', { n: Math.round(take.seconds) })} /> : null}
        </Card>
        {take ? (
          <>
            <SectionTitle title={ct('Your recording')} />
            <Card tone="navy" style={[cardStyle, { gap: 12, marginTop: 0 }]}>
              <View style={{ gap: 6 }}>
                <Tx v="label" style={{ color: t.onNavy }} text={ct('Your voice')} />
                <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {LEVELS.map((l) => chip(ct(l.label), ct(`Your voice ${l.label.toLowerCase()}`), Math.abs(voiceLevel - l.v) < 0.001, () => setVoiceLevel(l.v), false, 'radio'))}
                </View>
              </View>
              <View style={{ gap: 6 }}>
                <Tx v="label" style={{ color: t.onNavy }} text={ct('The music')} />
                <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {LEVELS.map((l) => chip(ct(l.label), ct(`Music ${l.label.toLowerCase()}`), Math.abs(level - l.v) < 0.001, () => setLevel(l.v), false, 'radio'))}
                </View>
              </View>
              <View style={{ gap: 6 }}>
                <Tx v="label" style={{ color: t.onNavy }} text={offset ? ct(offset > 0 ? 'Voice timing: later by {n} s' : 'Voice timing: earlier by {n} s', { n: Math.abs(offset).toFixed(2) }) : ct('Voice timing')} />
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {chip(ct('Earlier'), ct('Move my voice earlier against the music'), false, () => moveVoice(-OFFSET_STEP), offset <= -0.5)}
                  {chip(ct('Later'), ct('Move my voice later against the music'), false, () => moveVoice(OFFSET_STEP), offset >= 0.5)}
                  {offset ? chip(ct('In step'), ct('Put my voice back where it was recorded'), false, () => { setOffset(0); resync.current = true; }) : null}
                </View>
                <Tx v="small" style={{ color: t.onNavySub }} text={ct('If your voice sounds behind the music, move it earlier while it plays.')} />
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                <Button title={ct('Save my recording')} tone="ghost" icon="download" onPress={async () => setSaved(await saveTake(take.uri, title, take.seconds))} />
              </View>
              {saved === 'done' ? <Tx v="small" style={{ color: t.onNavySub }} text={ct("Your voice is saved on its own: the kirtan's music is the artist's, so it is not put in the file.")} /> : null}
              {saved === 'unavailable' ? <Tx v="small" style={{ color: t.onNavySub }} text={ct('The recording could not be saved on this device.')} /> : null}
            </Card>
          </>
        ) : null}
        {tune && scores.length ? (
          <>
            <SectionTitle title={ct('Line by line')} />
            <Card tone="navy" style={[cardStyle, { gap: 8, marginTop: 0 }]}>
              {[...scores].sort((a, b) => a.occurrence - b.occurrence).map((s) => (
                <View key={s.occurrence} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
                  <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 17, lineHeight: GURMUKHI_LINE(17), color: t.onNavy, flex: 1 }}>{keepMark(joinClosingMarks(lineText(tm, s.occurrence)))}</Text>
                  <Tx v="label" style={{ color: s.share != null && onTuneShare(s.share) ? t.accent : t.onNavySub }} text={s.share == null ? ct('Not heard') : `${ct(rating(s.share) ?? '')} ${Math.round(s.share * 100)}%`} />
                </View>
              ))}
            </Card>
          </>
        ) : null}
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: ct('Sing') }} />
      <Card tone="navy" style={[cardStyle, { paddingBottom: 18 }]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={[typo('label', title), { color: t.onNavySub, flex: 1 }]} numberOfLines={1}>{title}</Text>
          <Text style={[typo('label', ct('Score {score}', { score: 0 })), { color: t.accent }]} accessibilityLabel={score != null ? ct('Score {score}', { score }) : ct('No score yet')}>{score != null ? ct('Score {score}', { score }) : ' '}</Text>
        </View>
        {/* The pitch lane: the ragi's notes scroll in from the right; the line marks now; your note is the dot. Not there without a tune. */}
        {tune ? <View onLayout={(e) => setLaneW(Math.round(e.nativeEvent.layout.width))} accessible
          accessibilityLabel={singer != null && k >= 0 ? (onLaneNow(singer, matched[k] ?? null, now) ? ct('Your note is on the tune') : ct('Your note is off the tune')) : ct("The ragi's tune")}
          style={{ height: LANE_H, marginTop: 10, borderRadius: radius.chip, overflow: 'hidden' }}>
          {laneW ? (
            <Svg width={laneW} height={LANE_H}>
              <Rect x={0} y={0} width={laneW} height={LANE_H} fill={t.onNavy} opacity={0.06} />
              {bars.map((b, i) => <Rect key={i} x={xOf(b.start)} y={yOf(b.note) - 4} width={Math.max(3, xOf(b.end) - xOf(b.start))} height={8} rx={4} fill={b.end < now ? t.onNavySub : t.accent} opacity={b.end < now ? 0.45 : 0.9} />)}
              <Line x1={xOf(now)} y1={0} x2={xOf(now)} y2={LANE_H} stroke={t.onNavy} strokeWidth={1} opacity={0.6} />
              {mic === 'on' ? trail.map((h, i) => <Circle key={i} cx={xOf(h.t)} cy={yOf(foldInto(h.midi as number, range.low, range.high))} r={i === trail.length - 1 ? 6 : 2.5} fill={t.onNavy} opacity={i === trail.length - 1 ? 1 : 0.5} />) : null}
            </Svg>
          ) : null}
        </View> : null}
        {/* The words. */}
        <View style={{ minHeight: 150, justifyContent: 'center', marginTop: 16 }}>
          {cd != null ? <Text style={[type.display, { color: t.accent, textAlign: 'center' }]} accessibilityLiveRegion="polite">{cd}</Text> : null}
          {words.length ? (
            <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 30, lineHeight: 57, textAlign: 'center' }} accessibilityLabel={lineText(tm, n)}>
              {words.map((w, i) => {
                const lit = k >= 0 && fill.lit[i];
                return (
                  <Text key={i} style={lit ? { color: t.accent, textShadowColor: t.accent, textShadowRadius: 0.5, textShadowOffset: { width: 1, height: 0 } } : { color: k >= 0 && fill.sung[i] ? t.onNavy : t.onNavySub }}>
                    {wordGap(words, i)}{keepMark(w.replace(/ /g, NBSP))}
                  </Text>
                );
              })}
            </Text>
          ) : <Tx v="body" style={{ color: t.onNavySub, textAlign: 'center' }} text={ct('The last line has been sung.')} />}
          {nextWords ? <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 19, lineHeight: GURMUKHI_LINE(19), color: t.onNavySub, textAlign: 'center', marginTop: 10 }}>{nextWords}</Text> : null}
          {k < 0 && cd == null && n >= 0 && pendingStart.current == null ? <Tx v="small" style={{ color: t.onNavySub, textAlign: 'center', marginTop: 8 }} text={ct('Next line in {n} s', { n: Math.ceil(tm.sequence[n].start - now) })} /> : null}
          {pendingStart.current != null ? <Tx v="small" style={{ color: t.onNavySub, textAlign: 'center', marginTop: 8 }} text={ct('Starting the music…')} /> : null}
        </View>
        {flash ? <Tx v="heading" style={{ color: t.accent, textAlign: 'center', marginTop: 6 }} polite text={`${ct(flash.rating)}  ${flash.pct}%`} /> : null}
        {phase === 'error' && mine ? <Tx v="small" style={{ color: t.onNavy, marginTop: 8 }} text={ct('The music could not be played. Press Finish, then Start singing again.')} /> : null}
        {mic === 'denied' ? <Tx v="small" style={{ color: t.onNavySub, marginTop: 8 }} text={ct('The microphone is not allowed, so there is no note or score; the words still fill. Allow it in the phone or browser settings.')} /> : null}
        {mic === 'unavailable' ? <Tx v="small" style={{ color: t.onNavySub, marginTop: 8 }} text={ct('The microphone could not be used here, so there is no note or score.')} /> : null}
        {/* Controls. */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16, justifyContent: 'center' }}>
          {chip(playing ? ct('Pause') : ct('Play'), playing ? ct('Pause the music') : ct('Play the music'), false, () => listen.toggle(), !mine)}
          {backing ? chip(musicOnly ? ct("Ragi's voice: off") : ct("Ragi's voice: on"), musicOnly ? ct("Turn the ragi's voice on as a guide") : ct("Turn the ragi's voice off, music only"), !musicOnly, () => listen.swapSource(musicOnly ? original : music), !mine || !original, 'switch') : null}
          {chip(ct('Start again'), ct('Start the singing again from the beginning'), false, () => { setMicLive(false); begin(sessionStart(tm)); })}
          {chip(ct('Finish'), ct('Finish and see your score'), false, finish)}
        </View>
      </Card>
      {micLive && mic === 'on' && stage === 'singing' ? <SingMic record={record} paused={!playing} onPitch={onPitch} onFail={(why) => { setMic(why); setMicLive(false); }} onTake={(u, secs) => onTake(mySession, u, secs)} onStart={() => onMicStart(mySession)} key={mySession} /> : null}
    </Screen>
  );

}

const onTuneShare = (share: number) => share >= 0.6;
const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
function onLaneNow(singer: number, seg: { start: number; p: number[] } | null, t: number) {
  if (!seg) return false;
  const v = seg.p[Math.floor((t - seg.start) / 0.1)];
  return !!v && onTune(centsOff(singer, v / 10));
}
