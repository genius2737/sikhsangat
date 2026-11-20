import React from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Reader } from '@/Reader';
import { getBani } from '@/api/banidb';
import { NITNEM } from '@/data/nitnem';
import { baniTopic } from '@/vyakhya/logic';
import { VyakhyaPanel } from '@/vyakhya/Panel';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { ListenPanel } from '@/paath/components';

export default function BaniScreen() {
  const { id, title } = useLocalSearchParams<{ id: string; title?: string }>();
  // Vyakhya (feat_vyakhya, off by default): Path only / Path with vyakhya above the text of each Nitnem bani.
  const bani = NITNEM.find((b) => b.id === Number(id));
  const header = bani ? <VyakhyaPanel topic={baniTopic(bani)} baniId={bani.id} inReader /> : undefined;
  // Send feedback (feat_feedback, off by default): the link renders nothing while it is off.
  // Paath audio (feat_paath_audio, off by default): Listen on the official player; renders nothing while it is off.
  const listen = Number(id) > 0 ? <ListenPanel baniId={Number(id)} /> : null;
  const withFeedback = <>{listen}{header}<FeedbackLink screen="bani" style={{ marginTop: 0, marginBottom: 16 }} /></>;
  return (<><Stack.Screen options={{ title: title || 'Bani' }} /><Reader id={'bani:' + id} load={() => getBani(Number(id))} baniId={Number(id) || undefined} header={withFeedback} /></>);
}
