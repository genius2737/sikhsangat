import React from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Cols, fonts, GURMUKHI_LINE, P, Screen, type, typo, useTheme } from '@/ui';
import { useLook } from '@/learn/hooks';
import { LHeading } from '@/learn/components';
import { HarmoniumGate } from '@/harmonium/components';
import { COURSE_MORE, GLOSSARY, PA_REVIEW, SWARA_PA } from '@/harmonium/course';
import { useCourse, useFeel } from '@/harmonium/hooks';
import { big, termPa } from '@/harmonium/tutor';
import { useSur } from '@/harmonium/useSay';
import { useLesson } from '@/harmonium/useLesson';
import { DEBUG } from '@/debug';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';
import { useChrome } from '@/chrome/useChrome';
import { HarmoniumButton } from '@/learn/wayOn';

// Every word Start here uses, in plain English, in the order a learner meets them.
export default function GlossaryScreen() {
  return <HarmoniumGate><Glossary /></HarmoniumGate>;
}

function Glossary() {
  const hideDev = useHideDevNotes();
  const ct = useChrome();
  const L = useLesson();
  const sur = useSur();
  const t = useTheme();
  const { x } = useFeel();
  const look = useLook(x);
  // The words of H11 to H13 show only when those chapters do (feat_harmonium_course_v2).
  const { more } = useCourse();
  const later = new Set(COURSE_MORE.flatMap((st) => st.words));
  const words = more ? GLOSSARY : GLOSSARY.filter((g) => !later.has(g.id));
  return (
    <Screen grid>
      <Stack.Screen options={{ title: ct('Words in plain English') }} />
      <P style={typo('body', ct('Every music word used in Start here, in the order you meet it.'), big(x, 18), big(x, 26))}>{ct('Every music word used in Start here, in the order you meet it.')}</P>
      <View>
        <Cols gap={24}>
        {words.map((g) => {
          const term = L.line(g.term), plain = L.line(g.plain), pa = termPa(g, term);
          return (
          <View key={g.id} accessible style={{ paddingVertical: 12, borderTopWidth: 1, borderColor: look.line }}>
            <Text style={[pa ? { ...typo('bodyStrong', term, big(x, 19)), lineHeight: GURMUKHI_LINE(big(x, 19)) } : typo('bodyStrong', term, big(x, 19)), { color: t.ink }]}>
              {term}{pa ? <Text style={{ fontFamily: fonts.gurmukhi }}>{`  ${pa}`}</Text> : null}
            </Text>
            <Text style={[typo('body', plain, big(x, 17), big(x, 25)), { color: t.ink }]}>{plain}</Text>
          </View>
          );
        })}
        </Cols>
      </View>
      <LHeading x={x}>{ct('The seven notes')}</LHeading>
      <View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
          {Object.entries(SWARA_PA).map(([en, pa]) => (
            <View key={en} accessible accessibilityLabel={sur(en)} style={{ alignItems: 'center', minWidth: 52 }}>
              {/* The name in the app's language; in English its Gurmukhi stands under it. */}
              <Text style={[typo('bodyStrong', sur(en), big(x, sur(en) === en ? 20 : 22)), { color: t.ink }]}>{sur(en)}</Text>
              {sur(en) === en ? <Text style={{ fontFamily: fonts.gurmukhi, color: t.ink, fontSize: big(x, 22), lineHeight: GURMUKHI_LINE(big(x, 22)) }}>{pa}</Text> : null}
              <Text style={[type.small, { color: look.sub, fontSize: big(x, 13) }]}>{en[0]}</Text>
            </View>
          ))}
        </View>
      </View>
      {(DEBUG && !hideDev) ? <P muted style={{ fontSize: big(x, 14) }}>{`Punjabi words: ${PA_REVIEW} by a Punjabi speaker.`}</P> : null}
      <HarmoniumButton />
    </Screen>
  );
}
