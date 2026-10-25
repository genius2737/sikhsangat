// The two playing screens (a piece, and free play) share this: content that scrolls above, the keyboard docked
// along the bottom so it never scrolls away under a finger, and a sideways layout with more keys and no header.
import React, { useCallback, useRef } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/ui';
import * as audio from './audio';
import { useLandscapeAllowed } from './components';
import { useFeel, useHarmonium, useInstrument } from './hooks';
import { Keyboard } from './Keyboard';
import { midiOf } from './logic';

// Key presses to sound: remembers which pitch each key started, so a Sa change mid-note still stops the right one.
export function useKeySound() {
  const { state } = useHarmonium();
  const shift = useRef(state.settings.shift);
  shift.current = state.settings.shift;
  const level = useRef(state.settings.volume);
  const sounding = useRef(new Map<number, number>());
  const down = useCallback((k: number) => {
    const m = midiOf(k, shift.current);
    sounding.current.set(k, m);
    audio.noteOn(m, level.current);
  }, []);
  const up = useCallback((k: number) => {
    const m = sounding.current.get(k);
    if (m != null) audio.noteOff(m);
    sounding.current.delete(k);
  }, []);
  const setLevel = useCallback((v: number) => { level.current = v; }, []);
  return { down, up, setLevel, level };
}

export function PlayingScreen({ title, children, lit, onDown, onUp }: {
  title: string; children: React.ReactNode; lit?: number[]; onDown: (k: number) => void; onUp: (k: number) => void;
}) {
  useInstrument();
  useLandscapeAllowed();
  const t = useTheme();
  const { state } = useHarmonium();
  const { x, f } = useFeel();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const wide = width > height;
  const keyH = wide ? Math.max(120, Math.min(f.keyH, Math.round(height * 0.48))) : f.keyH;
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Stack.Screen options={{ title, headerShown: !wide }} />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingTop: wide ? insets.top + 8 : 16, paddingLeft: 16 + insets.left, paddingRight: 16 + insets.right }}>
        {children}
      </ScrollView>
      <View style={{ paddingHorizontal: 8 + Math.max(insets.left, insets.right), paddingTop: 8, paddingBottom: 8 + insets.bottom, borderTopWidth: 1, borderColor: t.line, backgroundColor: t.bg }}>
        <Keyboard
          whiteW={f.whiteW} keyH={keyH} labels={state.settings.labels} shift={state.settings.shift}
          lit={lit} focus={lit && lit.length ? lit[0] : null} highContrast={f.highContrast} textScale={x.textScale} compact={wide}
          onDown={onDown} onUp={onUp}
        />
      </View>
    </View>
  );
}
