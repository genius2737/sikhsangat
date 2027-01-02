// Sidh Gosht (Ramkali Mahala 1, Ang 938 to 946): its own row in Granths. The words and the meanings come from BaniDB
// through the Guru Granth Sahib reader (/sggs?ang=N), which shows Punjabi, English and Hindi as the person picks. Nothing
// is written here but the labels. The two SikhLive recordings are official links from the Paath list: they open
// from their own site inside the app, and no file is copied.
import React from 'react';
import { ScrollView, Text } from 'react-native';
import { router, Stack } from 'expo-router';
import { useMiniPlayerSpace } from '@/listen/placement';
import { ArchGrid, ArchTile, ListGroup, ListItem, SectionTitle, gridColumn, typo, useTheme } from '@/ui';
import { useAppLang } from '@/onboarding/store';
import { useOfficialLinks } from '@/officiallinks/hooks';
import { WithSave } from '@/favourites/FavSheet';
import { saveLink } from '@/favourites/recordings';
import { openLink } from '@/links/open';
import { openBani } from '@/gutkas/components';
import { GoOn } from '@/sggs/GoOn';
import { useChrome } from '@/chrome/useChrome';
import { SIDH_GOSHT_WORDS as W } from '@/officiallinks/words';

export const SIDH_GOSHT_FIRST = 938;
export const SIDH_GOSHT_LAST = 946;
// The ids of the two SikhLive recordings already in the Paath list (src/data/seed/paath_links.json).
export const SIDH_GOSHT_RECORDINGS = ['paath-sikhlive-sidh-gosht', 'paath-sikhlive-sidh-gost'];

// The whole of it is one of BaniDB's banis: read without a break, with its recordings. An Ang by itself shows the end of
// Dakhni Oankar above it (938) and what comes after it (946).
export const SIDH_GOSHT_BANI = 34;

export const sidhGoshtAngs = () => Array.from({ length: SIDH_GOSHT_LAST - SIDH_GOSHT_FIRST + 1 }, (_, i) => SIDH_GOSHT_FIRST + i);

export default function SidhGosht() {
  const t = useTheme();
  const extra = useMiniPlayerSpace();
  const lang = (useAppLang() as 'en' | 'pa' | 'hi') || 'en';
  const w = (k: keyof typeof W) => W[k][lang] ?? W[k].en;
  const ct = useChrome();
  const { rows, state } = useOfficialLinks('paath_links');
  const recs = SIDH_GOSHT_RECORDINGS.map((id) => rows.find((r) => r.id === id)).filter(Boolean) as typeof rows;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[gridColumn, { padding: 20, paddingBottom: 48 + extra }]}>
      <Stack.Screen options={{ title: w('title') }} />
      <Text style={[typo('body', w('intro')), { color: t.sub, marginBottom: 8 }]}>{w('intro')}</Text>
      <GoOn title={ct('Read the whole of it')} onPress={() => openBani(SIDH_GOSHT_BANI)} />
      <SectionTitle title={w('read')} />
      <ArchGrid>
        {sidhGoshtAngs().map((a) => (
          <ArchTile key={a} icon="book" label={`${w('ang')} ${a}`} onPress={() => router.push({ pathname: '/sggs', params: { ang: String(a) } })} />
        ))}
      </ArchGrid>
      {/* The Paath list switched off by the owner, or its two rows hidden there: no heading over nothing. */}
      {recs.length || state === 'loading' || state === 'failed' ? <SectionTitle title={w('listen')} /> : null}
      {recs.length ? (
        <ListGroup>
          {recs.map((r) => (
            <WithSave key={r.id} item={saveLink(r.url, r.title, r.group)} name={w('title')}>
            <ListItem label={w('title')} detail={r.group} a11y={`${w('title')}. ${r.group}`} icon="musical-notes" onPress={() => openLink(r.url, { title: w('title'), kept: r.title, source: r.credit })} />
            </WithSave>
          ))}
        </ListGroup>
      ) : state === 'loading' || state === 'failed' ? <Text style={[typo('small', w('none')), { color: t.sub }]}>{w('none')}</Text> : null}
    </ScrollView>
  );
}
