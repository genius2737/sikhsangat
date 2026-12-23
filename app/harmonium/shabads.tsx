// Shabads in Learn Harmonium (feat_harmonium_shabads): the shabads with harmonium notes worked out from Library
// recordings. Each opens its own page: hear the ragi sing a line, then play it.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { GText, P, radius, Screen, type, useTheme } from '@/ui';
import { LearnPhatti } from '@/art';
import { StateNote } from '@/page/parts';
import { useContent } from '@/content';
import { useLook } from '@/learn/hooks';
import { LHeading } from '@/learn/components';
import { HarmoniumGate } from '@/harmonium/components';
import { useFeel, useHarmonium } from '@/harmonium/hooks';
import { useShabads } from '@/harmonium/useShabads';
import { lineCount, linePieceId } from '@/harmonium/shabads';

export default function ShabadsScreen() {
  return <HarmoniumGate><Shabads /></HarmoniumGate>;
}

function Shabads() {
  const t = useTheme();
  const on = useContent().on('harmonium_shabads');
  const { state, lessons, retry } = useShabads();
  const { state: h } = useHarmonium();
  const { x } = useFeel();
  const look = useLook(x);
  const s = x.textScale;
  const title = <Stack.Screen options={{ title: 'Shabads' }} />;
  if (!on) return <Screen wide>{title}<StateNote art={LearnPhatti} body="Shabads in Learn Harmonium are not switched on." /></Screen>;
  if (state === 'loading' && !lessons.length) return <Screen wide>{title}<StateNote kind="loading" body="Looking for shabads with notes" /></Screen>;
  if (!lessons.length) {
    return (
      <Screen wide>
        {title}
        <StateNote art={LearnPhatti} kind={state === 'offline' ? 'offline' : 'empty'}
          body={state === 'offline' ? 'The shabads cannot be reached right now. Connect to the internet, then tap Try again.' : 'No shabad has notes yet. They are worked out from Library recordings that have a tune guide, and appear here by themselves.'}
          action={state === 'offline' ? 'Try again' : undefined} onAction={state === 'offline' ? retry : undefined} />
      </Screen>
    );
  }
  return (
    <Screen wide>
      {title}
      <P style={{ fontSize: 15 * s, lineHeight: 22 * s }}>Each shabad is taught from one real recording in the Library. Hear the ragi sing a line, then play the same notes on the keys.</P>
      <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s, marginTop: 6 }}>The app worked these notes out from the ragi's singing. A shabad stays marked "to be checked by a teacher" until a teacher has checked it.</P>
      {state === 'offline' ? <P muted style={{ fontSize: 14 * s, marginTop: 6 }}>Offline: showing the shabads saved on this phone. Hearing the ragi needs the internet.</P> : null}
      <LHeading x={x}>{`${lessons.length} shabad${lessons.length === 1 ? '' : 's'}`}</LHeading>
      <View style={{ gap: 12 }}>
        {lessons.map((l) => {
          const n = lineCount(l);
          const played = l.lines.filter((ln, i) => ln.notation && h.pieces[linePieceId(l.id, i + 1)]?.passed).length;
          const meta = [l.raag ? `Raag ${l.raag.en}` : null, l.ragi || null, `${n} line${n === 1 ? '' : 's'} with notes`, played ? `${played} played` : null].filter(Boolean).join(' · ');
          return (
            <Pressable key={l.id} onPress={() => router.push(`/harmonium/shabad?id=${encodeURIComponent(l.id)}`)} accessibilityRole="button"
              accessibilityLabel={`${l.title}. ${meta}. ${l.checked ? 'Checked by a teacher.' : 'To be checked by a teacher.'}`}
              style={({ pressed }) => ({ borderRadius: radius.card, borderWidth: look.border || 1, borderColor: look.line, backgroundColor: pressed ? t.sand : t.card, padding: 16, gap: 6, minHeight: 64 })}>
              <GText size={21 * Math.min(s, 1.3)}>{l.title}</GText>
              <Text style={[type.small, { color: look.sub, fontSize: 14 * s, lineHeight: 20 * s }]}>{meta}</Text>
              <Text style={[type.label, { color: t.ink, fontSize: 13 * s }]}>{l.checked ? `Checked by ${l.checkedBy || 'a teacher'}` : 'Worked out from a recording, to be checked by a teacher'}</Text>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}
