import React from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Reader } from '@/Reader';
import { getBani, type Verse } from '@/api/banidb';
import { NITNEM } from '@/data/nitnem';
import { baniTopic } from '@/vyakhya/logic';
import { VyakhyaPanel } from '@/vyakhya/Panel';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { useGutka } from '@/readaudio/useGutka';
import { Fold } from '@/reader/Fold';
import { useAppLang } from '@/onboarding/store';
import { readerTitle, tr } from '@/paath/logic';
import { useVyakhyaSaved } from '@/vyakhya/store';
import { useContent } from '@/content';
import { useApp } from '@/store';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { nitnemOverride } from '@/dailyquote/meaning';
import type { MeaningPrefs } from '@/library/rowsLogic';
import { NextBani } from '@/nitnem/NextBani';
import { baniIn } from '@/nitnem/baniIn';
import { baniKey } from '@/gutkas/logic';

// One Nitnem bani in the reader, with its recordings and its Vyakhya panel. Used by the bani screen (below) and by
// the Amritvela routine (app/amritvela-routine/read.tsx), which adds its own step bar above (`top`) and its Next button
// below (`after`). `id` is the BaniDB bani id as a string, as in the route. `readerId` and `load` are for a bani that is
// not one of the seven (Ardas in the routine): it keeps the key and the text of the reader the Nitnem tab opens it in.
export function BaniView({ id, top, after, readerId, load, part }: { id: string; part?: React.ComponentProps<typeof Reader>['part']; top?: React.ReactNode; after?: React.ReactNode; readerId?: string; load?: () => Promise<Verse[]> }) {
  // Vyakhya (feat_vyakhya, off by default): Paath only / Paath with vyakhya above the text of each Nitnem bani.
  const bani = NITNEM.find((b) => b.id === Number(id));
  const { on } = useContent();
  const lang = useAppLang();
  const ct = useChrome();
  const { saved } = useVyakhyaSaved();
  // Its recordings (the player at the foot, the official ones folded above the text, or the line that says there are none)
  // are the Reader's, as on every reading page (src/readaudio). Vyakhya stays folded, so the bani starts at the top of the
  // page; someone who reads with it finds it open.
  const vyakhya = on('vyakhya') && !!bani;
  const folded = vyakhya ? (
    <Fold label={tr('vyakhya', lang)} startOpen={saved.mode === 'vyakhya'}>
      <VyakhyaPanel topic={baniTopic(bani)} baniId={bani.id} inReader />
    </Fold>
  ) : null;
  const header = <>{top}{folded}</>;
  const gutka = useGutka(Number(id) || null); // opened from a list of banis: the recordings play on through it
  // Meaning language by section (feat_meaning_by_section, off by default): a Nitnem bani (one of the Nitnem list, or the
  // routine's Ardas) uses Nitnem's own meanings from Settings when the person made that choice; otherwise the shared one.
  const { state, setSetting, isFav } = useApp();
  const own = nitnemOverride(state.settings.nitnemMeanings, on('meaning_by_section'), !!bani || !!readerId);
  const meanings = own ? { choice: own, set: (p: MeaningPrefs) => setSetting('nitnemMeanings', p) } : undefined;
  // `version`: which version this is, as the source marks it: getBani asks BaniDB for its SGPC version (M6).
  // Send feedback (feat_feedback, off by default): the link renders nothing while it is off.
  // One bani, one place and one heart, whichever list opened it: Asa di Vaar read here (Paath audio) is the one of Gutkas and
  // Pothi Sahib. A heart given here before 30 Dec 2026 has the old key, and still counts and can be taken away.
  const known = Number(id) > 0 ? baniKey(Number(id)) : 'bani:' + id;
  return <Reader id={readerId ?? known} saveKey={!readerId && isFav('bani:' + id) ? 'bani:' + id : undefined} load={load ?? (() => getBani(Number(id)))} baniId={Number(id) || undefined} gutka={gutka} part={part} version={load ? undefined : ct('SGPC length')} header={header} footer={<>{after ?? <NextBani gutka={gutka} />}<FeedbackLink screen="bani" /></>} meanings={meanings} />;
}

export default function BaniScreen() {
  const { id, title } = useLocalSearchParams<{ id: string | string[]; title?: string | string[] }>();
  // A link with no title (Gutkas) names the bani; a parameter given twice arrives as an array, and the first counts.
  const one = Array.isArray(id) ? id[0] ?? '' : id;
  // Named in the app language only where the top bar is (feat_header_i18n), like every other screen name there.
  const { on } = useContent();
  const app = useChromeLang();
  const lang = on('header_i18n') ? app : 'en';
  const ct = useChrome();
  const named = readerTitle(title, one); // 'Bani': no name of ours for it
  return (<><Stack.Screen options={{ title: named === 'Bani' ? ct('Bani') : baniIn(lang, one, named) }} /><BaniView id={one} /></>);
}
