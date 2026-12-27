// Back 10 s and Forward 10 s for the compact players (mini player, reader bar). Shown only with feat_seek10 on, for a
// recording that knows its length. The full player (NowPlaying) already has its own pair. Same step and words as there.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { MIN_TOUCH, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { useListen, SEEK_SECONDS } from './PlayerProvider';
import { SEEK_TEXT } from './queue';

export const seekTenShown = (flagOn: boolean, duration: number) => flagOn && duration > 0;

export default function SeekTen({ onNavy = true }: { onNavy?: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  const { on } = useContent();
  const { duration, seekBy } = useListen();
  if (!seekTenShown(on('seek10'), duration)) return null;
  const color = onNavy ? t.onNavy : t.accent;
  const btn = (name: 'play-back' | 'play-forward', label: string, by: number) => (
    <Pressable onPress={() => seekBy(by)} accessibilityRole="button" accessibilityLabel={label} hitSlop={4}
      style={({ pressed }) => ({ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}>
      <Ionicons name={name} size={18} color={color} />
      <Text style={[type.small, { color, lineHeight: 16 }]}>10</Text>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {btn('play-back', ct(SEEK_TEXT.backLabel), -SEEK_SECONDS)}
      {btn('play-forward', ct(SEEK_TEXT.forwardLabel), SEEK_SECONDS)}
    </View>
  );
}
