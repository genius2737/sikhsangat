import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { Button, Pill, ProgressBar, Row, SectionTitle, type, useTheme, typo } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { useUndo } from '@/page/Undo';
import { TIMER_GOALS, cleanTimer, timerClock, timerSeconds, timerWithGoal, type SimranTimer } from './logic';

const KEY = 'sangat-saathi:simran-timer:v1';

// Timed Simran (feat_simran_timer, off by default): choose minutes, start, pause. It counts only while the Simran
// tab is in view and the app is open. The time stays on the phone.
export function Timer({ today }: { today: string }) {
  const t = useTheme();
  const ct = useChrome();
  const [saved, setSaved] = useState<SimranTimer | null>(null);
  const [started, setStarted] = useState<number | null>(null); // when the running stretch began
  const [now, setNow] = useState(() => Date.now());
  const data = saved ? cleanTimer(saved, today) : cleanTimer(null, today);
  const seconds = timerSeconds(data, started, now);
  const goal = data.goalMin * 60;

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((s) => setSaved(cleanTimer(JSON.parse(s || 'null'), today))).catch(() => setSaved(cleanTimer(null, today)));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const keep = (next: SimranTimer) => { setSaved(next); AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {}); };
  const setGoal = (m: number) => { const next = timerWithGoal(data, m, seconds); setSaved(next.shown); AsyncStorage.setItem(KEY, JSON.stringify(next.saved)).catch(() => {}); };
  const live = useRef({ data, seconds, started });
  live.current = { data, seconds, started };
  const pause = useCallback(() => {
    const l = live.current;
    if (l.started === null) return;
    keep({ ...l.data, seconds: l.seconds });
    setStarted(null);
  }, []);
  const start = () => { clear(); setNow(Date.now()); setStarted(Date.now()); };
  // A second sitting on the same day: the time starts from nothing again, and one wrong press can be taken back.
  const { offer, clear, bar } = useUndo(ct('Undo'));
  const again = () => { const was = data; keep({ ...data, seconds: 0 }); offer(ct('The time is 0 again.'), () => keep(was)); };

  useEffect(() => {
    if (started === null) return;
    const tick = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(tick);
  }, [started]);
  useFocusEffect(useCallback(() => pause, [pause]));
  useEffect(() => {
    const sub = AppState.addEventListener('change', (a) => { if (a !== 'active') pause(); });
    return () => sub.remove();
  }, [pause]);
  // A new day while running starts from nothing.
  useEffect(() => { setStarted((s) => (s === null ? s : Date.now())); }, [today]);
  // Saved every half minute too, so closing the app loses little; one gentle buzz at the goal.
  useEffect(() => { if (started !== null && seconds > 0 && seconds % 30 === 0) AsyncStorage.setItem(KEY, JSON.stringify({ ...data, seconds })).catch(() => {}); }, [seconds]); // eslint-disable-line react-hooks/exhaustive-deps
  const reached = seconds >= goal;
  const was = useRef(reached);
  useEffect(() => {
    if (reached && !was.current && started !== null) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    was.current = reached;
  }, [reached, started]);

  if (!saved) return <Text style={[typo('small', ct('Loading…')), { color: t.sub, textAlign: 'center', marginTop: 24 }]}>{ct('Loading…')}</Text>;
  return (
    <View style={{ alignSelf: 'stretch' }}>
      <SectionTitle title={ct('Sit for a set time')} />
      <Row style={{ marginBottom: 12 }}>
        {TIMER_GOALS.map((m) => <Pill key={m} label={ct('{n} min', { n: m })} active={data.goalMin === m} onPress={() => setGoal(m)} />)}
      </Row>
      <Text accessibilityLabel={ct('{time} of {n} minutes today', { time: timerClock(seconds), n: data.goalMin })} style={[type.title, { color: t.ink, textAlign: 'center', marginBottom: 8 }]}>
        {`${timerClock(seconds)} / ${data.goalMin}:00`}
      </Text>
      <ProgressBar value={seconds / goal} />
      {reached ? <Text accessibilityLiveRegion="polite" style={[typo('small', ct('Goal reached')), { color: t.sub, textAlign: 'center', marginTop: 8 }]}>{ct('Goal reached')}</Text> : null}
      <View style={{ alignItems: 'center', marginTop: 12 }}>
        <Button title={ct(started === null ? (seconds > 0 ? 'Go on' : 'Start the timer') : 'Pause')} icon={started === null ? 'play' : 'pause'} onPress={started === null ? start : pause} />
        {started === null && seconds > 0 ? <View style={{ marginTop: 8 }}><Pill label={ct('Start again from 0:00')} icon="refresh" onPress={again} /></View> : null}
      </View>
      {bar}
    </View>
  );
}
