// Amritvela routine (feat_amritvela_routine): the person's own morning Nitnem. The steps in order with what is done today,
// Start or Resume, any step on its own, and the editor (which banis, their order, simran minutes before or after).
// The walk itself is app/amritvela-routine/read.tsx. Rules: src/amritvela/routine.ts. Kept on this phone only.
import React, { useEffect, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Button, Card, column, ListGroup, MIN_TOUCH, P, Pill, ProgressBar, Row, Screen, SectionTitle, type, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { useContent } from '@/content';
import { useChromeLang } from '@/chrome/useChrome';
import {
  DEFAULT_ROUTINE, SIMRAN_MINUTES, doneCount, isDefault, moveBani, restartProgress, routineChoices, toggleBani, type Routine,
} from '@/amritvela/routine';
import { setProgress, setRoutine, useRoutine } from '@/amritvela/routineStore';
import { openStep } from '@/amritvela/RoutineCard';
import { useRoutineText, useStepName } from '@/amritvela/useRoutineText';
import { loadAlarm } from '@/alarm/schedule';
import type { Alarm } from '@/alarm/logic';
import { formatTime } from '@/notifications';
import { HomeButton } from '@/page/WayOn';
import { baniIn } from '@/nitnem/baniIn';

export default function AmritvelaRoutine() {
  const t = useTheme();
  const rt = useRoutineText();
  const name = useStepName();
  const { on } = useContent();
  const lang = useChromeLang();
  const r = useRoutine();
  const open = openStep;
  // `edit=1` (Change the routine on a card): the editor opens at once.
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const [editing, setEditing] = useState(edit === '1');
  // Whether the Gurbani alarm already opens this routine (phone app only; the website has no alarm).
  const alarmShown = on('kirtan_alarm') && Platform.OS !== 'web';
  const [alarm, setAlarm] = useState<Alarm | null>(null);
  useEffect(() => { if (alarmShown) loadAlarm().then(setAlarm).catch(() => {}); }, [alarmShown]);
  const wakes = !!alarm && alarm.enabled && alarm.routine;
  const title = <Stack.Screen options={{ title: rt('Amritvela routine') }} />;
  if (!on('amritvela_routine')) return <Screen style={column}>{title}<P style={{ textAlign: 'center' }}>{rt('This feature is not switched on.')}</P><HomeButton /></Screen>;
  if (!r.ready) return <Screen style={column}>{title}<P muted style={{ textAlign: 'center' }}>{rt('Loading…')}</P></Screen>;

  const total = r.steps.length, n = doneCount(r.done);
  const complete = r.resume === null;
  const change = (next: Routine) => setRoutine(next);
  const again = () => { setProgress(restartProgress(r.today)); open(0); }; // today's place back to the first step, then open it
  const choices = routineChoices(on('nitnem_ardas'));
  // Banis already in the routine come first, in its order; the rest follow as they are in the Nitnem list.
  const ordered = [...r.routine.banis.map((id) => choices.find((b) => b.id === id)).filter((b): b is (typeof choices)[number] => !!b),
    ...choices.filter((b) => !r.routine.banis.includes(b.id))];
  const baniName = (b: (typeof choices)[number]) => baniIn(lang, b.id, b.title);

  return (
    <Screen style={column}>
      {title}
      <Text accessibilityRole="header" style={[typo('title', rt('My Amritvela Nitnem')), { color: t.ink, textAlign: 'center', marginTop: 8 }]}>{rt('My Amritvela Nitnem')}</Text>
      <P muted style={{ textAlign: 'center', marginTop: 4 }}>{rt('Choose the banis of your morning Nitnem and their order, and a few minutes of simran if you wish. Start opens them one after another.')}</P>

      <Card style={{ marginTop: 16 }}>
        <Text accessibilityLiveRegion="polite" style={[typo('bodyStrong', rt('{done} of {total} done today', { done: n, total })), { color: t.ink }]}>
          {complete ? rt("Today's Amritvela is complete") : rt('{done} of {total} done today', { done: n, total })}
        </Text>
        <View style={{ marginTop: 8 }}><ProgressBar value={total ? n / total : 0} /></View>
        {complete ? (
          <Button title={rt('Read again from the start')} tone="ghost" icon="refresh" style={{ marginTop: 12 }} onPress={again} />
        ) : (
          <>
            <Button title={rt(r.started ? 'Resume' : 'Start')} tone="accent" icon="play" style={{ marginTop: 12, minHeight: 56 }}
              accessibilityLabel={r.started ? rt('Resume: {name}', { name: name(r.steps[r.resume!]) }) : rt('Start')}
              onPress={() => open(r.resume!)} />
            {r.started ? <P muted style={{ fontSize: 13, marginTop: 6 }}>{rt('Resume opens the step where you stopped, today.')}</P> : null}
          </>
        )}
      </Card>

      <SectionTitle title={rt('Banis, in order')} />
      <ListGroup>
        {r.steps.map((s, i) => {
          const label = name(s);
          const status = r.done[i] ? rt(s.kind === 'bani' ? 'Read today' : 'Done today') : '';
          const here = !complete && r.resume === i;
          return (
            <Pressable key={`${s.kind}-${i}`} onPress={() => open(i)} accessibilityRole="button"
              accessibilityLabel={`${rt('Step {n} of {total}', { n: i + 1, total })}, ${label}${status ? ', ' + status : ''}. ${rt('Open {name}', { name: label })}`}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TOUCH, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: t.line, backgroundColor: pressed ? t.sand : 'transparent' })}>
              <Text style={[type.label, { color: t.sub, width: 24, textAlign: 'center' }]}>{i + 1}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[typo(here ? 'bodyStrong' : 'body', label), { color: t.ink }]}>{label}</Text>
                {status || here ? <Text style={[typo('small', status || rt(r.stopped === i ? 'Where you stopped' : 'Next to read')), { color: t.sub }]}>{status || rt(r.stopped === i ? 'Where you stopped' : 'Next to read')}</Text> : null}
              </View>
              <Icon name={r.done[i] ? 'checkmark-circle' : 'chevron-forward'} size={20} color={r.done[i] ? t.icon : t.sub} />
            </Pressable>
          );
        })}
      </ListGroup>

      <View style={{ marginTop: 16 }}>
        <Button title={rt(editing ? 'Done' : 'Change the routine')} tone="ghost" icon={editing ? 'checkmark' : 'create-outline'} onPress={() => setEditing(!editing)} />
      </View>
      {editing ? (
        <View>
          <SectionTitle title={rt('Change the routine')} />
          <ListGroup>
            {ordered.map((b, k) => {
              const inIt = r.routine.banis.includes(b.id);
              const pos = r.routine.banis.indexOf(b.id);
              const label = baniName(b);
              const only = inIt && r.routine.banis.length === 1;
              return (
                <View key={b.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: MIN_TOUCH, borderTopWidth: k ? 1 : 0, borderTopColor: t.line }}>
                  <Pressable onPress={() => change(toggleBani(r.routine, b.id))} disabled={only} accessibilityRole="checkbox" accessibilityState={{ checked: inIt, disabled: only }} aria-checked={inIt}
                    accessibilityLabel={`${label}. ${rt(inIt ? 'In the routine' : 'Not in the routine')}${only ? '. ' + rt('At least one bani stays in the routine.') : ''}`}
                    style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: MIN_TOUCH, paddingVertical: 8 }}>
                    <Icon name={inIt ? 'checkbox' : 'square-outline'} size={24} color={inIt ? t.icon : t.sub} />
                    <View style={{ flex: 1 }}>
                      <Text style={[typo('body', label), { color: t.ink }]}>{inIt ? `${pos + 1}. ` : ''}{label}</Text>
                      <Text style={[typo('small', rt(inIt ? 'In the routine' : 'Not in the routine')), { color: t.sub }]}>{rt(inIt ? 'In the routine' : 'Not in the routine')}</Text>
                    </View>
                  </Pressable>
                  {inIt ? (
                    <>
                      <MoveButton icon="chevron-up" label={rt('Move {name} up', { name: label })} disabled={pos === 0} onPress={() => change(moveBani(r.routine, b.id, -1))} />
                      <MoveButton icon="chevron-down" label={rt('Move {name} down', { name: label })} disabled={pos === r.routine.banis.length - 1} onPress={() => change(moveBani(r.routine, b.id, 1))} />
                    </>
                  ) : null}
                </View>
              );
            })}
          </ListGroup>
          <SectionTitle title={rt('Simran minutes')} />
          <Row style={{ flexWrap: 'wrap' }}>
            {SIMRAN_MINUTES.map((m) => <Pill key={m} label={m ? rt('{n} min', { n: m }) : rt('None')} active={r.routine.simran === m} onPress={() => change({ ...r.routine, simran: m })} />)}
          </Row>
          {r.routine.simran ? (
            <Row style={{ flexWrap: 'wrap', marginTop: 8 }}>
              <Pill label={rt('Before the banis')} active={r.routine.simranAt === 'start'} onPress={() => change({ ...r.routine, simranAt: 'start' })} />
              <Pill label={rt('After the banis')} active={r.routine.simranAt === 'end'} onPress={() => change({ ...r.routine, simranAt: 'end' })} />
            </Row>
          ) : null}
          {!isDefault(r.routine) ? <Button title={rt('Back to the usual five')} tone="ghost" icon="refresh" style={{ marginTop: 12 }} onPress={() => change({ ...DEFAULT_ROUTINE })} /> : null}
        </View>
      ) : null}

      {alarmShown ? (
        <View>
          <SectionTitle title={rt('Wake up to it')} />
          <P muted>{wakes && alarm ? rt('The Gurbani alarm opens this routine at {time}.', { time: formatTime(alarm.hour, alarm.minute) })
            : rt('In Settings, under Gurbani alarm, switch on "Open my Amritvela routine". Tapping the alarm then brings you here.')}</P>
          <Button title={rt('Open Settings')} tone="ghost" icon="alarm-outline" style={{ marginTop: 8 }} onPress={() => router.push('/settings?page=reminders')} />
        </View>
      ) : null}
      <P muted style={{ fontSize: 13, marginTop: 16 }}>{rt('A bani counts as read when you reach its end, the same as on the Nitnem tab. Your routine is kept on this phone only.')}</P>
    </Screen>
  );
}

function MoveButton({ icon, label, disabled, onPress }: { icon: 'chevron-up' | 'chevron-down'; label: string; disabled: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }}
      style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={22} color={disabled ? t.sub : t.ink} />
    </Pressable>
  );
}
