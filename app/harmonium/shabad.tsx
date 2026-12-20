// One shabad in Learn Harmonium (feat_harmonium_shabads): its lines with the notes the app worked out from one Library
// recording. For each line: hear the ragi sing it (that recording, from the line's start to its end), then practise it
// on the keys in the play screen. Says plainly where the notes come from and whether a teacher has checked them.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, GText, P, radius, Screen, type, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { LearnPhatti } from '@/art';
import { StateNote } from '@/page/parts';
import { useLook } from '@/learn/hooks';
import { LHeading } from '@/learn/components';
import { HarmoniumGate, NotationView } from '@/harmonium/components';
import { useFeel, useHarmonium } from '@/harmonium/hooks';
import { useShabads } from '@/harmonium/useShabads';
import { useClip } from '@/harmonium/clip';
import { checkNote, linePieceId, shabadPiece, wholePieceId, type ShabadLesson } from '@/harmonium/shabads';
import { parseSargam, SA_OPTIONS } from '@/harmonium/logic';

export default function ShabadScreen() {
  return <HarmoniumGate><Shabad /></HarmoniumGate>;
}

function Shabad() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, lessons } = useShabads();
  const lesson = lessons.find((l) => l.id === id);
  if (!lesson) {
    return (
      <Screen wide>
        <Stack.Screen options={{ title: 'Shabad' }} />
        {state === 'loading' ? <StateNote kind="loading" body="Opening the shabad" /> : <StateNote art={LearnPhatti} body="This shabad is not available any more." action="All shabads" onAction={() => router.replace('/harmonium/shabads')} />}
      </Screen>
    );
  }
  return <Lesson key={lesson.id} l={lesson} offline={state === 'offline'} />;
}

function Lesson({ l, offline }: { l: ShabadLesson; offline: boolean }) {
  const t = useTheme();
  const { state, settings } = useHarmonium();
  const { x } = useFeel();
  const look = useLook(x);
  const clip = useClip();
  const s = x.textScale;
  const mine = SA_OPTIONS.find((o) => o.shift === state.settings.shift);
  const ragiSa = SA_OPTIONS.find((o) => o.shift === l.sa.shift);
  const same = state.settings.shift === l.sa.shift;
  return (
    <Screen wide>
      <Stack.Screen options={{ title: 'Shabad' }} />
      <GText size={24 * Math.min(s, 1.3)}>{l.title}</GText>
      <Text style={[type.small, { color: look.sub, fontSize: 14 * s, lineHeight: 20 * s, marginTop: 4 }]}>
        {[l.raag ? `Raag ${l.raag.en}` : null, l.ragi ? `Sung by ${l.ragi}` : null, l.sungBy > 1 ? `${l.sungBy} recordings in the Library` : null, `${l.bpm} beats a minute`].filter(Boolean).join(' · ')}
      </Text>

      <View style={{ backgroundColor: l.checked ? t.mint : t.sand, borderRadius: radius.card, padding: 14, marginTop: 12, flexDirection: 'row', gap: 10 }}>
        <Icon name={l.checked ? 'checkmark-circle' : 'information-circle'} size={22} color={t.ink} />
        <P style={{ flex: 1, fontSize: 15 * s, lineHeight: 22 * s }}>{checkNote(l)}</P>
      </View>

      <LHeading x={x}>Sa</LHeading>
      <P style={{ fontSize: 15 * s, lineHeight: 22 * s }}>
        {`In this recording the ragi's Sa is about ${ragiSa?.spoken ?? l.sa.name}. `}
        {same ? 'Your harmonium is set to the same Sa, so the keys fit the recording (a ragi tunes by ear, so it can sit a little between two keys).' : `Your harmonium's Sa is ${mine?.spoken ?? 'C'}. The fingering is the same either way; set it to the ragi's Sa to play along with the recording.`}
      </P>
      {!same ? <Button title={`Set my Sa to ${ragiSa?.name ?? l.sa.name}`} tone="ghost" icon="musical-note" onPress={() => settings({ shift: l.sa.shift })} style={{ marginTop: 8 }} /> : null}

      {shabadPiece([l], wholePieceId(l.id)) ? <View style={{ marginTop: 16 }}>
        <Button title="Practise the whole shabad" tone="accent" icon="musical-notes" onPress={() => { clip.stop(); router.push(`/harmonium/play?id=${encodeURIComponent(wholePieceId(l.id))}`); }} />
      </View> : null}

      <LHeading x={x}>Line by line</LHeading>
      <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s }}>Hear the ragi sing a line, then practise it. The rahao is the line the ragi comes back to.</P>
      {offline ? <P muted style={{ fontSize: 14 * s, marginTop: 4 }}>Offline: hearing the ragi needs the internet. Practising works offline.</P> : null}
      <View style={{ gap: 12, marginTop: 10 }}>
        {l.lines.map((ln, i) => {
          const key = `${l.id}:${i}`;
          const pid = linePieceId(l.id, i + 1);
          const done = state.pieces[pid]?.passed;
          const hearing = clip.playing === key, loading = clip.loading === key;
          const canHear = ln.start != null && ln.end != null && !offline;
          return (
            <View key={ln.lineId} style={{ borderRadius: radius.card, borderWidth: look.border || 1, borderColor: look.line, backgroundColor: t.card, padding: 14, gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={[type.label, { color: look.sub, fontSize: 13 * s, flex: 1 }]}>{`Line ${i + 1}${ln.rahao ? ' · rahao' : ''}${done ? ' · played through' : ''}`}</Text>
                {done ? <Icon name="checkmark-circle" size={20} color={t.ink} accessibilityLabel="Played through" /> : null}
              </View>
              <GText size={20 * Math.min(s, 1.3)}>{ln.gur}</GText>
              {ln.notation ? (
                <>
                  <NotationView events={parseSargam(ln.notation).events} at={-1} x={x} />
                  {!ln.sure ? <P muted style={{ fontSize: 13 * s, lineHeight: 19 * s }}>The ragi sings this line a little differently each time, so these notes are less sure.</P> : null}
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                    {canHear ? (
                      <Button title={hearing ? 'Stop' : loading ? 'Loading the recording' : 'Hear the ragi'} tone="ghost" icon={hearing ? 'stop' : 'play'}
                        accessibilityLabel={hearing ? `Stop line ${i + 1}` : `Hear the ragi sing line ${i + 1}`}
                        onPress={() => (hearing || loading ? clip.stop() : clip.play(key, l.audioUrl, ln.start!, ln.end!))} />
                    ) : null}
                    <Button title="Practise this line" icon="musical-notes" accessibilityLabel={`Practise line ${i + 1}`}
                      onPress={() => { clip.stop(); router.push(`/harmonium/play?id=${encodeURIComponent(pid)}`); }} />
                  </View>
                  {clip.failed === key ? <P style={{ fontSize: 14 * s }}>The recording could not be played just now. Check the internet and try again.</P> : null}
                </>
              ) : (
                <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s }}>No notes for this line: the singing was not clear enough in this recording to work them out.</P>
              )}
            </View>
          );
        })}
      </View>
      {l.credit ? <P muted style={{ fontSize: 13 * s, marginTop: 16 }}>{`Recording: ${l.credit}`}</P> : null}
      <Pressable onPress={() => router.push('/harmonium/key')} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center', marginTop: 8 }}>
        <Text style={[type.label, { color: t.ink, fontSize: 14 * s }]}>How the notes are written</Text>
      </Pressable>
    </Screen>
  );
}
