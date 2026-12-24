// One shabad in Learn Harmonium (feat_harmonium_shabads): its lines with the notes the app worked out from one Library
// recording. For each line: hear the ragi sing it (that recording, from the line's start to its end), then practise it
// on the keys in the play screen. Says plainly where the notes come from and whether a teacher has checked them.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, GText, P, radius, Screen, type, typo, useTheme } from '@/ui';
import { Para } from '@/harmonium/Words';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { Icon } from '@/art/Icon';
import { LearnPhatti } from '@/art';
import { StateNote } from '@/page/parts';
import { useLook } from '@/learn/hooks';
import { LHeading } from '@/learn/components';
import { HarmoniumGate, NotationView } from '@/harmonium/components';
import { useFeel, useHarmonium } from '@/harmonium/hooks';
import { useShabads } from '@/harmonium/useShabads';
import { useClip } from '@/harmonium/clip';
import { useHarmSay, usePitch, useSur } from '@/harmonium/useSay';
import { checkNote, linePieceId, shabadPiece, wholePieceId, type ShabadLesson } from '@/harmonium/shabads';
import { parseSargam, SA_OPTIONS } from '@/harmonium/logic';
import { HarmoniumButton } from '@/learn/wayOn';

export default function ShabadScreen() {
  return <HarmoniumGate><Shabad /></HarmoniumGate>;
}

function Shabad() {
  const ct = useChrome();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, lessons } = useShabads();
  const lesson = lessons.find((l) => l.id === id);
  if (!lesson) {
    return (
      <Screen wide>
        <Stack.Screen options={{ title: ct('Shabad') }} />
        {state === 'loading' ? <StateNote kind="loading" body={ct('Opening the shabad')} /> : <StateNote art={LearnPhatti} body={ct('This shabad is not available any more.')} action={ct('All shabads')} onAction={() => router.replace('/harmonium/shabads')} />}
      </Screen>
    );
  }
  return <Lesson key={lesson.id} l={lesson} offline={state === 'offline'} />;
}

