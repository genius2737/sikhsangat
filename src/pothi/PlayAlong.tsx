// The kirtan bar under a Shabad: Library tracks attached to it in the dashboard, then ones whose titles match it.
// Plays through the app's one shared player, streamed from the track's own link (or the copy the person saved for
// offline in the Library). While a track with word timings plays, the line being sung is highlighted; without timings
// the Shabad screen offers auto-scroll and tap-a-line instead.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Icon } from '@/art/Icon';
import { typo, type Palette, radius, Pill } from '@/ui';
import { API_URL, useContent } from '@/content';
import { SaveButton } from '@/favourites/FavSheet';
import { saveListen } from '@/favourites/recordings';
import { useListen } from '@/listen/PlayerProvider';
import { useInlinePlayer } from '@/listen/placement';
import { BoundedVolumePanel, VolumeButton } from '@/listen/VolumeControl';
import SeekBar from '@/listen/SeekBar';
import SilentChoice from '@/listen/SilentChoice';
import { useWords } from '@/library/hooks';
import { useOffline } from '@/library/offline';
import { useChrome } from '@/chrome/useChrome';
import { artistName, artistSpoken, toListenItem, type LibraryTrack } from '@/library/logic';
import { estimateTime, matchVerses, readerFocus } from '@/library/wordsync';
import { pickTrack, type PothiShabad, type PothiTrack } from './logic';
import { fetchTracks } from './api';
import { PA } from './strings';
import { usePothiWords } from './usePothiWords';
import { ScrollRow } from '@/ScrollRow';
import { Dropdown } from '@/dropdown/Dropdown';
import { needsDropdown } from '@/dropdown/logic';
import { shortLabel } from '@/scrollRowLogic';

const TICK_MS = 100;

export type PlayAlong = {
  tracks: PothiTrack[]; track: PothiTrack | null; pick: (id: string) => void;
  mine: boolean; playing: boolean;
  synced: boolean; // the playing track has word timings that match this Shabad
  focus: number; // line being sung, -1 for none
  known: boolean; // the server has answered, so an empty list is really empty
};

const asLibrary = (t: PothiTrack): LibraryTrack => ({ id: t.id, title: t.title, artist: t.artist, artistId: '', album: '', heading: '', url: t.url, page: t.page, credit: t.credit, license: t.license, artistGurmukhi: '', artistSource: '', author: '', karaoke: '' });

export function usePlayAlong(shabad: PothiShabad | null): PlayAlong {
  const { on } = useContent();
  const enabled = on('library') && !!API_URL && !!shabad;
  const [tracks, setTracks] = useState<PothiTrack[]>([]);
  const [known, setKnown] = useState(false);
  useEffect(() => {
    setKnown(!enabled && !!shabad);
    if (!enabled || !shabad) { setTracks([]); return; }
    let live = true;
    fetchTracks(shabad).then((t) => { if (live) { setTracks(t); setKnown(true); } }, () => { if (live) setTracks([]); });
    return () => { live = false; };
  }, [enabled, shabad?.id]);

  const { item, phase, currentTime } = useListen();
  const [picked, setPicked] = useState<string | null>(null);
  const track = pickTrack(tracks, picked, item?.key ?? null);
  const mine = !!track && item?.key === `library:${track.id}`;
  const playing = mine && phase === 'playing';
  // Timings are asked for only once the track is in the player and the server says it has them.
  const tm = useWords(mine && track?.words ? track.id : null);
  const match = useMemo(() => (tm && shabad ? matchVerses(tm, shabad.lines) : null), [tm, shabad]);
  const synced = !!match && match.matched > 0;

  const anchor = useRef({ pos: currentTime, at: Date.now() });
  if (anchor.current.pos !== currentTime) anchor.current = { pos: currentTime, at: Date.now() };
  const [focus, setFocus] = useState(-1);
  useEffect(() => {
    if (!mine || !tm || !match || !synced) { setFocus(-1); return; }
    const step = () => setFocus(readerFocus(tm, match, estimateTime(anchor.current.pos, anchor.current.at, Date.now(), playing)));
    step();
    if (!playing) return;
    const id = setInterval(step, TICK_MS);
    return () => clearInterval(id);
  }, [mine, tm, match, synced, playing, currentTime]);

  return { tracks, track, pick: setPicked, mine, playing, synced, focus, known };
}

