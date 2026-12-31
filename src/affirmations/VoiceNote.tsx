// "This phone has no Punjabi voice": shown where a voice was asked for and the phone cannot read some of the lines. The lines
// themselves are still shown. With it, how to add a voice, and the way that always works: the person's own recording.
import React from 'react';
import { Platform, Text, View } from 'react-native';
import { typo, useTheme } from '@/ui';
import { V } from './bgvoiceText';
import { t3, type L3 } from './notice';
import { unspoken } from './speak';
import { CAN_RECORD } from './storage';
import { useLineLang } from './useLineLang';
import { useVoices } from './voices';

export function VoiceNote({ texts, colour }: { texts: readonly string[]; colour?: string }) {
  const t = useTheme();
  const lang = useLineLang();
  const missing = unspoken(texts, useVoices());
  if (!missing.length) return null;
  const N = V.noVoice, web = Platform.OS === 'web';
  const says: L3[] = missing.map((l) => (web ? N.browser : N.phone)[l]);
  if (Platform.OS === 'android') says.push(N.addAndroid);
  else if (Platform.OS === 'ios' && missing.includes('hi')) says.push(N.addIphone);
  if (CAN_RECORD) says.push(N.record);
  return (
    <View accessibilityLiveRegion="polite" testID="no-voice" style={{ gap: 4, marginVertical: 8 }}>
      {says.map((s, i) => { const x = t3(s, lang); return <Text key={i} style={[typo('body', x), { color: colour ?? t.ink }]}>{x}</Text>; })}
    </View>
  );
}
