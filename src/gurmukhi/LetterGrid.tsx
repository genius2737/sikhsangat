import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GText, radius, type, useTheme } from '@/ui';
import { LETTERS } from '@/data/gurmukhi';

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
              borderRadius: radius.chip,
              borderWidth: 1,
              borderColor: known ? t.accent : t.line,
              backgroundColor: t.card,
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 6,
            }}
          >
            {known ? (
              <Ionicons name="checkmark-circle" size={14} color={t.icon} style={{ position: 'absolute', top: 4, right: 4 }} />
            ) : null}
            <GText size={30} style={{ lineHeight: 44 }}>{l.glyph}</GText>
            <Text style={[type.small, { color: t.sub, fontSize: 13, lineHeight: 16 }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.92}>
              {l.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
