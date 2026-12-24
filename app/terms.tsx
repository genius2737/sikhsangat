import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { H, P, column, type, typo, useTheme } from '@/ui';
import { EmptySaved, EmptySearch } from '@/art';
import { StateNote, EntryRow, SearchField } from '@/page/parts';
import { useContent } from '@/content';
import { LangPills, ReviewGate, Sources, useLang } from '@/review/components';
import { useChrome } from '@/chrome/useChrome';
import { FLAG, filterTerms, termMeaning, toTerms } from '@/review/logic';

// Sikh terms and meanings (feat_sikh_terms, waiting for review: backend/review.js). Searchable in English, Punjabi and
// Hindi; the meaning shows in the chosen language. Part of Sikh History.
export default function Terms() {
  const t = useTheme();
  const ct = useChrome();
  const { content } = useContent();
  const all = useMemo(() => toTerms(content.sikh_terms), [content.sikh_terms]);
  const params = useLocalSearchParams<{ q?: string }>(); // from a TermLink: the word to look up
  const [q, setQ] = useState(typeof params.q === 'string' ? params.q.slice(0, 40) : '');
  const [lang, setLang] = useLang('terms');
  const [open, setOpen] = useState<string | null>(null);
  const list = useMemo(() => filterTerms(all, q), [all, q]);
  const count = list.length === 1 ? ct('1 term') : ct('{n} terms', { n: list.length });
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20, paddingBottom: 48 }]} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: ct('Sikh terms and meanings') }} />
      <H>{ct('Sikh terms and meanings')}</H>
      <P muted style={{ marginBottom: 12 }}>{ct('Words you hear at the gurdwara, explained simply. Search in English, ਪੰਜਾਬੀ or हिंदी.')}</P>
      <ReviewGate flag={FLAG.terms} name="Sikh terms">
        <LangPills lang={lang} onChange={setLang} />
        <SearchField value={q} onChangeText={setQ} placeholder={ct('Search a word')} accessibilityLabel={ct('Search Sikh terms')} autoCapitalize="none" style={{ marginVertical: 12 }} />
        <Text accessibilityLiveRegion="polite" style={[typo('small', count), { color: t.sub, marginBottom: 8 }]}>{count}</Text>
        {list.map((x) => (
          <EntryRow key={x.id} label={`${x.term}: ${termMeaning(x, lang)}`} onPress={() => setOpen(open === x.id ? null : x.id)} expanded={open === x.id} mark={open === x.id ? 'chevron-up' : 'chevron-down'}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: 10 }}>
              <Text style={[typo('heading', x.term), { color: t.ink }]}>{x.term}</Text>
              <Text style={[typo('body', x.gurmukhi), { color: t.ink }]}>{x.gurmukhi}</Text>
              {x.hindi ? <Text style={[typo('body', x.hindi), { color: t.sub }]}>{x.hindi}</Text> : null}
            </View>
            <Text style={[typo('body', termMeaning(x, lang)), { color: t.ink, marginTop: 4 }]}>{termMeaning(x, lang)}</Text>
            {open === x.id ? <Sources list={x.sources} /> : null}
          </EntryRow>
        ))}
        {list.length ? null : <StateNote art={all.length ? EmptySearch : EmptySaved} body={ct(all.length ? 'Nothing matches. Try another word.' : 'Nothing has been published here yet. Please check back soon.')} />}
      </ReviewGate>
    </ScrollView>
  );
}