const clock = (s: number) => { const n = Math.max(0, Math.floor(s)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };

export function KirtanBar({ pa, t, onPlay }: { pa: PlayAlong; t: Palette; onPlay: () => void }) {
  const { phase, duration, currentTime, toggle, play, seekTo, silent } = useListen();
  const off = useOffline();
  const ct = useChrome();
  const { S, lang } = usePothiWords();
  const singer = (name: string) => (name ? artistName(name) : ct(artistName('')));
  // "Source: SikhLive.com": the site's name stays as it is, the word before it is in the app language.
  const { track, tracks, mine } = pa;
  useInlinePlayer(mine && track ? `library:${track.id}` : null);
  // This bar stands in for the mini player here, so it carries the Volume button too (request A).
  const [showVolume, setShowVolume] = React.useState(false);
  if (!track) return null;
  const busy = mine && (phase === 'loading' || phase === 'buffering');
  const on = mine && (phase === 'playing' || busy);
  const failed = mine && phase === 'error';
  const press = () => {
    if (!on) onPlay();
    if (mine) toggle(); else play(toListenItem(asLibrary(track), off.fileFor(track.id)));
  };
  // The buttons of the row show about 20 letters of a name; names longer than that get the drop-down, which shows them whole.
  const nameOf = (x: PothiTrack) => `${x.title} · ${singer(x.artist)}`;
  const inBox = needsDropdown(tracks.length) || tracks.some((x) => shortLabel(nameOf(x)) !== nameOf(x));
  return (
    <View accessibilityLabel={S.listen} style={{ backgroundColor: t.navy, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 6 }}>
      {tracks.length > 1 && inBox ? (
        <View style={{ marginBottom: 8 }}>
          <Dropdown
            label={S.recording}
            value={track.id}
            choices={tracks.map((x) => ({ value: x.id, label: `${nameOf(x)}${x.attached ? '' : ` · ${S.suggested}`}` }))}
            onChange={(id) => pa.pick(id)}
          />
        </View>
      ) : tracks.length > 1 ? (
        <ScrollRow compact navy contentContainerStyle={{ gap: 8, paddingBottom: 6 }}>
          {tracks.map((x) => {
            const sel = x.id === track.id;
            return (
              <Pill
                key={x.id}
                label={`${x.title} · ${singer(x.artist)}`} // the name of the recording first: two by one singer read alike
                tail={x.attached ? '' : ` · ${S.suggested}`}
                active={sel}
                onPress={() => pa.pick(x.id)}
                accessibilityLabel={`${x.attached ? '' : `${S.suggested}: `}${x.title}, ${artistSpoken(x.artist, ct)}`}
              />
            );
          })}
        </ScrollRow>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Pressable
          onPress={press}
          accessibilityRole="button"
          accessibilityLabel={failed ? S.playAgain(track.title) : on ? S.pause(track.title) : S.play(track.title)}
          style={({ pressed }) => ({ width: 48, height: 48, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center', backgroundColor: t.accent, opacity: pressed ? 0.85 : 1 })}
        >
          {busy ? <ActivityIndicator color={t.onAccent} /> : <Icon name={failed ? 'refresh' : on ? 'pause' : 'play'} size={24} color={t.onAccent} />}
        </Pressable>
        <View style={{ flex: 1, marginTop: mine && duration > 0 ? -12 : 0 }}>
          {mine && duration > 0 ? (
            <SeekBar currentTime={currentTime} duration={duration} onSeek={seekTo} />
          ) : (
            <Text style={[typo('label', S.listen), { color: t.onNavy }]} numberOfLines={2} accessibilityLiveRegion="polite">
              {failed ? S.playFail : busy ? S.opening : mine ? `${S.paused} ${clock(currentTime)}` : `${S.listen}${lang === 'en' ? ` (${PA.listen})` : ''} · ${track.title}`}
            </Text>
          )}
        </View>
        <SaveButton onNavy item={saveListen(toListenItem(asLibrary(track)), API_URL)} />
        {mine && silent.step ? null : <VolumeButton compact open={showVolume} onPress={() => setShowVolume(!showVolume)} />}
      </View>
      {showVolume && !(mine && silent.step) ? <BoundedVolumePanel /> : null}
      {mine ? <SilentChoice navy style={{ marginVertical: 6 }} /> : null}
      <Text style={[typo('small', S.listen), { color: t.onNavySub, marginTop: 2 }]} numberOfLines={2}>
        {track.attached ? '' : `${S.suggestedHelp} `}{singer(track.artist)}{mine ? ` · ${track.title}` : ''}{pa.synced ? ` · ${S.follows}` : ''}
      </Text>
    </View>
  );
}
