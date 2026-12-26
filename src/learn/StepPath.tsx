// The steps of the course as a path: one thread through the step marks. The Learn home shows one part at a time, and the
// page with all the steps shows every part under its name. Any step can be opened; a passed one only carries a tick.
import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { fonts, GURMUKHI_LINE, typo } from '@/ui';
import { useChrome, useSaid } from '@/chrome/useChrome';
import type { StepSpec } from '@/data/course';
import { PathStep } from './components';
import { useLook } from './hooks';
import type { Experience } from './logic';

export function StepPath({ steps, show, passed, now, x }: { steps: StepSpec[]; show: number[]; passed: readonly string[]; now: number | null; x: Experience }) {
  const ct = useChrome();
  const say = useSaid('learn');
  const look = useLook(x);
  const s = x.textScale;
  return (
    <View accessibilityRole="list">
      {show.map((i, k) => {
        const st = steps[i];
        const done = passed.includes(st.id);
        const title = say(st.title), summary = say(st.summary);
        return (
          <PathStep
            key={st.id}
            x={x}
            n={i + 1}
            title={`${i + 1}. ${title}`}
            done={done}
            open
            current={i === now}
            first={k === 0}
            last={k === show.length - 1}
            onPress={() => router.push(`/learn/step?n=${i}`)}
            label={`${ct('Step {n}, {title}.', { n: i + 1, title })} ${done ? ct('Passed.') : ct('Open.')} ${summary}`}
          >
            {st.gurmukhi && !title.includes(st.gurmukhi) ? <Text style={{ fontFamily: fonts.gurmukhi, color: look.sub, fontSize: 18 * s, lineHeight: GURMUKHI_LINE(18 * s) }}>{st.gurmukhi}</Text> : null}
            <Text style={[typo('small', summary, 14 * s, 20 * s), { color: look.sub }]}>{summary}</Text>
          </PathStep>
        );
      })}
    </View>
  );
}
