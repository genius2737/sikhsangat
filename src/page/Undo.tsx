// "Removed. Undo": the line shown after a step that changes saved data at one tap. `offer` says what was done and how to
// take it back; the line stays until the next one, until Undo is pressed, or until the page is left. `bar` goes near
// where the tap was.
import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { Button, MIN_TOUCH, radius, space, typo, useTheme } from '@/ui';

export function useUndo(word: string) {
  const t = useTheme();
  const [now, setNow] = useState<{ text: string; run: () => void } | null>(null);
  const offer = useCallback((text: string, run: () => void) => setNow({ text, run }), []);
  const clear = useCallback(() => setNow(null), []);
  const bar = now ? (
    <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: t.sand, borderRadius: radius.card, paddingLeft: space.lg, minHeight: MIN_TOUCH, marginVertical: space.sm }}>
      <Text style={[typo('small', now.text), { color: t.ink, flex: 1 }]}>{now.text}</Text>
      <Button title={word} tone="ghost" onPress={() => { now.run(); setNow(null); }} />
    </View>
  ) : null;
  return { offer, clear, bar };
}
