// The moving bars of a sound nobody hears (owner, 30 Dec 2026: like the lights of a music player, so that one sees it is going on). They
// are drawn from the recording that is playing, at the place where it is: when it stops, they stop, and between words they rest.
import React, { useEffect, useRef, useState } from 'react';
import { AppState, View } from 'react-native';
import { radius, useTheme } from '@/ui';
import { useReducedMotion } from '@/simran/hooks';
import { barsAt, barsNow } from './shift';

const COUNT = 32, TALL = 36, LOW = 4;

// levels: of the whole recording, or, when it is made silent while it plays, asked for by the moment (the newest last).
// at: seconds into the recording now, or -1 while nothing sounds.
export type Levels = string | ((seconds: number, count: number) => string);
export function SoundBars({ levels, at, label, colour }: { levels: Levels; at: () => number; label: string; colour?: string }) {
  const t = useTheme();
  const calm = useReducedMotion();
  const [bars, setBars] = useState<number[]>(() => Array(COUNT).fill(0));
  const now = useRef(at);
  now.current = at;
  useEffect(() => {
    const draw = () => {
      if (AppState.currentState !== 'active' && AppState.currentState !== undefined && AppState.currentState !== null) return;
      const sec = now.current();
      const next = sec >= 0 && levels ? (typeof levels === 'string' ? barsAt(levels, sec, COUNT) : barsNow(levels(sec, COUNT), COUNT)) : Array<number>(COUNT).fill(0);
      setBars((old) => (old.every((v, i) => v === next[i]) ? old : next));
    };
    draw();
    const id = setInterval(draw, calm ? 1000 : 1000 / 12); // with less motion chosen: a new picture once a second
    return () => clearInterval(id);
  }, [levels, calm]);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} testID="sound-bars" style={{ height: TALL, flexDirection: 'row', alignItems: 'center', gap: 3 }}>
      {bars.map((v, i) => <View key={i} style={{ flex: 1, height: LOW + ((TALL - LOW) * v) / 9, borderRadius: radius.round, backgroundColor: colour ?? t.accent }} />)}
    </View>
  );
}
