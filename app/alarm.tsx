// Gurbani alarm (feat_kirtan_alarm): where the alarm notification lands. Starts the chosen kirtan, with Stop and Snooze.
import React, { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, H, P, Screen, useTheme, type } from '@/ui';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { useListenItems } from '@/listen/hooks';
import { cancelSnooze, loadAlarm, snoozeAlarm } from '@/alarm/schedule';
import type { Alarm } from '@/alarm/logic';

export default function AlarmScreen() {
  const t = useTheme();
  const { on, online } = useContent();
  const { key } = useLocalSearchParams<{ key?: string }>();
  const { all } = useListenItems();
  const listen = useListen();
  const [alarm, setAlarm] = useState<Alarm | null>(null);
  const [msg, setMsg] = useState('');
  const started = useRef(false);
  const item = all.find((i) => i.key === key) ?? null;

  useEffect(() => { loadAlarm().then(setAlarm); }, []);
  // Starts once, as soon as the kirtan list has the chosen track. Browsers may block this until a tap, so Play stays below.
  useEffect(() => {
    if (!on('kirtan_alarm') || !item || started.current) return;
    started.current = true;
    cancelSnooze();
    listen.play(item);
  }, [item, on, listen]);

  if (!on('kirtan_alarm')) return <Screen><H>Gurbani alarm</H><P muted>This feature is not switched on.</P></Screen>;
  const playing = listen.item?.key === key && (listen.phase === 'playing' || listen.phase === 'buffering' || listen.phase === 'loading');
  const stop = () => { listen.stop(); router.replace('/'); };
  const snooze = async () => {
    if (!alarm) return;
    const ok = await snoozeAlarm(alarm);
    if (ok) { listen.pause(); setMsg(`Snoozed for ${alarm.snooze} minutes.`); } else setMsg('Snooze needs notifications turned on.');
  };
  return (
    <Screen>
      <H>Gurbani alarm</H>
      <Card>
        <Text style={[type.title, { color: t.ink }]} accessibilityRole="header">{item?.title ?? alarm?.track?.title ?? 'Kirtan'}</Text>
        {!item ? <P muted>{online ? 'This kirtan is no longer in the list. Choose another in Settings.' : 'You are offline, so the kirtan cannot start. Use your phone\'s own alarm as a back-up.'}</P> : null}
        {item && listen.phase === 'error' ? <P muted>It would not play. Check your internet, then tap Play.</P> : null}
        {item && listen.phase === 'loading' ? <P muted>Starting…</P> : null}
        {msg ? <Text accessibilityLiveRegion="polite" style={[type.body, { color: t.ink }]}>{msg}</Text> : null}
      </Card>
      <View style={{ gap: 10, marginTop: 12 }}>
        {item && !playing ? <Button title="Play" icon="play" onPress={() => listen.play(item)} /> : null}
        <Button title={`Snooze ${alarm?.snooze ?? 10} minutes`} tone="accent" icon="alarm-outline" onPress={snooze} disabled={!alarm?.track} />
        <Button title="Stop" tone="ghost" icon="stop" onPress={stop} />
      </View>
    </Screen>
  );
}
