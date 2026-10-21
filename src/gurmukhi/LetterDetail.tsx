import React from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, P, useTheme } from '@/ui';
import { LETTERS } from '@/data/gurmukhi';
import { GURMUKHI_FONT } from './font';

type Props = {
  index: number | null;
  learned: string[];
  onToggleLearned: (glyph: string) => void;
  onChange: (index: number) => void;
  onClose: () => void;
};

export function LetterDetail({ index, learned, onToggleLearned, onChange, onClose }: Props) {
  const t = useTheme();
  const letter = index === null ? null : LETTERS[index];
  const known = letter ? learned.includes(letter.glyph) : false;
  const step = (d: number) => index !== null && onChange((index + d + LETTERS.length) % LETTERS.length);

  return (
    <Modal visible={letter !== null} animationType="slide" onRequestClose={onClose} presentationStyle="pageSheet">
      {letter ? (
        <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 48 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <P muted>
              Letter {index! + 1} of {LETTERS.length}
            </P>
            <Pressable onPress={onClose} accessibilityLabel="Close" hitSlop={8} style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="close" size={26} color={t.ink} />
            </Pressable>
          </View>

          <View style={{ alignItems: 'center', marginVertical: 12 }}>
            <Text style={{ color: t.ink, fontSize: 140, lineHeight: 190, fontFamily: GURMUKHI_FONT }}>{letter.glyph}</Text>
            <Text style={{ color: t.ink, fontSize: 26, fontWeight: '800' }}>{letter.name}</Text>
            <P muted>{letter.roman}</P>
            <P style={{ marginTop: 8, textAlign: 'center' }}>Sound: {letter.sound}</P>
            {letter.note ? <P muted style={{ marginTop: 4, textAlign: 'center' }}>{letter.note}</P> : null}
          </View>

          {letter.examples.length ? (
            <Card>
              <P muted style={{ marginBottom: 6 }}>Example words</P>
              {letter.examples.map((e) => (
                <View key={e.word} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 6 }}>
                  <Text style={{ color: t.ink, fontSize: 30, minWidth: 96, fontFamily: GURMUKHI_FONT }}>{e.word}</Text>
                  <View style={{ flex: 1 }}>
                    <P>{e.roman}</P>
                    <P muted>{e.meaning}</P>
                  </View>
                </View>
              ))}
            </Card>
          ) : null}

          <P muted style={{ textAlign: 'center', marginBottom: 12 }}>Audio for each letter may come in a later update.</P>

          <Button title={known ? 'Learned ✓  (tap to undo)' : 'Mark as learned'} tone={known ? 'ghost' : 'primary'} onPress={() => onToggleLearned(letter.glyph)} />
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
            <View style={{ flex: 1 }}>
              <Button title="‹ Previous" tone="ghost" onPress={() => step(-1)} />
            </View>
            <View style={{ flex: 1 }}>
              <Button title="Next ›" tone="ghost" onPress={() => step(1)} />
            </View>
          </View>
        </ScrollView>
      ) : null}
    </Modal>
  );
}
