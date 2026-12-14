// The top of a Guru page when feat_guru_images is on: an approved, licensed picture (src/credits/records.ts), or when
// there is none, a plain text and symbol card. Never used behind text. No picture is approved yet, so today every
// Guru shows the card.
import React from 'react';
import { Text, View } from 'react-native';
import { Khanda } from '@/art/Symbols';
import { raised, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { guruImageFor } from '@/credits/records';

export function GuruPortrait({ name, id }: { name: string; id: string }) {
  const t = useTheme();
  const { on } = useContent();
  if (!on('guru_images')) return null;
  const rec = guruImageFor(id);
  // Approved pictures are bundled by hand next to their record; none exists yet.
  void rec;
  return (
    <View accessible accessibilityLabel={name} style={[raised(t), { alignItems: 'center', paddingVertical: 20, marginBottom: 20, gap: 8 }]}>
      <Khanda size={56} />
      <Text style={[type.small, { color: t.sub }]}>No picture is shown for this Guru</Text>
    </View>
  );
}
