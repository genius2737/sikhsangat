import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { GText, type, useTheme, radius } from '@/ui';
import { Icon } from '@/art/Icon';
import { LETTERS, type Letter } from '@/data/gurmukhi';

// The 35 letters as the paintee is written: five to a row in a ruled table.
export function LetterGrid({ letters = LETTERS, learned = [], selected, scale = 1, labelOf, onOpen }: {
  letters?: Letter[]; learned?: string[]; selected?: number | null; scale?: number; labelOf?: (l: Letter) => string; onOpen: (index: number) => void;
}) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', borderTopWidth: 1, borderLeftWidth: 1, borderColor: t.line, marginBottom: 16 }}>
      {letters.map((l, i) => {
        const known = learned.includes(l.glyph);
        const on = selected === i;
        return (
          <Pressable
            key={l.glyph}
            onPress={() => onOpen(i)}
            accessibilityRole="button"
            accessibilityLabel={labelOf ? labelOf(l) : `${l.name}${known ? ', learned' : ''}`}
            style={({ pressed }) => ({
              width: '20%',
              minHeight: 76 * scale,
              borderRightWidth: 1,
              borderBottomWidth: 1,
              borderColor: t.line,
              backgroundColor: on || known || pressed ? t.sand : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 4,
            })}
          >
            {known ? <Icon name="checkmark-circle" size={14} color={t.icon} style={{ position: 'absolute', top: 4, right: 4 }} /> : null}
            {/* The chosen letter also carries a gold rule, so it is not told by colour alone. */}
            {on ? <View style={{ position: 'absolute', left: 8, right: 8, bottom: 3, height: 3, borderRadius: radius.round, backgroundColor: t.accent }} /> : null}
            <GText size={28 * scale}>{l.glyph}</GText>
            <Text style={[type.small, { color: t.sub, fontSize: 13, lineHeight: 16 }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.92}>
              {l.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
