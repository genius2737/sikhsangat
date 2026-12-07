import React from 'react';
import { Modal, ScrollView, Text, View } from 'react-native';
import { Button, GText, type, useIconText, useTheme } from '@/ui';

const POINTS = [
  'Gurbani is the living word of the Guru. Read it with love and a calm mind.',
  'If you can, cover your head and read with clean hands.',
  'Keep the phone off the floor and out of unclean places while Gurbani is on the screen.',
  'The English is an interpretation to help understanding. The Gurmukhi is the Guru’s word.',
];

// Shown once, the first time the reader is opened.
export function RespectNote({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const t = useTheme();
  const it = useIconText();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(12,23,24,0.55)', justifyContent: 'center', padding: 20 }}>
        <View accessibilityViewIsModal style={{ backgroundColor: t.card, borderRadius: 24, padding: 22, maxHeight: '85%' }}>
          <ScrollView>
            <GText size={22} bold style={{ lineHeight: 36, textAlign: 'center' }}>ਸਤਿਕਾਰ ਸਹਿਤ</GText>
            <Text accessibilityRole="header" style={[type.title, { color: t.ink, textAlign: 'center', marginBottom: 14 }]}>Respect while reading</Text>
            {POINTS.map((p) => (
              <View key={p} style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}>
                <Text style={[type.body, { color: it }]}>{'•'}</Text>
                <Text style={[type.body, { color: t.ink, flex: 1 }]}>{p}</Text>
              </View>
            ))}
            <Text style={[type.small, { color: t.sub, marginTop: 4, marginBottom: 18 }]}>Text courtesy of BaniDB (banidb.com).</Text>
            <Button title="I understand" onPress={onClose} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
