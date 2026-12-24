// Audio inside the Bani reader: a compact bar (play/pause, seek, elapsed time, the SikhLive.com credit) for a Library
// track that has word timings for this bani, and the word being sung lit in the reader's own text. Shown only when the
// library is switched on and the server has a synced track for the bani; otherwise the reader is unchanged.
// Plays through the app's one shared player (streamed from SikhLive.com, or the copy saved for offline, which also keeps
// its word timings, so the bar and the highlighting work without internet).
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MIN_TOUCH, Pill, typo, useTheme, radius } from '@/ui';
import { useApp } from '@/store';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { useInlinePlayer } from '@/listen/placement';
import { BoundedVolumePanel, VolumeButton } from '@/listen/VolumeControl';
import SeekBar from '@/listen/SeekBar';
import SeekTen from '@/listen/SeekTen';
import type { Verse } from '@/api/banidb';
import { useBaniTracks, useWords } from './hooks';
import { useOffline } from './offline';
import { artistLine, artistName, artistSpoken, readerBaniTracks, toListenItem, type LibraryTrack } from './logic';
import { TIER_NOTE, estimateTime, matchVerses, readerFocus, readerLine, readerWord, timeOfVerse, type Tier } from './wordsync';
import { lineStarts, roughLine, roughTime } from './roughFollow';
import { ScrollRow } from '@/ScrollRow';
import { Dropdown } from '@/dropdown/Dropdown';
import { needsDropdown } from '@/dropdown/logic';
import { NitnemAddButton } from '@/favourites/NitnemFolder';
import { DEBUG } from '@/debug';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';
import { useChrome } from '@/chrome/useChrome';

const TICK_MS = 100;
// Said under a recording without word timings, so nobody waits for words to light up.
export const ROUGH_NOTE = 'The text moves along with this recording by its length. Sections jump the recording to the part you pick.';
// Said instead under a part of the bani or a sung one (follow: false): the text does not move with it, so nobody waits.
export const PLAY_ONLY_NOTE = 'This recording is a part of the bani or a sung one, so the text does not move with it: scroll yourself, or turn Auto-scroll on.';

export type ReaderAudio = {
  tracks: LibraryTrack[];
  track: LibraryTrack | null; // the one the bar plays
  pick: (id: string) => void;
  mine: boolean; // the shared player has this track loaded
  playing: boolean;
  word: [number, number] | null; // [verse, word] being sung, in the reader's verses
  focus: number; // verse to keep in view while playing, -1 for none
  line: number; // verse lit whole (line-level timings), -1 for none
  tier: Tier | null; // of the loaded timings
  timeOf: (verse: number) => number | null; // where a verse starts in the loaded recording, null without timing
  rough: boolean; // a recording without word timings is playing: the text keeps up with it by its length (roughFollow.ts)
};

type Lit = { word: [number, number] | null; focus: number; line: number };
const NONE: Lit = { word: null, focus: -1, line: -1 };
const sameLit = (a: Lit, b: Lit) => a.focus === b.focus && a.line === b.line && (a.word === b.word || (!!a.word && !!b.word && a.word[0] === b.word[0] && a.word[1] === b.word[1]));

