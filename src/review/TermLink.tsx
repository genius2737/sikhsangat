import React from 'react';
import { Pressable, Text } from 'react-native';
import { router } from 'expo-router';
import { useContent } from '@/content';
import { plain } from '@/words/own';
import { toTerms } from './logic';
import { MIN_TOUCH, type, typo, useTheme } from '@/ui';

// A short "What is a Pothi?" link that opens Sikh terms on that word (app/terms.tsx reads ?q=). Shown once
// that word is published there: before, it would open an empty page.
export function TermLink({ term, label }: { term: string; label?: string }) {
  const t = useTheme();
  const { content } = useContent();
  if (!toTerms(content.sikh_terms).some((x) => x.term === term)) return null;
  const text = label ?? plain('What is a {term}?', { term });
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={text} onPress={() => router.push({ pathname: '/terms', params: { q: term } })}
      style={{ minHeight: MIN_TOUCH, justifyContent: 'center', alignSelf: 'flex-start' }}>
      <Text style={[typo('small', text), { color: t.ink, textDecorationLine: 'underline' }]}>{text}</Text>
    </Pressable>
  );
}
