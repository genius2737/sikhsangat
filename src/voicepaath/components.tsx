// Voice Paath (feat_voice_paath): the strip under the reader's text with Start / Pause / Resume, This line again and Start
// again, and one calm line saying what is happening. The lit words themselves are drawn by the reader's own verse rows.
import React from 'react';
import { Text, View } from 'react-native';
import { Pill, type, typo, useTheme } from '@/ui';
import { ScrollRow } from '@/ScrollRow';
import { useAppLang } from '@/onboarding/store';
import { VOICE_TEXT } from './strings';
import type { VoicePaath } from './hooks';

export function VoiceBar({ vp }: { vp: VoicePaath }) {
  const t = useTheme();
  const L = VOICE_TEXT[useAppLang()];
  const note = vp.error ? L[vp.error] : vp.finished ? L.finished : vp.listening ? (vp.lost ? L.lost : L.listening) : vp.started ? L.pausedAt(vp.line + 1) : '';
  return (
    <View style={{ paddingHorizontal: 16, paddingTop: 10, borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.bg }} accessibilityLabel={L.button}>
      {note ? <Text style={[typo('small', note), { color: t.sub, marginBottom: 8 }]} accessibilityLiveRegion="polite">{note}</Text> : null}
      <ScrollRow compact contentContainerStyle={{ gap: 8, alignItems: 'center' }}>
        {vp.listening
          ? <Pill label={L.pause} icon="pause" active onPress={vp.pause} />
          : <Pill label={vp.started ? L.resume : L.start} icon="play" onPress={() => { vp.start(); }} />}
        {vp.started ? <Pill label={L.restartLine} icon="refresh" onPress={vp.restartLine} /> : null}
        {vp.started || vp.finished ? <Pill label={L.restart} icon="refresh" onPress={vp.restart} /> : null}
      </ScrollRow>
    </View>
  );
}
