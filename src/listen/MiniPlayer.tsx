// Floating player shown above the tab bar (or the bottom edge on stack screens) while something is loaded.
// Rendered once in app/_layout.tsx so it stays across tabs. Hidden on the Listen tab, which has the full player.
import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { MIN_TOUCH, type, useTheme } from '@/ui';
import { useListen } from './PlayerProvider';
import { phaseLabel, subtitle } from './logic';
import { MINI_PLAYER_HEIGHT, useMiniPlayerPlacement } from './placement';

export default function MiniPlayer() {
  const t = useTheme();
  const { item, phase, toggle, stop, retry } = useListen();
  const { visible, bottom } = useMiniPlayerPlacement();
  if (!visible || !item) return null;
  const busy = phase === 'loading' || phase === 'buffering';
  const on = phase === 'playing' || busy;
  const line = phase === 'error' ? "Couldn't play · tap to retry" : phase === 'paused' ? subtitle(item) : phaseLabel[phase];
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 12, right: 12, bottom }}>
      <View style={{ height: MINI_PLAYER_HEIGHT, borderRadius: 18, backgroundColor: t.navy, flexDirection: 'row', alignItems: 'center', paddingLeft: 12, paddingRight: 4, gap: 4, shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6 }}>
        <Pressable
          onPress={phase === 'error' ? retry : () => router.navigate(item.kind === 'library' ? '/library' : item.kind === 'vyakhya' ? '/vyakhya' : '/listen')}
          accessibilityRole="button"
          accessibilityLabel={`${item.title}, ${phase === 'error' ? "couldn't play, retry" : phaseLabel[phase] || 'paused'}. Open player`}
          style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: MIN_TOUCH }}
        >
          <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={item.kind === 'radio' ? 'radio' : 'musical-notes'} size={20} color={t.onAccent} />
          </View>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={[type.label, { color: t.onNavy }]}>{item.title}</Text>
            <Text numberOfLines={1} style={[type.small, { color: phase === 'error' ? t.accent : t.onNavySub }]}>{line}</Text>
          </View>
        </Pressable>
        <Pressable
          onPress={toggle}
          accessibilityRole="button"
          accessibilityLabel={phase === 'error' ? 'Retry' : on ? 'Pause' : 'Play'}
          hitSlop={4}
          style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}
        >
          {busy ? <ActivityIndicator color={t.onNavy} /> : <Ionicons name={phase === 'error' ? 'refresh' : on ? 'pause' : 'play'} size={26} color={t.onNavy} />}
        </Pressable>
        <Pressable onPress={stop} accessibilityRole="button" accessibilityLabel="Stop and close player" hitSlop={4} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="close" size={22} color={t.onNavySub} />
        </Pressable>
      </View>
    </View>
  );
}