export function useReaderAudio(baniId: number | null, verses: Verse[] | null): ReaderAudio {
  const { on } = useContent();
  // The Library screen, or Bani audio (feat_bani_audio_fix) alone: a bani page plays its recordings either way.
  const { data: online, load } = useBaniTracks((on('library') || on('bani_audio_fix')) && baniId ? baniId : null);
  // Without internet the server's list can't be had: tracks saved for offline with timings for this bani stand in.
  const { saved } = useOffline();
  const tracks = useMemo(() => readerBaniTracks(load, online, saved, baniId ?? 0), [load, baniId, saved, online]);
  const { item, phase, currentTime, duration } = useListen();
  const [picked, setPicked] = useState<string | null>(null);
  // A pick wins; else the track already loaded from the Library; else the first.
  const track = tracks.find((t) => t.id === picked) ?? tracks.find((t) => item?.key === `library:${t.id}`) ?? tracks[0] ?? null;
  const mine = !!track && item?.key === `library:${track.id}`;
  const playing = mine && phase === 'playing';
  // Timings are fetched once this track is in the player, so opening the reader costs no extra data.
  const tm = useWords(mine && track ? track.id : null);
  const match = useMemo(() => (tm && verses?.length ? matchVerses(tm, verses, baniId) : null), [tm, verses, baniId]);

  // The player reports the time every 500 ms; in between it is estimated so the lit word moves on time. The reader
  // only re-renders when the lit word or the verse in view changes.
  const anchor = useRef({ pos: currentTime, at: Date.now() });
  if (anchor.current.pos !== currentTime) anchor.current = { pos: currentTime, at: Date.now() };
  const [lit, setLit] = useState<Lit>(NONE);
  useEffect(() => {
    if (!mine || !tm || !match) { setLit(NONE); return; }
    const step = () => {
      const t = estimateTime(anchor.current.pos, anchor.current.at, Date.now(), playing);
      const next = { word: readerWord(tm, match, t), focus: readerFocus(tm, match, t), line: readerLine(tm, match, t) };
      setLit((cur) => (sameLit(cur, next) ? cur : next));
    };
    step();
    if (!playing) return;
    const id = setInterval(step, TICK_MS);
    return () => clearInterval(id);
  }, [mine, tm, match, playing, currentTime]);

  // A recording without word timings (found by its title, feat_bani_audio_fix): the text keeps the part being read on
  // screen by how far the recording has played. Nothing is lit as "being read": the estimate can be a line or two out.
  // A part of the bani or a sung one (follow: false) only plays: its length says nothing about where the reading is.
  const untimed = !!track && track.timed === false && track.follow !== false;
  const starts = useMemo(() => (untimed && verses?.length ? lineStarts(verses.map((v) => v.gurmukhi)) : null), [untimed, verses]);
  const rough = mine && untimed && !!starts && duration > 0;
  const roughFocus = rough ? roughLine(starts!, currentTime, duration) : -1;
  const timeOf = (verse: number) => (mine && tm && match ? timeOfVerse(tm, match, verse) : rough ? roughTime(starts!, verse, duration) : null);
  return { tracks, track, pick: setPicked, mine, playing, word: lit.word, focus: rough ? roughFocus : lit.focus, line: lit.line, tier: tm?.tier ?? null, timeOf, rough };
}

