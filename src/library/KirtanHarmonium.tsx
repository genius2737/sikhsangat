// Play harmonium along (brief 9 and 11, C-4): the harmonium keys on the karaoke card, while the kirtan recording keeps
// playing and the lines stay lit, and while a take is being recorded. Shown only with Learn Harmonium switched on.
//
// Honest limits, said on screen:
//  - No tutor guidance here: the keys are free to play by ear. When this recording is one of the shabads in Learn
//    Harmonium (feat_harmonium_shabads), the card says so and opens that lesson, where its notes are taught line by line.
//  - The recording's key is not known: the singer sets Sa by ear, and there is no drone (one in another key clashes).
//  - The take records the harmonium only through the microphone: with headphones on, only the singing is recorded
//    unless the phone's speaker plays the harmonium. The harmonium is not scored here (Learn Harmonium scores it).
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { SwitchRow, typo, useTheme } from '@/ui';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { LISTEN_IN_CONTEXT } from '@/listen/words';
import { lazyPiece } from '@/page/LazyPage';
import { harmonium as harmoniumPart } from '@/page/areas';

const HarmoniumKeys = lazyPiece<{ trackId: string }>(() => harmoniumPart((m) => m.HarmoniumKeys));

export default function KirtanHarmonium({ trackId }: { trackId: string }) {
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  const harmonium = lang === 'en' ? 'Harmonium' : LISTEN_IN_CONTEXT.Harmonium[lang];
  const [on, setOn] = useState(false);
  return (
    <View style={{ marginTop: 16 }}>
      <Text style={[typo('label', harmonium), { color: t.onNavy, marginBottom: 4 }]}>{harmonium}</Text>
      <SwitchRow label={ct('Play harmonium along')} detail={ct('The kirtan keeps playing')} value={on} onChange={setOn} labelStyle={{ color: t.onNavy }} detailColor={t.onNavySub} />
      {on ? <HarmoniumKeys trackId={trackId} /> : null}
    </View>
  );
}
