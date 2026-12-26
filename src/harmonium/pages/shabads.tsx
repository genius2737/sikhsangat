// Shabads in Learn Harmonium (feat_harmonium_shabads): the shabads with harmonium notes worked out from Library
// recordings. Each opens its own page: hear the ragi sing a line, then play it.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Cols, GText, P, radius, Screen, type, typo, useTheme } from '@/ui';
import { Para } from '@/harmonium/Words';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { LearnPhatti } from '@/art';
import { StateNote } from '@/page/parts';
import { useContent } from '@/content';
import { useLook } from '@/learn/hooks';
import { LHeading } from '@/learn/components';
import { HarmoniumGate } from '@/harmonium/components';
import { useFeel, useHarmonium } from '@/harmonium/hooks';
import { useShabads } from '@/harmonium/useShabads';
import { lineCount, linePieceId } from '@/harmonium/shabads';
import { HarmoniumButton } from '@/learn/wayOn';

export default function ShabadsScreen() {
  return <HarmoniumGate><Shabads /></HarmoniumGate>;
}

function Shabads() {
  const ct = useChrome();
  const lang = useChromeLang();
  const t = useTheme();
  const on = useContent().on('harmonium_shabads');
  const { state, lessons, retry } = useShabads();
  const { state: h } = useHarmonium();
  const { x } = useFeel();
  const look = useLook(x);
  const s = x.textScale;
  const title = <Stack.Screen options={{ title: ct('Shabads') }} />;
  if (!on) return <Screen grid>{title}<StateNote art={LearnPhatti} body={ct('Shabads in Learn Harmonium are not switched on.')}><HarmoniumButton /></StateNote></Screen>;
  if (state === 'loading' && !lessons.length) return <Screen grid>{title}<StateNote kind="loading" body={ct('Looking for shabads with notes')} /></Screen>;
  if (!lessons.length) {
    return (
      <Screen grid>
        {title}
        <StateNote art={LearnPhatti} kind={state === 'offline' ? 'offline' : 'empty'}
          body={state === 'offline' ? ct('The shabads cannot be reached right now. Connect to the internet, then tap Try again.') : ct('No shabad has notes yet. They are worked out from Library recordings that have a tune guide, and appear here by themselves.')}
          action={state === 'offline' ? ct('Try again') : undefined} onAction={state === 'offline' ? retry : undefined}><HarmoniumButton /></StateNote>
      </Screen>
    );
  }
  return (
    <Screen grid>
      {title}
      <Para size={15 * s} line={22 * s}>{ct('Each shabad is taught from one real recording in the Library. Hear the ragi sing a line, then play the same notes on the keys.')}</Para>
      <Para muted size={14 * s} line={20 * s} style={{ marginTop: 6 }}>{ct('The app worked these notes out from the ragi\'s singing. A shabad stays marked "to be checked by a teacher" until a teacher has checked it.')}</Para>
      {state === 'offline' ? <P muted style={{ fontSize: 14 * s, marginTop: 6 }}>{ct('Offline: showing the shabads saved on this phone. Hearing the ragi needs the internet.')}</P> : null}
      <LHeading x={x}>{ct(lessons.length === 1 ? '{n} shabad' : '{n} shabads', { n: lessons.length })}</LHeading>
      <View style={{ gap: 12 }}>
        <Cols gap={12} rowGap={12}>
        {lessons.map((l) => {
          const n = lineCount(l);
          const played = l.lines.filter((ln, i) => ln.notation && h.pieces[linePieceId(l.id, i + 1)]?.passed).length;
          const meta = [l.raag ? ct('Raag {name}', { name: (lang === 'pa' && l.raag.pa) || l.raag.en }) : null, l.ragi || null, ct(n === 1 ? '{n} line with notes' : '{n} lines with notes', { n }), played ? ct('{n} played', { n: played }) : null].filter(Boolean).join(' · ');
          const checkedLine = l.checked ? ct('Checked by {name}', { name: l.checkedBy || ct('a teacher') }) : ct('Worked out from a recording, to be checked by a teacher');
          return (
            <Pressable key={l.id} onPress={() => router.push(`/harmonium/shabad?id=${encodeURIComponent(l.id)}`)} accessibilityRole="button"
              accessibilityLabel={`${l.title}. ${meta}. ${l.checked ? ct('Checked by a teacher.') : ct('To be checked by a teacher.')}`}
              style={({ pressed }) => ({ borderRadius: radius.card, borderWidth: look.border || 1, borderColor: look.line, backgroundColor: pressed ? t.sand : t.card, padding: 16, gap: 6, minHeight: 64 })}>
              <GText size={21 * Math.min(s, 1.3)}>{l.title}</GText>
              <Text style={[typo('small', meta, 14 * s, 20 * s), { color: look.sub }]}>{meta}</Text>
              <Text style={[typo('label', checkedLine, 13 * s), { color: t.ink }]}>{checkedLine}</Text>
            </Pressable>
          );
        })}
        </Cols>
      </View>
      <HarmoniumButton />
    </Screen>
  );
}
