import React from 'react';
import { Text } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Reader } from '@/Reader';
import { getBani, type Verse } from '@/api/banidb';
import { NITNEM } from '@/data/nitnem';
import { baniTopic } from '@/vyakhya/logic';
import { VyakhyaPanel } from '@/vyakhya/Panel';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { ListenPanel, NoBaniAudioNote, useBaniRecordings } from '@/paath/components';
import { Fold } from '@/reader/Fold';
import { useAppLang } from '@/onboarding/store';
import { readerTitle, tr } from '@/paath/logic';
import { useVyakhyaSaved } from '@/vyakhya/store';
import { useContent } from '@/content';
import { useApp } from '@/store';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { typo, useTheme } from '@/ui';
import { nitnemOverride } from '@/dailyquote/meaning';
import type { MeaningPrefs } from '@/library/rowsLogic';
import { baniIn } from '@/nitnem/baniIn';

// One Nitnem bani in the reader, with its Listen and Vyakhya panels. Used by the bani screen (below) and by
// the Amritvela routine (app/amritvela-routine/read.tsx), which adds its own step bar above (`top`) and its Next button
// below (`after`). `id` is the BaniDB bani id as a string, as in the route. `readerId` and `load` are for a bani that is
// not one of the seven (Ardas in the routine): it keeps the key and the text of the reader the Nitnem tab opens it in.
export function BaniView({ id, top, after, readerId, load }: { id: string; top?: React.ReactNode; after?: React.ReactNode; readerId?: string; load?: () => Promise<Verse[]> }) {
  // Vyakhya (feat_vyakhya, off by default): Path only / Path with vyakhya above the text of each Nitnem bani.
  const bani = NITNEM.find((b) => b.id === Number(id));
  const { on } = useContent();
  const lang = useAppLang();
  const t = useTheme();
  const ct = useChrome();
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
  // Which version this is, as the source marks it: getBani asks BaniDB for its SGPC version (M6).
  const version = load ? null : <Text style={[typo('small', ct('SGPC length')), { color: t.sub, textAlign: 'center', marginBottom: 12 }]}>{ct('SGPC length')}</Text>;
  const header = <>{top}{version}{noAudio}{folded}</>;
  // Meaning language by section (feat_meaning_by_section, off by default): a Nitnem bani (one of the Nitnem list, or the
  // routine's Ardas) uses Nitnem's own meanings from Settings when the person made that choice; otherwise the shared one.
  const { state, setSetting } = useApp();
  const own = nitnemOverride(state.settings.nitnemMeanings, on('meaning_by_section'), !!bani || !!readerId);
  const meanings = own ? { choice: own, set: (p: MeaningPrefs) => setSetting('nitnemMeanings', p) } : undefined;
  // Send feedback (feat_feedback, off by default): the link renders nothing while it is off.
  return <Reader id={readerId ?? 'bani:' + id} load={load ?? (() => getBani(Number(id)))} baniId={Number(id) || undefined} header={header} footer={<>{after}<FeedbackLink screen="bani" /></>} meanings={meanings} />;
}

export default function BaniScreen() {
  const { id, title } = useLocalSearchParams<{ id: string | string[]; title?: string | string[] }>();
  // A link with no title (Gutkas) names the bani; a parameter given twice arrives as an array, and the first counts.
  const one = Array.isArray(id) ? id[0] ?? '' : id;
  // Named in the app language only where the top bar is (feat_header_i18n), like every other screen name there.
  const { on } = useContent();
  const app = useChromeLang();
  const lang = on('header_i18n') ? app : 'en';
  return (<><Stack.Screen options={{ title: baniIn(lang, one, readerTitle(title, one)) }} /><BaniView id={one} /></>);
}
