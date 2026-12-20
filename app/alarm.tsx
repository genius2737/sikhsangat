// Gurbani alarm (feat_kirtan_alarm): where the alarm notification lands. Starts the chosen kirtan, with Stop and Snooze.
import React, { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, H, P, Screen, useTheme, type } from '@/ui';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { useListenItems } from '@/listen/hooks';
import { useRecordingChanges } from '@/library/hooks';
import { useAlarmStations } from '@/alarm/choices';
import { isKirtanLibraryRow } from '@/listen/continueTarget';
import { cancelSnooze, loadAlarm, snoozeAlarm } from '@/alarm/schedule';
import { trackItem, type Alarm } from '@/alarm/logic';
import { useAlarmText } from '@/alarm/useAlarmText';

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
  useEffect(() => { const id = setTimeout(() => setWaited(true), FIND_MS); return () => clearTimeout(id); }, []);
  // Starts once, as soon as the kirtan list has the chosen track. Browsers may block this until a tap, so Play stays below.
  useEffect(() => {
    if (!on('kirtan_alarm') || !item || started.current) return;
    started.current = true;
    cancelSnooze();
    listen.play(item);
  }, [item, on, listen]);

  if (!on('kirtan_alarm')) return <Screen><H>{at('Gurbani alarm')}</H><P muted>{at('This feature is not switched on.')}</P></Screen>;
  const playing = listen.item?.key === key && (listen.phase === 'playing' || listen.phase === 'buffering' || listen.phase === 'loading');
  const stop = () => { listen.stop(); router.replace('/'); };
  const snooze = async () => {
    if (!alarm) return;
    const ok = await snoozeAlarm(alarm, at);
    if (ok) { listen.pause(); setMsg(at('Snoozed for {n} minutes.', { n: alarm.snooze })); } else setMsg(at('Snooze needs notifications turned on.'));
  };
  return (
    <Screen>
      <H>{at('Gurbani alarm')}</H>
      <Card>
        <Text style={[type.title, { color: t.ink }]} accessibilityRole="header">{item?.title ?? alarm?.track?.title ?? at('Kirtan')}</Text>
        {!item ? <P muted>{!online ? at("You are offline, so the kirtan cannot start. Use your phone's own alarm as a back-up.") : waited ? at('This kirtan is no longer in the list. Choose another in Settings.') : at('Looking for your kirtan…')}</P> : null}
        {item && listen.phase === 'error' ? <P muted>{at('It would not play. Check your internet, then tap Play.')}</P> : null}
        {item && listen.phase === 'loading' ? <P muted>{at('Starting…')}</P> : null}
        {msg ? <Text accessibilityLiveRegion="polite" style={[type.body, { color: t.ink }]}>{msg}</Text> : null}
      </Card>
      <View style={{ gap: 10, marginTop: 12 }}>
        {item && !playing ? <Button title={at('Play')} icon="play" onPress={() => listen.play(item)} /> : null}
        <Button title={at('Snooze {n} minutes', { n: alarm?.snooze ?? 10 })} tone="accent" icon="alarm-outline" onPress={snooze} disabled={!alarm?.track} />
        <Button title={at('Stop')} tone="ghost" icon="stop" onPress={stop} />
      </View>
    </Screen>
  );
}