const clock = (s: number) => { const n = Math.max(0, Math.floor(s)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };

// The bar above Auto-scroll and Save. onPlay runs when the listener starts this track (the reader then follows it).
export function ReaderAudioBar({ audio, onPlay }: { audio: ReaderAudio; onPlay: () => void }) {
  const hideDev = useHideDevNotes();
  const t = useTheme();
  const ct = useChrome();
  const { phase, duration, currentTime, toggle, play, seekTo } = useListen();
  const off = useOffline();
  const { track, tracks, mine } = audio;
  useInlinePlayer(mine && track ? `library:${track.id}` : null);
  // This bar stands in for the mini player here, so it carries the Volume button too (request A).
  const [showVolume, setShowVolume] = React.useState(false);
  // feat_reader_small_player: the whole player takes much of a phone screen, so it folds to one bar; remembered.
  const { on: feature } = useContent();
  const { state, setSetting } = useApp();
  const canFold = feature('reader_small_player');
  const small = canFold && state.settings.smallPlayer;
  if (!track) return null;
  const busy = mine && (phase === 'loading' || phase === 'buffering');
  const on = mine && (phase === 'playing' || busy);
  const failed = mine && phase === 'error';
  const several = tracks.length > 1;
  const name = `${track.title}, ${artistSpoken(track.artist)}`;
  const press = () => {
    if (!on) onPlay();
    if (mine) toggle(); else play(toListenItem(track, off.fileFor(track.id)));
  };

  const bar = { backgroundColor: t.navy, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 6 };
  const playButton = (
    <Pressable
      onPress={press}
      accessibilityRole="button"
      accessibilityLabel={ct(failed ? 'Try playing {name} again' : on ? 'Pause {name}' : 'Play {name}', { name })}
      style={({ pressed }) => ({ width: 48, height: 48, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center', backgroundColor: t.accent, opacity: pressed ? 0.85 : 1 })}
    >
      {busy ? <ActivityIndicator color={t.onAccent} /> : <Ionicons name={failed ? 'refresh' : on ? 'pause' : 'play'} size={24} color={t.onAccent} />}
    </Pressable>
  );
  const fold = canFold ? (
    <Pressable
      onPress={() => { setShowVolume(false); setSetting('smallPlayer', !small); }}
      accessibilityRole="button"
      accessibilityLabel={ct(small ? 'Show the whole player' : 'Make the player smaller')}
      accessibilityState={{ expanded: !small }} aria-expanded={!small}
      style={({ pressed }) => ({ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
    >
      <Ionicons name={small ? 'chevron-up' : 'chevron-down'} size={22} color={t.onNavy} />
    </Pressable>
  ) : null;
  // A Gurmukhi title, singer or credit takes the 1.9 line height (typo), so one-line rows never cut its vowel signs.
  const headline = failed ? ct("Couldn't play. Tap to try again.") : busy ? ct('Loading…') : mine ? ct('Paused at {time}', { time: clock(currentTime) }) : `${ct('Listen along')}${several ? '' : ` · ${track.title}`}`;
  const credits = `${artistLine(track)} · ${track.credit}`;
  const timedNote = ct(track.follow === false ? PLAY_ONLY_NOTE : ROUGH_NOTE);
  const status = failed ? ct("Couldn't play. Tap to try again.") : busy ? ct('Loading…') : mine && !on ? ct('Paused at {time}', { time: clock(currentTime) }) : mine ? clock(currentTime) : ct('Listen along');

  if (small) {
    return (
      <View accessibilityLabel={ct('Listen along')} style={[bar, { flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
        {playButton}
        <Text style={[typo('label', track.title), { flex: 1, color: t.onNavy }]} numberOfLines={1} accessibilityLiveRegion={mine && on ? 'none' : 'polite'}>{`${status} · ${track.title}`}</Text>
        {fold}
      </View>
    );
  }

  return (
    <View accessibilityLabel={ct('Listen along')} style={bar}>
      {several && needsDropdown(tracks.length) ? (
        <View style={{ marginBottom: 8 }}>
          <Dropdown
            label={ct('Recording')}
            value={track.id}
            choices={tracks.map((x) => {
              const twins = tracks.filter((y) => y.artist === x.artist && y.title === x.title);
              return { value: x.id, label: `${artistName(x.artist)} · ${x.title}${twins.length < 2 ? '' : ` · ${twins.indexOf(x) + 1}`}`, detail: twins.length > 1 && x.album && x.album !== x.title ? x.album : twins.length > 1 ? ct('recording {n}', { n: twins.indexOf(x) + 1 }) : undefined };
            })}
            onChange={(id) => audio.pick(id)}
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
                label={`${artistName(x.artist)} · ${x.title}`}
                tail={twins.length < 2 ? '' : ` · ${twins.indexOf(x) + 1}`}
                active={sel}
                onPress={() => audio.pick(x.id)}
                accessibilityLabel={`${ct('Recording: {title}, {artist}', { title: x.title, artist: artistSpoken(x.artist) })}${extra ? `, ${extra}` : x.album && x.album !== x.title ? `, ${x.album}` : ''}`}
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
        <VolumeButton compact open={showVolume} onPress={() => setShowVolume(!showVolume)} />
        {fold}
      </View>
      {showVolume ? <BoundedVolumePanel /> : null}
      <Text style={[typo('small', credits), { color: t.onNavySub, marginTop: 2 }]} numberOfLines={1}>{credits}</Text>
      {track.timed === false ? <Text style={[typo('small', timedNote), { color: t.onNavySub }]}>{timedNote}</Text> : null}
      {(DEBUG && !hideDev) && audio.tier ? <Text style={[typo('small', TIER_NOTE[audio.tier]), { color: t.onNavySub }]}>{TIER_NOTE[audio.tier]}</Text> : null}
      <NitnemAddButton navy track={track} />
    </View>
  );
}
