// Gurbani alarm (feat_kirtan_alarm): where the alarm notification lands. Starts the chosen kirtan, with Stop and Snooze.
// With "Open my Amritvela routine" on (feat_amritvela_routine): an alarm with no kirtan opens the routine straight away;
// with a kirtan, the kirtan starts and a button opens the routine (the kirtan keeps playing while you read).
import React, { useEffect, useRef, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, P, Screen, useTheme, type, typo } from '@/ui';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { useListenItems } from '@/listen/hooks';
import { useRecordingChanges } from '@/library/hooks';
import { useAlarmStations } from '@/alarm/choices';
import { isKirtanLibraryRow } from '@/listen/continueTarget';
import { cancelSnooze, loadAlarm, snoozeAlarm } from '@/alarm/schedule';
import { alarmPage, alarmPlan, alarmSummary, trackItem, type Alarm } from '@/alarm/logic';
import { ROUTINE_HREF } from '@/amritvela/RoutineCard';
import { useAlarmText } from '@/alarm/useAlarmText';
import { HomeButton } from '@/page/WayOn';

// How long the screen waits for the kirtan list before saying the chosen kirtan is gone (the list may still be loading).
const FIND_MS = 8000;

export default function AlarmScreen() {
  const t = useTheme();
  const { on, online } = useContent();
  const { key } = useLocalSearchParams<{ key?: string }>();
  const { all } = useListenItems();
  const listen = useListen();
  const [alarm, setAlarm] = useState<Alarm | null>(null);
  const [msg, setMsg] = useState('');
  const started = useRef(false);
  const at = useAlarmText();
  const [waited, setWaited] = useState(false);
  const stations = useAlarmStations();
  const changes = useRecordingChanges();
  // A Listen row or a live station only while it is still listed; a Kirtan library or Library recording from what the
  // alarm kept, while its section is on and unless the owner removed it (waiting for the removed list first). The
  // notification names the key; the saved alarm says how to play it.
  const kept = alarm && alarm.track?.key === key ? trackItem(alarm.track) : null;
  const keptOk = !!kept && changes.ready && (
    kept.kind === 'library' ? (on('library') || on('kirtan_library')) && !changes.removed.has(kept.id)
      : kept.kind === 'kirtan' && isKirtanLibraryRow(kept.key) ? on('kirtan_library') && !changes.removedLists.has(kept.id.replace(/^list:/, ''))
        : false);
  const item = all.find((i) => i.key === key) ?? stations.find((i) => i.key === key) ?? (keptOk ? kept : null);

  useEffect(() => { loadAlarm().then(setAlarm); }, []);
  const plan = alarm ? alarmPlan(alarm, on('amritvela_routine')) : null;
  // No kirtan, only the routine: open it at once (once), in place of this screen.
  const opened = useRef(false);
  useEffect(() => {
    if (!on('kirtan_alarm') || plan?.routine !== 'open' || opened.current) return;
    opened.current = true;
    cancelSnooze();
    router.replace(ROUTINE_HREF);
  }, [plan?.routine, on]);
  useEffect(() => { const id = setTimeout(() => setWaited(true), FIND_MS); return () => clearTimeout(id); }, []);
  // Starts once, as soon as the kirtan list has the chosen track. Browsers may block this until a tap, so Play stays below.
  useEffect(() => {
    if (!on('kirtan_alarm') || !item || started.current) return;
    started.current = true;
    cancelSnooze();
    listen.playAloud(item); // a silent alarm would wake nobody
  }, [item, on, listen]);

  if (!on('kirtan_alarm')) return <Screen><P muted>{at('This feature is not switched on.')}</P><HomeButton /></Screen>;
  if (plan?.routine === 'open') return <Screen><P muted>{at('Opening your Amritvela routine…')}</P></Screen>;
  // The alarm was set to open the routine, but the routine is switched off in this app now, and no kirtan was chosen.
  if (plan && !plan.kirtan && plan.routine === 'off') {
    return (
      <Screen>
        <P muted>{at('The Amritvela routine is not switched on in this app now. Choose a kirtan for the alarm in Settings.')}</P>
        <View style={{ gap: 10, marginTop: 12 }}>
          <Button title={at('Open Settings')} icon="settings-outline" onPress={() => router.replace('/settings?page=reminders')} />
          <Button title={at('Stop')} tone="ghost" icon="stop" onPress={() => router.replace('/')} />
        </View>
      </Screen>
    );
  }
  // Not opened by the alarm: say what is set, or that nothing is, with the way to set it (L8). Nothing starts to play.
  const shows = alarmPage(alarm, key, Platform.OS === 'web');
  if (shows === 'loading' && !key) return <Screen>{null}</Screen>;
  if (shows === 'web') {
    return <Screen><P muted>{at('The Gurbani alarm works in the Sangat Saathi app on your phone. A web page cannot wake you while it is closed.')}</P><HomeButton /></Screen>;
  }
  if (alarm && (shows === 'none' || shows === 'set')) {
    return (
      <Screen>
        <Card>
          <Text style={[typo('title', at(shows === 'none' ? 'No alarm set' : 'Your alarm is set')), { color: t.ink }]} accessibilityRole="header">{at(shows === 'none' ? 'No alarm set' : 'Your alarm is set')}</Text>
          <P muted>{shows === 'none' ? at('Choose a time, the days and a kirtan to wake to.') : alarmSummary(alarm, at)}</P>
        </Card>
        <View style={{ gap: 10, marginTop: 12 }}>
          <Button title={at(shows === 'none' ? 'Set the alarm' : 'Change the alarm')} icon="alarm-outline" onPress={() => router.push('/settings?page=reminders')} />
          <HomeButton />
        </View>
      </Screen>
    );
  }
  const playing = listen.item?.key === key && (listen.phase === 'playing' || listen.phase === 'buffering' || listen.phase === 'loading');
  const stop = () => { listen.stop(); router.replace('/'); };
  const snooze = async () => {
    if (!alarm) return;
    const ok = await snoozeAlarm(alarm, at);
    if (ok) { listen.pause(); setMsg(at('Snoozed for {n} minutes.', { n: alarm.snooze })); } else setMsg(at('Snooze needs notifications turned on.'));
  };
  return (
    <Screen>
      <Card>
        <Text style={[typo('title', item?.title ?? alarm?.track?.title ?? at('Kirtan')), { color: t.ink }]} accessibilityRole="header">{item?.title ?? alarm?.track?.title ?? at('Kirtan')}</Text>
        {!item ? <P muted>{!online ? at("You are offline, so the kirtan cannot start. Use your phone's own alarm as a back-up.") : waited ? at('This kirtan is no longer in the list. Choose another in Settings.') : at('Looking for your kirtan…')}</P> : null}
        {item && listen.phase === 'error' ? <P muted>{at('It would not play. Check your internet, then tap Play.')}</P> : null}
        {item && listen.phase === 'loading' ? <P muted>{at('Starting…')}</P> : null}
        {msg ? <Text accessibilityLiveRegion="polite" style={[typo('body', msg), { color: t.ink }]}>{msg}</Text> : null}
      </Card>
      <View style={{ gap: 10, marginTop: 12 }}>
        {plan?.routine === 'button' ? <Button title={at('Open my Amritvela routine')} tone="accent" icon="sunny" onPress={() => { cancelSnooze(); router.replace(ROUTINE_HREF); }} /> : null}
        {item && !playing ? <Button title={at('Play')} icon="play" onPress={() => listen.playAloud(item)} /> : null}
        <Button title={at('Snooze {n} minutes', { n: alarm?.snooze ?? 10 })} tone={plan?.routine === 'button' ? 'ghost' : 'accent'} icon="alarm-outline" onPress={snooze} disabled={!alarm?.track} />
        <Button title={at('Stop')} tone="ghost" icon="stop" onPress={stop} />
      </View>
    </Screen>
  );
}
