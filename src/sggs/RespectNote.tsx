import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Modal } from '@/page/Modal';
import { useChrome } from '@/chrome/useChrome';
import { Button, GText, radius, typo, useIconText, useTheme } from '@/ui';
import { Divider } from '@/art/ornament';

const POINTS = [
  'Gurbani is the living word of the Guru. Read it with love and a calm mind.',
  'If you can, cover your head and read with clean hands.',
  'Keep the phone off the floor and out of unclean places while Gurbani is on the screen.',
  'The meaning is an interpretation to help understanding. The Gurmukhi is the Guru’s word.',
];

// Shown once, the first time the reader is opened.
export function RespectNote({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const t = useTheme();
  const it = useIconText();
  const ct = useChrome();
  const heading = ct('Respect while reading');
  const courtesy = ct('Text courtesy of BaniDB (banidb.com).');
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(12,23,24,0.55)', justifyContent: 'center', padding: 20 }}>
        <View accessibilityViewIsModal style={{ backgroundColor: t.card, borderRadius: radius.sheet, padding: 24, maxHeight: '85%', width: '100%', maxWidth: 480, alignSelf: 'center' }}>
          <ScrollView contentContainerStyle={{ padding: 6 }} style={{ margin: -6 }}>
            <GText size={22} bold style={{ textAlign: 'center' }}>ਸਤਿਕਾਰ ਸਹਿਤ</GText>
            <Text accessibilityRole="header" style={[typo('title', heading), { color: t.ink, textAlign: 'center', marginBottom: 0 }]}>{heading}</Text>
            <Divider style={{ marginVertical: 16 }} />
            {POINTS.map((p) => (
              <View key={p} style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}>
                <Text style={[typo('body', ct(p)), { color: it }]}>{'•'}</Text>
                <Text style={[typo('body', ct(p)), { color: t.ink, flex: 1 }]}>{ct(p)}</Text>
              </View>
            ))}
            <Text style={[typo('small', courtesy), { color: t.sub, marginTop: 4, marginBottom: 18 }]}>{courtesy}</Text>
            <Button title={ct('I understand')} onPress={onClose} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
