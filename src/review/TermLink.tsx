import React from 'react';
import { Pressable, Text } from 'react-native';
import { router } from 'expo-router';
import { plain } from '@/words/own';
import { MIN_TOUCH, type, typo, useTheme } from '@/ui';

// A short "What is a Pothi?" link that opens Sikh terms on that word (app/terms.tsx reads ?q=).
export function TermLink({ term, label }: { term: string; label?: string }) {
  const t = useTheme();
  const text = label ?? plain('What is a {term}?', { term });
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={text} onPress={() => router.push({ pathname: '/terms', params: { q: term } })}
      style={{ minHeight: MIN_TOUCH, justifyContent: 'center', alignSelf: 'flex-start' }}>
      <Text style={[typo('small', text), { color: t.ink, textDecorationLine: 'underline' }]}>{text}</Text>
    </Pressable>
  );
}
