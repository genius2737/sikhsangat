// Sehaj Paath - Giani Mehnga Singh (feat_sehaj): one entry's row, and the entries that read one Ang.
// No audio is held or played: a tap reads the Ang text here, or the track's SikhNet page inside the app (openLink).
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { ListGroup, MIN_TOUCH, Pill, type, useTheme } from '@/ui';
import { openLink } from '@/links/open';
import data from '@/data/seed/sehaj_mehnga.json';
import { LICENCE, TEXT, TITLE, actionOf, angHref, angLabel, buttonText, cleanTracks, sharedAngs, tracksForAng, type Track } from './logic';

export const TRACKS = cleanTracks(data);

export function TrackRow({ track, onAng }: { track: Track; onAng?: () => void }) {
  const t = useTheme();
  const shared = sharedAngs(TRACKS, track);
  const detail = [angLabel(track), track.duration, track.timing].join(' · ');
  const plays = actionOf(track) === 'embed';
  return (
    <View style={{ paddingHorizontal: 16, paddingVertical: 10, gap: 8 }}>
      <Pressable
        onPress={onAng || (() => router.push(angHref(track) as Href))}
        accessibilityRole="button"
        accessibilityLabel={`${track.original_name}. ${detail}. Read Ang ${track.angFrom}`}
        style={({ pressed }) => ({ minHeight: MIN_TOUCH, justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}
      >
        <Text style={[type.label, { color: t.ink, fontSize: 16 }]}>{track.original_name}</Text>
        <Text style={[type.small, { color: t.sub }]}>{detail}</Text>
        {shared.length ? <Text style={[type.small, { color: t.sub }]}>{`Also in another recording: Ang ${shared.join(' and ')}`}</Text> : null}
      </Pressable>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
        <Pill label={buttonText(track)} icon={plays ? 'play-circle-outline' : 'document-text-outline'}
          accessibilityLabel={`${buttonText(track)}: ${track.original_name}, SikhNet`}
          onPress={() => { openLink(track.page, { title: track.original_name, source: 'SikhNet' }); }} />
        {plays ? null : <Text style={[type.small, { color: t.sub }]}>{TEXT.cannot}</Text>}
      </View>
    </View>
  );
}

// Under an Ang's heading in the reader: the recording that reads it, or both on a shared boundary Ang. Folded behind
// one button, so the Gurbani stays at the top of the page.
export function SehajForAng({ ang, onGo }: { ang: number; onGo: (ang: number) => void }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const tracks = tracksForAng(TRACKS, ang);
  if (!tracks.length) return null;
  const label = `Sehaj Paath: ${tracks.length === 1 ? '1 recording' : `${tracks.length} recordings`} of this Ang`;
  return (
    <View style={{ marginBottom: 18, gap: 8 }}>
      <View style={{ flexDirection: 'row' }}>
        <Pill label={label} icon={open ? 'chevron-up' : 'chevron-down'} accessibilityLabel={`${label}, ${TITLE}. ${open ? 'Hide' : 'Show'}`} onPress={() => setOpen(!open)} />
      </View>
      {open ? (
        <>
          <Text accessibilityRole="header" style={[type.overline, { color: t.sub }]}>{TITLE}</Text>
          <ListGroup>{tracks.map((x) => <TrackRow key={x.no} track={x} onAng={() => onGo(x.angFrom)} />)}</ListGroup>
          <Text style={[type.small, { color: t.sub }]}>{LICENCE}</Text>
        </>
      ) : null}
    </View>
  );
}
