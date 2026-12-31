// Audio inside every reader (banis, Gutkas, the Granths, Sri Guru Granth Sahib by Ang): a compact bar (play/pause, seek,
// elapsed time, the credit) for the recordings of what is on the page, and the word being read lit in the reader's own
// text where the timing is known. Which recordings: src/readaudio/logic.ts (the Library's for the bani, then the Sehaj Paath
// ones that read the page's own Angs). With none, the reader is unchanged and says so above the text.
// Plays through the app's one shared player (streamed from SikhLive.com, or the copy saved for offline, which also keeps
// its word timings, so the bar and the highlighting work without internet).
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { GURMUKHI_LINE, MIN_TOUCH, Pill, RowContext, typo, useTheme, radius } from '@/ui';
import { API_URL, useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { useInlinePlayer } from '@/listen/placement';
import { BoundedVolumePanel, VolumeButton } from '@/listen/VolumeControl';
import SeekBar from '@/listen/SeekBar';
import SeekTen from '@/listen/SeekTen';
import SilentChoice from '@/listen/SilentChoice';
import { SILENT_TEXT } from '@/silent/choice';
import type { Verse } from '@/api/banidb';
import { barText, waitingLong } from '@/reader/layout';
import { useBaniTracks, useWordsState } from './hooks';
import { useOffline } from './offline';
import { artistLine, artistName, artistSpoken, readerBaniTracks, toListenItem } from './logic';
import { angSpan, followsByLength, gutkaQueue, onPage, pageTimes, sehajFor, sehajTrack, timingsOf, trackKey, type Place, type ReaderTrack } from '@/readaudio/logic';
import { rat } from '@/readaudio/text';
import type { Gutka } from '@/readaudio/useGutka';
import { useSehajTracks } from '@/sehajpaath/lazyTracks';
import { useSehajHave } from '@/sehajpaath/have';
import { angWords, listenItem as sehajItem, onServer } from '@/sehajpaath/logic';
import type { ListenItem } from '@/listen/logic';
import { useAppLang } from '@/onboarding/store';
import { TIER_NOTE, estimateTime, matchVerses, readerFocus, readerLine, readerWord, timeOfVerse, type Tier } from './wordsync';
import { lineStarts, roughLine, roughTime } from './roughFollow';
import { ScrollRow } from '@/ScrollRow';
import { Dropdown } from '@/dropdown/Dropdown';
import { needsDropdown } from '@/dropdown/logic';
import { SaveButton } from '@/favourites/FavSheet';
import { saveListen } from '@/favourites/recordings';
import { NitnemAddButton } from '@/favourites/NitnemFolder';
import { baniName, findReciters } from '@/paath/logic';
import { baniIn } from '@/nitnem/baniIn';
import { useTitles } from '@/titles/useTitles';
import { DEBUG } from '@/debug';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';
import { useChrome } from '@/chrome/useChrome';

const TICK_MS = 100;
// Said under a recording without word timings, so nobody waits for words to light up.
export const ROUGH_NOTE = 'The text moves along with this recording by its length. Sections jump the recording to the part you pick.';
// Said instead under a part of the bani or a sung one (follow: false): the text does not move with it, so nobody waits.
export const PLAY_ONLY_NOTE = 'This recording is a part of the bani or a sung one, so the text does not move with it: scroll yourself, or turn Auto-scroll on.';

export type ReaderAudio = {
  titleOf: (x: ReaderTrack) => string; // its name in the app language
  tracks: ReaderTrack[];
  track: ReaderTrack | null; // the one the bar plays
  pick: (id: string) => void;
  mine: boolean; // the shared player has this track loaded
  playing: boolean;
  word: [number, number] | null; // [verse, word] being sung, in the reader's verses
  focus: number; // verse to keep in view while playing, -1 for none
  line: number; // verse lit whole (line-level timings), -1 for none
  tier: Tier | null; // of the loaded timings
  timeOf: (verse: number) => number | null; // where a verse starts in the loaded recording, null without timing
  known: boolean; // the server has answered: an empty list is really empty
  // A Sehaj Paath recording reads more than this page. Where the page begins in it (null: not known, and `unplaced` once
  // that is certain), whether it is playing somewhere else in it now, and the whole reading in order, so it plays on.
  pageAt: number | null; unplaced: boolean; away: boolean; startHere: () => void; reading: ListenItem[];
  part: boolean; // the page shows only a part of the bani these recordings read
  rough: boolean; // a recording without word timings is playing: the text keeps up with it by its length (roughFollow.ts)
};

type Lit = { word: [number, number] | null; focus: number; line: number };
const NONE: Lit = { word: null, focus: -1, line: -1 };
const sameLit = (a: Lit, b: Lit) => a.focus === b.focus && a.line === b.line && (a.word === b.word || (!!a.word && !!b.word && a.word[0] === b.word[0] && a.word[1] === b.word[1]));

export function useReaderAudio(place: Place, verses: Verse[] | null): ReaderAudio {
  const { on } = useContent();
  const baniId = place.baniId ?? null;
  // The Library screen, or Bani audio (feat_bani_audio_fix) alone: a bani page plays its recordings either way.
  const { data: online, load } = useBaniTracks((on('library') || on('bani_audio_fix')) && baniId ? baniId : null);
  // Without internet the server's list can't be had: tracks saved for offline with timings for this bani stand in.
  const { saved } = useOffline();
  const library = useMemo(() => readerBaniTracks(load, online, saved, baniId ?? 0), [load, baniId, saved, online]);
  const span = useMemo(() => (on('sehaj') ? angSpan(verses, place.granth) : null), [on, verses, place.granth]);
  const { have, load: asked } = useSehajHave(!!span);
  const whole = useSehajTracks(!!span);
  const there = useMemo(() => onServer(whole, have), [whole, have]);
  const sehaj = useMemo(() => sehajFor(there, span).flatMap((x) => sehajTrack(API_URL, x) ?? []), [there, span]);
  const reading = useMemo(() => (sehaj.length ? there.flatMap((x) => sehajItem(API_URL, x) ?? []) : []), [sehaj, there]);
  const tracks = useMemo<ReaderTrack[]>(() => [...library, ...sehaj], [library, sehaj]);
  const known = !!verses && (!baniId || load === 'ready') && (!span || (asked === 'ready' && !!whole.length));
  const { item, phase, currentTime, duration, seekTo } = useListen();
  const [picked, setPicked] = useState<string | null>(null);
  // A pick wins; else the track already loaded from the Library; else the first.
  const track = tracks.find((t) => t.id === picked) ?? tracks.find((t) => item?.key === trackKey(t)) ?? tracks[0] ?? null;
  const mine = !!track && item?.key === trackKey(track);
  const playing = mine && phase === 'playing';
  // Timings are fetched once this track is in the player, so opening the reader costs no extra data.
  const { tm: all, none } = useWordsState(mine && track ? track.id : null);
  const isSehaj = !!track?.sehaj;
  const tm = useMemo(() => (all && isSehaj ? (span ? timingsOf(all, span) : null) : all), [all, isSehaj, span]);
  const match = useMemo(() => (tm && verses?.length ? matchVerses(tm, verses, isSehaj ? null : baniId) : null), [tm, verses, baniId, isSehaj]);
  const times = useMemo(() => (isSehaj && tm && match ? pageTimes(tm, match.verseOf) : null), [isSehaj, tm, match]);
  const away = mine && !!times && !onPage(times, currentTime);
  // Started here: once its timings are in, a Sehaj Paath recording goes to this page by itself.
  const wanted = useRef<string | null>(null);
  const startHere = () => { wanted.current = track?.id ?? null; if (mine && times) { wanted.current = null; seekTo(Math.max(0, times[0] - 0.5)); } };
  useEffect(() => {
    if (!mine || !playing || !times || wanted.current !== track?.id) return;
    wanted.current = null;
    if (currentTime < 15 && times[0] > 1) seekTo(Math.max(0, times[0] - 0.5));
  }, [mine, playing, times]); // eslint-disable-line react-hooks/exhaustive-deps

  // The player reports the time every 500 ms; in between it is estimated so the lit word moves on time. The reader
  // only re-renders when the lit word or the verse in view changes.
  const anchor = useRef({ pos: currentTime, at: Date.now() });
  if (anchor.current.pos !== currentTime) anchor.current = { pos: currentTime, at: Date.now() };
  const [lit, setLit] = useState<Lit>(NONE);
  useEffect(() => {
    if (!mine || !tm || !match) { setLit(NONE); return; }
    const step = () => {
      const t = estimateTime(anchor.current.pos, anchor.current.at, Date.now(), playing);
      if (times && !onPage(times, t)) { setLit((cur) => (sameLit(cur, NONE) ? cur : NONE)); return; }
      const next = { word: readerWord(tm, match, t), focus: readerFocus(tm, match, t), line: readerLine(tm, match, t) };
      setLit((cur) => (sameLit(cur, next) ? cur : next));
    };
    step();
    if (!playing) return;
    const id = setInterval(step, TICK_MS);
    return () => clearInterval(id);
  }, [mine, tm, match, times, playing, currentTime]);

  // A recording without word timings (found by its title, feat_bani_audio_fix): the text keeps the part being read on
  // screen by how far the recording has played. Nothing is lit as "being read": the estimate can be a line or two out.
  // A part of the bani or a sung one (follow: false) only plays: its length says nothing about where the reading is.
  const untimed = followsByLength(track, place);
  const starts = useMemo(() => (untimed && verses?.length ? lineStarts(verses.map((v) => v.gurmukhi)) : null), [untimed, verses]);
  const rough = mine && untimed && !!starts && duration > 0;
  const roughFocus = rough ? roughLine(starts!, currentTime, duration) : -1;
  const timeOf = (verse: number) => (mine && tm && match ? timeOfVerse(tm, match, verse) : rough ? roughTime(starts!, verse, duration) : null);
  const ct = useChrome(), lang = useAppLang(), { tt } = useTitles();
  // The Angs in the app language, and the bani's own name for a recording that is called just that (it said "Japji Sahib" on a Punjabi page).
  const titleOf = (x: ReaderTrack) => (x.sehaj ? ct(...angWords(x.sehaj)) : baniId != null && x.title === baniName(baniId) ? baniIn(lang, baniId, x.title) : tt('track', x.id, x.title));
  return { titleOf, tracks, track, pick: setPicked, mine, playing, word: lit.word, focus: rough ? roughFocus : lit.focus, line: lit.line, tier: tm?.tier ?? null, timeOf, rough, part: !!place.part, known, pageAt: times ? times[0] : null, unplaced: isSehaj && mine && (none || (!!all && !!verses?.length && !times)), away, startHere, reading };
}

const clock = (s: number) => { const n = Math.max(0, Math.floor(s)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };

// The reader's Play button, wherever it stands: in the player under the text, or in the reader's bar on a short screen.
// onPlay runs when the listener starts this track (the reader then follows it).
// `gutka`: the bani is one of a list, so the recordings of the banis after it follow.
export function useReaderPlay(audio: ReaderAudio, onPlay: () => void, gutka?: Gutka) {
  const ct = useChrome();
  const { phase, currentTime, toggle, play, playList, retry, silent } = useListen();
  const off = useOffline();
  const { titleOf, track, mine } = audio;
  // While this reader is open its own player stands in for the floating mini player, also while it is folded away.
  useInlinePlayer(mine && track ? trackKey(track) : null);
  const busy = mine && (phase === 'loading' || phase === 'buffering');
  // A browser that blocks the sound, or a recording that never answers, left the button turning for ever: after
  // SLOW_START_MS it says so, and a tap starts the recording again. Only before the first sound: a pause for the network
  // in the middle of a recording keeps its place.
  const starting = mine && silent.step !== 'making' && (busy || phase === 'playing') && currentTime < 0.5;
  const since = useRef(0);
  const [, tick] = useState(0);
  useEffect(() => {
    since.current = starting ? Date.now() : 0;
    if (!starting) return;
    const h = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(h);
  }, [starting, track?.id]);
  const slow = starting && waitingLong(since.current, Date.now());
  const on = mine && !slow && (phase === 'playing' || busy);
  const failed = mine && phase === 'error';
  const name = track ? `${titleOf(track)}, ${artistSpoken(track.artist, ct)}` : '';
  const start = () => {
    if (!track) return;
    if (track.item) { audio.startHere(); playList(audio.reading, Math.max(0, audio.reading.findIndex((x) => x.key === track.item!.key)), { collection: 'paath' }); return; }
    const list = gutka ? gutkaQueue(gutka.ids, gutka.byBani, gutka.here, track) : [];
    if (list.length < 2) { play(toListenItem(track, off.fileFor(track.id))); return; }
    playList(list.map((x) => toListenItem(x.track, off.fileFor(x.track.id))), list.findIndex((x) => x.track.id === track.id), { collection: 'paath' });
  };
  const press = () => {
    if (!track) return;
    if (!on) onPlay();
    if (slow) retry(); else if (mine) toggle(); else start();
  };
  const making = mine && silent.step === 'making';
  const trouble = failed && silent.step === 'failed' ? ct(SILENT_TEXT.failedShort) : making ? ct(SILENT_TEXT.making) : failed ? ct("Couldn't play. Tap to try again.") : slow ? ct('Tap again to play') : '';
  const status = trouble || (busy ? ct('Loading…') : mine && !on ? ct('Paused at {time}', { time: clock(currentTime) }) : mine ? clock(currentTime) : ct('Listen along'));
  return {
    press, on, failed: failed || slow, busy: busy && !slow, status,
    icon: (failed || slow ? 'refresh' : on ? 'pause' : 'play') as 'refresh' | 'pause' | 'play',
    label: ct(failed || slow ? 'Try playing {name} again' : on ? 'Pause {name}' : 'Play {name}', { name }),
  };
}

// The player under the text. `open` is the whole player, scrolling inside `max` (the room src/reader/layout.ts leaves it);
// folded it is one line with Play. `scale` is the text size in force: the one line follows it only as far as it fits.
export function ReaderAudioBar({ audio, ctl, open, max, scale, onOpen, gutka }: { gutka?: Gutka; audio: ReaderAudio; ctl: ReturnType<typeof useReaderPlay>; open: boolean; max: number; scale: number; onOpen: (open: boolean) => void }) {
  const hideDev = useHideDevNotes();
  const t = useTheme();
  const ct = useChrome();
  const { duration, currentTime, seekTo, silent } = useListen();
  const { titleOf, track, tracks, mine } = audio;
  const lang = useAppLang();
  // This bar stands in for the mini player here, so it carries the Volume button too (request A).
  const [showVolume, setShowVolume] = React.useState(false);
  if (!track) return null;
  const { busy, on, status } = ctl;
  const several = tracks.length > 1;

  const bar = { backgroundColor: t.navy, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 6 };
  const playButton = (
    <Pressable
      onPress={ctl.press}
      accessibilityRole="button"
      accessibilityLabel={ctl.label}
      style={({ pressed }) => ({ width: 48, height: 48, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center', backgroundColor: t.accent, opacity: pressed ? 0.85 : 1 })}
    >
      {busy ? <ActivityIndicator color={t.onAccent} /> : <Ionicons name={ctl.icon} size={24} color={t.onAccent} />}
    </Pressable>
  );
  const fold = (
    <Pressable
      onPress={() => { setShowVolume(false); onOpen(!open); }}
      accessibilityRole="button"
      accessibilityLabel={ct(open ? 'Make the player smaller' : 'Show the whole player')}
      accessibilityState={{ expanded: open }} aria-expanded={open}
      style={({ pressed }) => ({ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
    >
      <Ionicons name={open ? 'chevron-down' : 'chevron-up'} size={22} color={t.onNavy} />
    </Pressable>
  );
  // In the list: the reciter first, as each reads the same bani; a Sehaj Paath one its Angs first, as one person reads them all.
  const nameIn = (x: ReaderTrack) => (x.sehaj ? `${titleOf(x)} · ${artistName(x.artist)}` : `${artistName(x.artist)} · ${titleOf(x)}`);
  // A Gurmukhi title, singer or credit takes the 1.9 line height (typo), so one-line rows never cut its vowel signs.
  const headline = mine ? status : `${status}${several ? '' : ` · ${titleOf(track)}`}`;
  const credits = artistLine(track);
  const angs = titleOf(track);
  const timedNote = track.sehaj ? rat(audio.pageAt != null ? 'sehajAt' : audio.unplaced ? 'sehajFind' : 'sehajIn', lang, { angs }) : audio.part ? rat('part', lang) : ct(track.follow === false ? PLAY_ONLY_NOTE : ROUGH_NOTE);

  if (!open) {
    const line = `${status} · ${titleOf(track)}`;
    const size = barText(15, scale);
    return (
      <View accessibilityLabel={ct('Listen along')} style={[bar, { flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
        {playButton}
        <Text allowFontScaling={false} style={[typo('label', line), { flex: 1, color: t.onNavy, fontSize: size, lineHeight: GURMUKHI_LINE(size) }]} numberOfLines={1} accessibilityLiveRegion={mine && on ? 'none' : 'polite'}>{line}</Text>
        {fold}
      </View>
    );
  }

  return (
    <View accessibilityLabel={ct('Listen along')} style={{ backgroundColor: t.navy, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, maxHeight: max, overflow: 'hidden' }}>
    <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={bar} nestedScrollEnabled keyboardShouldPersistTaps="handled">
      {several && needsDropdown(tracks.length) ? (
        <View style={{ marginBottom: 8 }}>
          <Dropdown
            label={ct('Recording')}
            value={track.id}
            choices={tracks.map((x) => {
              const twins = tracks.filter((y) => y.artist === x.artist && y.title === x.title);
              return { value: x.id, keywords: x.artist, label: `${nameIn(x)}${twins.length < 2 ? '' : ` · ${twins.indexOf(x) + 1}`}`, detail: twins.length > 1 && x.album && x.album !== x.title ? x.album : twins.length > 1 ? ct('recording {n}', { n: twins.indexOf(x) + 1 }) : undefined };
            })}
            onChange={(id) => audio.pick(id)}
            filter={findReciters}
          />
        </View>
      ) : several ? (
        <ScrollRow compact navy contentContainerStyle={{ gap: 8, paddingBottom: 6 }}>
          {tracks.map((x) => {
            const sel = x.id === track.id;
            // Two recordings with the same singer and title (C-3/C-4 tester): the album, or a number, tells them apart.
            const twins = tracks.filter((y) => y.artist === x.artist && y.title === x.title);
            const extra = twins.length < 2 ? '' : x.album && x.album !== x.title && new Set(twins.map((y) => y.album)).size === twins.length ? x.album : ct('recording {n}', { n: twins.indexOf(x) + 1 });
            return (
              <Pill
                key={x.id}
                label={nameIn(x)}
                tail={twins.length < 2 ? '' : ` · ${twins.indexOf(x) + 1}`}
                active={sel}
                onPress={() => audio.pick(x.id)}
                accessibilityLabel={`${ct('Recording: {title}, {artist}', { title: titleOf(x), artist: artistSpoken(x.artist, ct) })}${extra ? `, ${extra}` : x.album && x.album !== x.title ? `, ${x.album}` : ''}`}
              />
            );
          })}
        </ScrollRow>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {playButton}
        <View style={{ flex: 1, marginTop: mine && duration > 0 ? -12 : 0 }}>
          {mine && duration > 0 ? (
            <SeekBar currentTime={currentTime} duration={duration} onSeek={seekTo} />
          ) : (
            <Text style={[typo('label', headline), { color: t.onNavy }]} numberOfLines={1} accessibilityLiveRegion="polite">
              {headline}
            </Text>
          )}
        </View>
        {mine ? <SeekTen /> : null}
        <SaveButton onNavy item={saveListen(track.item ?? toListenItem(track), API_URL)} />
        {mine && silent.step ? null : <VolumeButton compact open={showVolume} onPress={() => setShowVolume(!showVolume)} />}
        {fold}
      </View>
      {showVolume && !(mine && silent.step) ? <BoundedVolumePanel /> : null}
      {mine ? <SilentChoice navy style={{ marginVertical: 6 }} /> : null}
      <Text style={[typo('small', credits), { color: t.onNavySub, marginTop: 2 }]} numberOfLines={1}>{credits}</Text>
      {track.timed === false || audio.part ? <Text style={[typo('small', timedNote), { color: t.onNavySub }]}>{timedNote}</Text> : null}
      {(DEBUG && !hideDev) && audio.tier ? <Text style={[typo('small', TIER_NOTE[audio.tier]), { color: t.onNavySub }]}>{TIER_NOTE[audio.tier]}</Text> : null}
      {audio.away ? <View style={{ alignItems: 'flex-start', marginTop: 6 }}><RowContext.Provider value={{ navy: true }}><Pill label={rat('fromHere', lang)} icon="play" onPress={audio.startHere} /></RowContext.Provider></View> : null}
      {gutka?.nextName && !track.sehaj ? <Text style={[typo('small', gutka.nextName), { color: t.onNavySub }]}>{rat('then', lang, { name: gutka.nextName })}</Text> : null}
      {track.sehaj ? null : <NitnemAddButton navy track={track} />}
    </ScrollView>
    </View>
  );
}
