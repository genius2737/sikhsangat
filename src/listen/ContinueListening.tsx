// Home card: the last radio station or kirtan played (saved under sangat-saathi:listen:v1).
// Shows nothing when Listen is off, nothing was played yet, or the owner removed that item.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Card, MIN_TOUCH, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useListen } from './PlayerProvider';
import { useListenItems } from './hooks';
import { resolveLast, subtitle } from './logic';

export default function ContinueListening() {
  const t = useTheme();
  const { on } = useContent();
  const { all } = useListenItems();
  const { saved, item: current, phase, play, toggle } = useListen();
  const it = resolveLast(saved, all);
  if (!on('listen') || !it) return null;
  const isCurrent = current?.key === it.key;
  const playingNow = isCurrent && (phase === 'playing' || phase === 'loading' || phase === 'buffering');
  return (
    <Card tone="mint" onPress={() => router.navigate('/listen')} accessibilityLabel={`Continue listening: ${it.title}. Open Listen`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Ionicons name="headset-outline" size={16} color={t.icon} />
        <Text style={[type.overline, { color: t.ink }]}>{playingNow ? 'NOW PLAYING' : 'CONTINUE LISTENING'}</Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 }}>
        <View style={{ flex: 1 }}>
          <Text numberOfLines={2} style={[type.heading, { color: t.ink }]}>{it.title}</Text>
          <Text numberOfLines={1} style={[type.small, { color: t.sub, marginTop: 2 }]}>{subtitle(it)}</Text>
        </View>
        <Pressable
          onPress={() => (isCurrent ? toggle() : play(it))}
          accessibilityRole="button"
          accessibilityLabel={playingNow ? `Pause ${it.title}` : `Play ${it.title}`}
          style={({ pressed }) => [{ width: 52, height: 52, minWidth: MIN_TOUCH, borderRadius: 999, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center' }, pressed && { opacity: 0.85 }]}
        >
          <Ionicons name={playingNow ? 'pause' : 'play'} size={24} color={t.onPrimary} />
        </Pressable>
      </View>
    </Card>
  );
}