function Lesson({ l, offline }: { l: ShabadLesson; offline: boolean }) {
  const lang = useChromeLang();
  const pitch = usePitch();
  const sur = useSur();
  const ct = useChrome();
  const say = useHarmSay();
  const t = useTheme();
  const { state, settings } = useHarmonium();
  const { x } = useFeel();
  const look = useLook(x);
  const clip = useClip();
  const s = x.textScale;
  const mine = SA_OPTIONS.find((o) => o.shift === state.settings.shift);
  const ragiSa = SA_OPTIONS.find((o) => o.shift === l.sa.shift);
  const same = state.settings.shift === l.sa.shift;
  const metaLine = [l.raag ? ct('Raag {name}', { name: (lang === 'pa' && l.raag.pa) || l.raag.en }) : null, l.ragi ? ct('Sung by {name}', { name: l.ragi }) : null, l.sungBy > 1 ? ct('{n} recordings in the Library', { n: l.sungBy }) : null, ct('{n} beats a minute', { n: l.bpm })].filter(Boolean).join(' · ');
  return (
    <Screen wide>
      <Stack.Screen options={{ title: ct('Shabad') }} />
      <GText size={24 * Math.min(s, 1.3)}>{l.title}</GText>
      <Text style={[typo('small', metaLine, 14 * s, 20 * s), { color: look.sub, marginTop: 4 }]}>
        {metaLine}
      </Text>

      <View style={{ backgroundColor: l.checked ? t.mint : t.sand, borderRadius: radius.card, padding: 14, marginTop: 12, flexDirection: 'row', gap: 10 }}>
        <Icon name={l.checked ? 'checkmark-circle' : 'information-circle'} size={22} color={t.ink} />
        <Para size={15 * s} line={22 * s} style={{ flex: 1 }}>{say(checkNote(l))}</Para>
      </View>

      <LHeading x={x}>{sur('Sa')}</LHeading>
      <Para size={15 * s} line={22 * s}>
        {`${ct("In this recording the ragi's Sa is about {sa}.", { sa: ragiSa ? pitch(ragiSa.spoken) : l.sa.name })} `}
        {same ? ct('Your harmonium is set to the same Sa, so the keys fit the recording (a ragi tunes by ear, so it can sit a little between two keys).') : ct("Your harmonium's Sa is {sa}. The fingering is the same either way; set it to the ragi's Sa to play along with the recording.", { sa: pitch(mine?.spoken ?? 'C') })}
      </Para>
      {!same ? <Button title={ct('Set my Sa to {name}', { name: ragiSa?.name ?? l.sa.name })} tone="ghost" icon="musical-note" onPress={() => settings({ shift: l.sa.shift })} style={{ marginTop: 8 }} /> : null}

      {shabadPiece([l], wholePieceId(l.id)) ? <View style={{ marginTop: 16 }}>
        <Button title={ct('Practise the whole shabad')} tone="accent" icon="musical-notes" onPress={() => { clip.stop(); router.push(`/harmonium/play?id=${encodeURIComponent(wholePieceId(l.id))}`); }} />
      </View> : null}

      <LHeading x={x}>{ct('Line by line')}</LHeading>
      <Para muted size={14 * s} line={20 * s}>{ct('Hear the ragi sing a line, then practise it. The rahao is the line the ragi comes back to.')}</Para>
      {offline ? <P muted style={{ fontSize: 14 * s, marginTop: 4 }}>{ct('Offline: hearing the ragi needs the internet. Practising works offline.')}</P> : null}
      <View style={{ gap: 12, marginTop: 10 }}>
        {l.lines.map((ln, i) => {
          const key = `${l.id}:${i}`;
          const pid = linePieceId(l.id, i + 1);
          const done = state.pieces[pid]?.passed;
          const hearing = clip.playing === key, loading = clip.loading === key;
          const canHear = ln.start != null && ln.end != null && !offline;
          const lineHead = [ct('Line {n}', { n: i + 1 }), ln.rahao ? ct('rahao') : null, done ? ct('played through') : null].filter(Boolean).join(' · ');
          return (
            <View key={ln.lineId} style={{ borderRadius: radius.card, borderWidth: look.border || 1, borderColor: look.line, backgroundColor: t.card, padding: 14, gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={[typo('label', lineHead, 13 * s), { color: look.sub, flex: 1 }]}>{lineHead}</Text>
                {done ? <Icon name="checkmark-circle" size={20} color={t.ink} accessibilityLabel={ct('Played through')} /> : null}
              </View>
              <GText size={20 * Math.min(s, 1.3)}>{ln.gur}</GText>
              {ln.notation ? (
                <>
                  <NotationView events={parseSargam(ln.notation).events} at={-1} x={x} />
                  {!ln.sure ? <Para muted size={13 * s} line={19 * s}>{ct('The ragi sings this line a little differently each time, so these notes are less sure.')}</Para> : null}
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                    {canHear ? (
                      <Button title={hearing ? ct('Stop') : loading ? ct('Loading the recording') : ct('Hear the ragi')} tone="ghost" icon={hearing ? 'stop' : 'play'}
                        accessibilityLabel={hearing ? ct('Stop line {n}', { n: i + 1 }) : ct('Hear the ragi sing line {n}', { n: i + 1 })}
                        onPress={() => (hearing || loading ? clip.stop() : clip.play(key, l.audioUrl, ln.start!, ln.end!))} />
                    ) : null}
                    <Button title={ct('Practise this line')} icon="musical-notes" accessibilityLabel={ct('Practise line {n}', { n: i + 1 })}
                      onPress={() => { clip.stop(); router.push(`/harmonium/play?id=${encodeURIComponent(pid)}`); }} />
                  </View>
                  {clip.failed === key ? <P style={{ fontSize: 14 * s }}>{ct('The recording could not be played just now. Check the internet and try again.')}</P> : null}
                </>
              ) : (
                <Para muted size={14 * s} line={20 * s}>{ct('No notes for this line: the singing was not clear enough in this recording to work them out.')}</Para>
              )}
            </View>
          );
        })}
      </View>
      {l.credit ? <P muted style={{ fontSize: 13 * s, marginTop: 16 }}>{ct('Recording: {credit}', { credit: l.credit })}</P> : null}
      <Pressable onPress={() => router.push('/harmonium/key')} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center', marginTop: 8 }}>
        <Text style={[typo('label', ct('How the notes are written'), 14 * s), { color: t.ink }]}>{ct('How the notes are written')}</Text>
      </Pressable>
      <HarmoniumButton />
    </Screen>
  );
}
