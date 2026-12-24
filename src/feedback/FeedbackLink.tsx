// The small "Send feedback" link at the bottom of each main screen (feat_feedback, off by default).
// It opens app/feedback.tsx with the screen's name; nothing is sent until the person presses Send there.
import React from 'react';
import { Pressable, Text, type ViewStyle } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { API_URL, useContent } from '@/content';
import { MIN_TOUCH, type, typo, useTheme } from '@/ui';
import { useChromeLang } from '@/chrome/useChrome';
import { LINK } from './linkText';

export function FeedbackLink({ screen, onNavy, style }: { screen: string; onNavy?: boolean; style?: ViewStyle }) {
  const t = useTheme();
  const TEXT = { link: LINK[useChromeLang()] };
  const { on } = useContent();
  if (!on('feedback') || !API_URL) return null;
  const color = onNavy ? t.onNavySub : t.sub;
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/feedback', params: { from: screen } })}
      accessibilityRole="link"
      accessibilityLabel={TEXT.link}
      hitSlop={6}
      style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, alignSelf: 'center', paddingHorizontal: 12, marginTop: 16, ...style, opacity: pressed ? 0.6 : 1 })}
    >
      <Ionicons name="chatbox-ellipses-outline" size={16} color={color} />
      <Text style={[typo('small', TEXT.link), { color, textDecorationLine: 'underline' }]}>{TEXT.link}</Text>
    </Pressable>
  );
}
