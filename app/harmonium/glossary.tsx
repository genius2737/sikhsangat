import React from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { fonts, GURMUKHI_LINE, P, Screen, type, useTheme } from '@/ui';
import { useLook } from '@/learn/hooks';
import { LHeading } from '@/learn/components';
import { HarmoniumGate } from '@/harmonium/components';
import { COURSE_MORE, GLOSSARY, PA_REVIEW, SWARA_PA } from '@/harmonium/course';
import { useCourse, useFeel } from '@/harmonium/hooks';
import { big } from '@/harmonium/tutor';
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
  const t = useTheme();
  const { x } = useFeel();
  const look = useLook(x);
  // The words of H11 to H13 show only when those chapters do (feat_harmonium_course_v2).
  const { more } = useCourse();
  const later = new Set(COURSE_MORE.flatMap((st) => st.words));
  const words = more ? GLOSSARY : GLOSSARY.filter((g) => !later.has(g.id));
  return (
    <Screen wide>
      <Stack.Screen options={{ title: ct('Words in plain English') }} />
      <P style={{ fontSize: big(x, 18), lineHeight: big(x, 26) }}>{ct('Every music word used in Start here, in the order you meet it.')}</P>
      <View>
        {words.map((g, i) => (
          <View key={g.id} accessible style={{ paddingVertical: 12, borderTopWidth: 1, borderColor: look.line }}>
            <Text style={[type.bodyStrong, { color: t.ink, fontSize: big(x, 19) }]}>
              {g.term}{g.pa ? <Text style={{ fontFamily: fonts.gurmukhi }}>{`  ${g.pa}`}</Text> : null}
            </Text>
            <Text style={[type.body, { color: t.ink, fontSize: big(x, 17), lineHeight: big(x, 25) }]}>{g.plain}</Text>
          </View>
        ))}
      </View>
      <LHeading x={x}>{ct('The seven notes')}</LHeading>
      <View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
          {Object.entries(SWARA_PA).map(([en, pa]) => (
            <View key={en} accessible accessibilityLabel={en} style={{ alignItems: 'center', minWidth: 52 }}>
              <Text style={[type.bodyStrong, { color: t.ink, fontSize: big(x, 20) }]}>{en}</Text>
              <Text style={{ fontFamily: fonts.gurmukhi, color: t.ink, fontSize: big(x, 22), lineHeight: GURMUKHI_LINE(big(x, 22)) }}>{pa}</Text>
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
