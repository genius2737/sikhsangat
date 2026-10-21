import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/ui';
import { LETTERS } from '@/data/gurmukhi';
import { GURMUKHI_FONT } from './font';

export function LetterGrid({ learned, onOpen }: { learned: string[]; onOpen: (index: number) => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
      {LETTERS.map((l, i) => {
        const known = learned.includes(l.glyph);
        return (
          <Pressable
            key={l.glyph}
            onPress={() => onOpen(i)}
            accessibilityRole="button"
            accessibilityLabel={`${l.name}${known ? ', learned' : ''}`}
            style={{
              width: '18.4%',
              minHeight: 72,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: known ? t.accent : t.line,
              backgroundColor: t.card,
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 6,
            }}
          >
            {known ? (
              <Ionicons name="checkmark-circle" size={14} color={t.accent} style={{ position: 'absolute', top: 4, right: 4 }} />
            ) : null}
            <Text style={{ color: t.ink, fontSize: 30, fontFamily: GURMUKHI_FONT }}>{l.glyph}</Text>
            <Text style={{ color: t.sub, fontSize: 11 }} numberOfLines={1}>
              {l.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
