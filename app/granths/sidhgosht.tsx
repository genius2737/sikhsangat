// Sidh Gosht (Ramkali Mahala 1, Ang 938 to 946): its own row in Granths. The words and the meanings come from BaniDB
// through the Guru Granth Sahib reader (/sggs?ang=N), which shows Punjabi, English and Hindi as the person picks. Nothing
// is written here but the labels. The two SikhLive recordings are official links from the Paath list: they open
// from their own site inside the app, and no file is copied.
import React from 'react';
import { ScrollView, Text } from 'react-native';
import { router, Stack } from 'expo-router';
import { ArchGrid, ArchTile, ListGroup, ListItem, SectionTitle, column, typo, useTheme } from '@/ui';
import { useAppLang } from '@/onboarding/store';
import { useOfficialLinks } from '@/officiallinks/hooks';
import { openLink } from '@/links/open';

export const SIDH_GOSHT_FIRST = 938;
export const SIDH_GOSHT_LAST = 946;
// The ids of the two SikhLive recordings already in the Paath list (src/data/seed/paath_links.json).
export const SIDH_GOSHT_RECORDINGS = ['paath-sikhlive-sidh-gosht', 'paath-sikhlive-sidh-gost'];

type L3 = { en: string; pa: string; hi: string };
const W: Record<string, L3> = {
  title: { en: 'Sidh Gosht', pa: 'ਸਿਧ ਗੋਸਟਿ', hi: 'सिध गोसटि' },
  intro: {
    en: 'The talk of Guru Nanak Dev Ji with the Siddhs, in Raag Ramkali, Ang 938 to 946. The words and their meanings are read from BaniDB in Punjabi, English and Hindi.',
    pa: 'ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ ਦੀ ਸਿੱਧਾਂ ਨਾਲ ਗੋਸ਼ਟਿ, ਰਾਗ ਰਾਮਕਲੀ, ਅੰਗ ੯੩੮ ਤੋਂ ੯੪੬। ਸ਼ਬਦ ਅਤੇ ਅਰਥ ਬਾਣੀਡੀਬੀ ਤੋਂ ਪੰਜਾਬੀ, ਅੰਗਰੇਜ਼ੀ ਅਤੇ ਹਿੰਦੀ ਵਿੱਚ ਪੜ੍ਹੇ ਜਾਂਦੇ ਹਨ।',
    hi: 'गुरु नानक देव जी की सिद्धों से गोसटि, राग रामकली, अंग 938 से 946। शब्द और अर्थ बानीडीबी से पंजाबी, अंग्रेज़ी और हिंदी में पढ़े जाते हैं।',
  },
  read: { en: 'Read, Ang by Ang', pa: 'ਅੰਗ ਅੰਗ ਕਰਕੇ ਪੜ੍ਹੋ', hi: 'अंग-अंग करके पढ़ें' },
  ang: { en: 'Ang', pa: 'ਅੰਗ', hi: 'अंग' },
  listen: { en: 'Listen (SikhLive, official page)', pa: 'ਸੁਣੋ (ਸਿੱਖਲਾਈਵ, ਅਧਿਕਾਰਤ ਪੰਨਾ)', hi: 'सुनें (सिखलाइव, आधिकारिक पृष्ठ)' },
  none: { en: 'The recordings are not loaded yet.', pa: 'ਰਿਕਾਰਡਿੰਗਾਂ ਹਾਲੇ ਨਹੀਂ ਆਈਆਂ।', hi: 'रिकॉर्डिंग अभी नहीं आई हैं।' },
};
const num = (n: number, lang: string) => (lang === 'pa' ? String(n).replace(/\d/g, (d) => '੦੧੨੩੪੫੬੭੮੯'[+d]) : String(n));

export const sidhGoshtAngs = () => Array.from({ length: SIDH_GOSHT_LAST - SIDH_GOSHT_FIRST + 1 }, (_, i) => SIDH_GOSHT_FIRST + i);

export default function SidhGosht() {
  const t = useTheme();
  const lang = (useAppLang() as 'en' | 'pa' | 'hi') || 'en';
  const w = (k: string) => W[k][lang] ?? W[k].en;
  const { rows } = useOfficialLinks('paath_links');
  const recs = SIDH_GOSHT_RECORDINGS.map((id) => rows.find((r) => r.id === id)).filter(Boolean) as typeof rows;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20, paddingBottom: 48 }]}>
      <Stack.Screen options={{ title: w('title') }} />
      <Text style={[typo('body', w('intro')), { color: t.sub, marginBottom: 8 }]}>{w('intro')}</Text>
      <SectionTitle title={w('read')} />
      <ArchGrid>
        {sidhGoshtAngs().map((a) => (
          <ArchTile key={a} icon="book" label={`${w('ang')} ${num(a, lang)}`} onPress={() => router.push({ pathname: '/sggs', params: { ang: String(a) } })} />
        ))}
      </ArchGrid>
      <SectionTitle title={w('listen')} />
      {recs.length ? (
        <ListGroup>
          {recs.map((r) => (
            <ListItem key={r.id} label={r.title} detail={r.group} icon="musical-notes" onPress={() => openLink(r.url, { title: r.title, source: r.credit })} />
          ))}
        </ListGroup>
      ) : <Text style={[typo('small', w('none')), { color: t.sub }]}>{w('none')}</Text>}
    </ScrollView>
  );
}
