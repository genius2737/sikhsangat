// Amritvela routine (feat_amritvela_routine): the card on the Amritvela screen and on Home in the morning. It names the
// routine's steps, says how many are done today, and starts or resumes the walk with one tap.
import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, ProgressBar, SectionTitle, type, typo, useTheme } from '@/ui';
import { useContent } from '@/content';
import { doneCount } from './routine';
import { useRoutine } from './routineStore';
import { useRoutineText, useStepName } from './useRoutineText';

export const ROUTINE_HREF = '/amritvela-routine' as const;

// Opens step `i` of today's walk. The walk screen keeps it as today's place (so Resume comes back to it) once it opens.
export function openStep(i: number, replace = false) {
  const to = { pathname: '/amritvela-routine/read' as const, params: { step: String(i) } };
  if (replace) router.replace(to); else router.push(to);
}

export function RoutineCard({ heading = true }: { heading?: boolean }) {
  const t = useTheme();
  const rt = useRoutineText();
  const name = useStepName();
  const { on } = useContent();
  const r = useRoutine();
  const open = openStep;
  if (!on('amritvela_routine')) return null;
  const total = r.steps.length, n = doneCount(r.done);
  const complete = r.ready && r.resume === null;
  const names = r.steps.map(name).join(' · ');
  const resumeName = r.resume !== null ? name(r.steps[r.resume]) : '';
  return (
    <View style={{ marginTop: 16 }}>
      {heading ? <SectionTitle title={rt('My Amritvela Nitnem')} mark="sunny" /> : null}
      <Card accessibilityLabel={`${rt('My Amritvela Nitnem')}: ${names}`}>
        <Text style={[typo('body', names), { color: t.ink }]}>{names}</Text>
        <Text accessibilityLiveRegion="polite" style={[typo('small', rt('{done} of {total} done today', { done: n, total })), { color: t.sub, marginTop: 6 }]}>
          {complete ? rt("Today's Amritvela is complete") : rt('{done} of {total} done today', { done: n, total })}
        </Text>
        <View style={{ marginTop: 8 }}><ProgressBar value={total ? n / total : 0} /></View>
        {!r.ready ? <Text style={[typo('small', rt('Loading…')), { color: t.sub, marginTop: 12 }]}>{rt('Loading…')}</Text> : complete ? (
          <Button title={rt('Open the routine')} tone="ghost" icon="list" style={{ marginTop: 12 }} onPress={() => router.push(ROUTINE_HREF)} />
        ) : (
          <>
            {r.started && resumeName ? <Text style={[typo('small', resumeName), { color: t.sub, marginTop: 12 }]}>{rt(r.stopped === r.resume ? 'Where you stopped' : 'Next to read')}: {resumeName}</Text> : null}
            <Button title={rt(r.started ? 'Resume' : 'Start')} tone="accent" icon="play" style={{ marginTop: 12 }}
              accessibilityLabel={r.started ? rt('Resume: {name}', { name: resumeName }) : `${rt('Start')}: ${names}`}
              onPress={() => { if (r.resume !== null) open(r.resume); }} />
          </>
        )}
        <Button title={rt('Change the routine')} tone="ghost" icon="create-outline" style={{ marginTop: 8 }} onPress={() => router.push({ pathname: ROUTINE_HREF, params: { edit: '1' } })} />
      </Card>
    </View>
  );
}
