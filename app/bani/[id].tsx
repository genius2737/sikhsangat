import React from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Reader } from '@/Reader';
import { getBani } from '@/api/banidb';
import { NITNEM } from '@/data/nitnem';
import { baniTopic } from '@/vyakhya/logic';
import { VyakhyaPanel } from '@/vyakhya/Panel';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { ListenPanel, NoBaniAudioNote, useBaniRecordings } from '@/paath/components';
import { Fold } from '@/reader/Fold';
import { useAppLang } from '@/onboarding/store';
import { tr } from '@/paath/logic';
import { useVyakhyaSaved } from '@/vyakhya/store';
import { useContent } from '@/content';

export default function BaniScreen() {
  const { id, title } = useLocalSearchParams<{ id: string; title?: string }>();
  // Vyakhya (feat_vyakhya, off by default): Path only / Path with vyakhya above the text of each Nitnem bani.
  const bani = NITNEM.find((b) => b.id === Number(id));
  const { on } = useContent();
  const lang = useAppLang();
  const { saved } = useVyakhyaSaved();
  // Paath audio (feat_paath_audio, on by default since 21 Dec 2026): Listen on the official player, when there is one. Both stay folded,
  // so the bani starts at the top of the page; someone who reads with vyakhya finds it open.
  const paath = useBaniRecordings(Number(id)).items.length > 0;
  const vyakhya = on('vyakhya') && !!bani;
  // One honest line, only when neither the official links nor the Library has a recording of this bani (with Paath
  // audio or feat_bani_audio_fix on).
  const noAudio = (on('paath_audio') || on('bani_audio_fix')) && Number(id) > 0 ? <NoBaniAudioNote baniId={Number(id)} /> : null;
  const folded = paath || vyakhya ? (
    <Fold label={[paath ? tr('listenTitle', lang) : null, vyakhya ? tr('vyakhya', lang) : null].filter(Boolean).join(' · ')} startOpen={vyakhya && saved.mode === 'vyakhya'}>
      {paath ? <ListenPanel baniId={Number(id)} /> : null}
      {vyakhya ? <VyakhyaPanel topic={baniTopic(bani)} baniId={bani.id} inReader /> : null}
    </Fold>
  ) : null;
  const header = folded || noAudio ? <>{noAudio}{folded}</> : undefined;
  // Send feedback (feat_feedback, off by default): the link renders nothing while it is off.
  return (<><Stack.Screen options={{ title: title || 'Bani' }} /><Reader id={'bani:' + id} load={() => getBani(Number(id))} baniId={Number(id) || undefined} header={header} footer={<FeedbackLink screen="bani" />} /></>);
}
