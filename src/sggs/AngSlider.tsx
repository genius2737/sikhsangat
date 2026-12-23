import React, { useRef, useState } from 'react';
import { PanResponder, Text, View } from 'react-native';
import { useChrome } from '@/chrome/useChrome';
import { type, typo, useTheme, radius, MIN_TOUCH } from '@/ui';
import { FIRST_ANG, LAST_ANG, clampAng } from './ang';

const THUMB = 22;

// A slider over Angs 1 to 1430. Shows the Ang under the thumb while dragging and calls onChange on release.
// Screen readers get it as an adjustable control that steps one Ang at a time. The touch area is MIN_TOUCH (48 px) tall.
export function AngSlider({ value, onChange }: { value: number; onChange: (ang: number) => void }) {
  const t = useTheme();
  const ct = useChrome();
  const [width, setWidth] = useState(0);
  const [drag, setDrag] = useState<number | null>(null);
  const start = useRef(0);
  const w = useRef(0);
  w.current = width;
  const change = useRef(onChange);
  change.current = onChange;

  const angAt = (x: number) => {
    const usable = Math.max(1, w.current - THUMB);
    return clampAng(FIRST_ANG + ((x - THUMB / 2) / usable) * (LAST_ANG - FIRST_ANG));
  };
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      // Keep the gesture once started, so a slightly vertical drag doesn't hand it to the screen.
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => { start.current = e.nativeEvent.locationX; setDrag(angAt(start.current)); },
      onPanResponderMove: (_, g) => setDrag(angAt(start.current + g.dx)),
      onPanResponderRelease: (_, g) => { setDrag(null); change.current(angAt(start.current + g.dx)); },
      onPanResponderTerminate: () => setDrag(null),
    }),
  ).current;

  const shown = drag ?? value;
  const left = ((shown - FIRST_ANG) / (LAST_ANG - FIRST_ANG)) * Math.max(0, width - THUMB);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Text style={[type.small, { color: t.sub, minWidth: 14 }]}>{FIRST_ANG}</Text>
      <View
        style={{ flex: 1, height: MIN_TOUCH, justifyContent: 'center' }}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={ct('Ang slider')}
        accessibilityValue={{ min: FIRST_ANG, max: LAST_ANG, now: shown, text: ct('Ang {n} of {total}', { n: shown, total: LAST_ANG }) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => onChange(clampAng(value + (e.nativeEvent.actionName === 'increment' ? 1 : -1)))}
        {...pan.panHandlers}
      >
        <View pointerEvents="none" style={{ height: 6, borderRadius: radius.round, backgroundColor: t.track, marginHorizontal: THUMB / 2 }}>
          <View style={{ width: left, height: 6, borderRadius: radius.round, backgroundColor: t.accent }} />
        </View>
        <View
          pointerEvents="none"
          style={{ position: 'absolute', left, width: THUMB, height: THUMB, borderRadius: THUMB / 2, backgroundColor: t.accent, borderWidth: 3, borderColor: t.card }}
        />
        {drag != null ? (
          <View pointerEvents="none" style={{ position: 'absolute', left: Math.max(0, Math.min(left - 24, width - 70)), top: -26, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.mark, backgroundColor: t.navy }}>
            <Text style={[typo('label', ct('Ang {n}', { n: drag })), { color: t.onNavy }]}>{ct('Ang {n}', { n: drag })}</Text>
          </View>
        ) : null}
      </View>
      <Text style={[type.small, { color: t.sub, minWidth: 30, textAlign: 'right' }]}>{LAST_ANG}</Text>
    </View>
  );
}
