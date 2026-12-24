// Seek bar for recordings: tap or drag to move, and screen readers adjust it in 15-second steps.
// Plain responder events (no extra library), so it works the same on Android, iPhone and the web preview.
import React, { useRef, useState } from 'react';
import { Text, View, type GestureResponderEvent } from 'react-native';
import { MIN_TOUCH, type, useTheme, radius } from '@/ui';
import { formatRemaining } from './logic';
import { useChrome } from '@/chrome/useChrome';

const clock = (s: number) => formatRemaining(Math.max(0, s) * 1000);
const STEP = 15;

export default function SeekBar({ currentTime, duration, onSeek }: { currentTime: number; duration: number; onSeek: (seconds: number) => void }) {
  const t = useTheme();
  const ct = useChrome();
  const width = useRef(1);
  const [drag, setDrag] = useState<number | null>(null); // seconds under the finger, while dragging
  const at = (e: GestureResponderEvent) => Math.max(0, Math.min(1, e.nativeEvent.locationX / width.current)) * duration;
  const shown = drag ?? currentTime;
  const pct = duration > 0 ? Math.max(0, Math.min(1, shown / duration)) : 0;
  return (
    <View style={{ marginTop: 12 }}>
      <View
        onLayout={(e) => { width.current = Math.max(1, e.nativeEvent.layout.width); }}
        onStartShouldSetResponder={() => duration > 0}
        onMoveShouldSetResponder={() => duration > 0}
        onResponderTerminationRequest={() => false}
        onResponderGrant={(e) => setDrag(at(e))}
        onResponderMove={(e) => setDrag(at(e))}
        onResponderRelease={(e) => { onSeek(at(e)); setDrag(null); }}
        onResponderTerminate={() => setDrag(null)}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={ct('Position')}
        accessibilityValue={{ text: ct('{time} of {total}', { time: clock(shown), total: clock(duration) }) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => onSeek(currentTime + (e.nativeEvent.actionName === 'increment' ? STEP : -STEP))}
        // A 48 px (MIN_TOUCH) tall touch area around a thin track.
        style={{ height: MIN_TOUCH, justifyContent: 'center' }}
      >
        <View pointerEvents="none" style={{ height: 6, borderRadius: radius.round, backgroundColor: t.onNavySub, overflow: 'visible' }}>
          <View style={{ width: `${pct * 100}%`, height: '100%', borderRadius: radius.round, backgroundColor: t.accent }} />
          <View style={{ position: 'absolute', left: `${pct * 100}%`, top: -6, width: 18, height: 18, marginLeft: -9, borderRadius: radius.round, backgroundColor: t.accent }} />
        </View>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={[type.small, { color: t.onNavySub }]}>{clock(shown)}</Text>
        <Text style={[type.small, { color: t.onNavySub }]}>{clock(duration)}</Text>
      </View>
    </View>
  );
}
