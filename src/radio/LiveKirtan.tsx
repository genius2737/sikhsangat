// The first thing on Listen and Radio while nothing plays: live kirtan from Sri Harmandir Sahib, one big press away. The
// station is the dashboard's own (darbarSahib in ./logic.ts); with none listed there is no card.
import React from 'react';
import { Button, Card, typo, useTheme } from '@/ui';
import { Text } from 'react-native';
import { useChrome } from '@/chrome/useChrome';

export function LiveKirtan({ onPlay, children }: { onPlay: () => void; children?: React.ReactNode }) {
  const t = useTheme();
  const ct = useChrome();
  const title = ct('Live kirtan from Sri Harmandir Sahib');
  return (
    <Card style={{ marginBottom: 20 }}>
      <Text accessibilityRole="header" style={[typo('title', title, 22), { color: t.ink, textAlign: 'center' }]}>{title}</Text>
      <Text style={[typo('small', ct('Straight from Amritsar')), { color: t.sub, textAlign: 'center', marginTop: 2 }]}>{ct('Straight from Amritsar')}</Text>
      <Button title={ct('Listen live')} icon="play" tone="accent" onPress={onPlay} accessibilityLabel={`${ct('Listen live')}: ${title}`} style={{ minHeight: 60, marginTop: 14 }} />
      {children}
    </Card>
  );
}
