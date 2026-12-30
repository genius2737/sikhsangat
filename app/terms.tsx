import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Cols, P, gridColumn, type, typo, useTheme } from '@/ui';
import { EmptySearch } from '@/art';
import { StateNote, EntryRow, SearchField } from '@/page/parts';
import { useContent } from '@/content';
import { NothingYet, ReviewGate, Sources } from '@/review/components';
import { WordLangChooser } from '@/reading/LanguageChooser';
import { InLangs } from '@/reading/Written';
import { useWordLangs } from '@/reading/letters';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { FLAG, filterTerms, termMeaning, termNamed, toTerms } from '@/review/logic';

// Sikh terms and meanings (feat_sikh_terms, waiting for review: backend/review.js). Searchable in English, Punjabi and
// Hindi; the meaning shows in the chosen language. Part of Sikh History.
export default function Terms() {
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  const { content } = useContent();
  const all = useMemo(() => toTerms(content.sikh_terms), [content.sikh_terms]);
  const params = useLocalSearchParams<{ q?: string }>(); // from a TermLink: the word to look up
  const [q, setQ] = useState(typeof params.q === 'string' ? params.q.slice(0, 40) : '');
  const [langs] = useWordLangs();
  const [open, setOpen] = useState<string | null>(() => all.find((x) => termNamed(x, q))?.id ?? null); // the word asked for stands open
  const list = useMemo(() => filterTerms(all, q), [all, q]);
  const count = list.length === 1 ? ct('1 word') : ct('{n} words', { n: list.length });
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[gridColumn, { padding: 20, paddingBottom: 48 }]} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: ct('Sikh terms and meanings') }} />
      <ReviewGate flag={FLAG.terms} name="Sikh terms and meanings">
        {all.length ? <>
        <P muted>{ct('Words you hear at the gurdwara, explained simply. Search in English, Punjabi or Hindi.')}</P>
        <SearchField value={q} onChangeText={setQ} placeholder={ct('Search a word')} accessibilityLabel={ct('Search Sikh terms')} autoCapitalize="none" style={{ marginVertical: 12 }} />
        <WordLangChooser style={{ marginBottom: 12 }} />
        <Text accessibilityLiveRegion="polite" style={[typo('small', count), { color: t.sub, marginBottom: 8 }]}>{count}</Text>
        <Cols gap={24}>
        {list.map((x) => {
          // The word in the reader's own letters first, large; then the other spellings. A screen reader says the first.
          const words = (lang === 'pa' ? [x.gurmukhi, x.term, x.hindi] : lang === 'hi' ? [x.hindi, x.gurmukhi, x.term] : [x.term, x.gurmukhi, x.hindi]).filter(Boolean);
          return (
          <EntryRow key={x.id} label={`${words[0]}: ${termMeaning(x, langs[0])}`} onPress={() => setOpen(open === x.id ? null : x.id)} expanded={open === x.id} mark={open === x.id ? 'chevron-up' : 'chevron-down'}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: 10 }}>
              {words.map((w, i) => (
                <Text key={i} style={[typo(i ? 'body' : 'heading', w), { color: i === 2 ? t.sub : t.ink }]}>{w}</Text>
              ))}
            </View>
            <View style={{ marginTop: 4 }}><InLangs gap={6} texts={{ en: x.en, pa: x.pa, hi: x.hi }}>{(m) => <Text style={[typo('body', m), { color: t.ink }]}>{m}</Text>}</InLangs></View>
            {open === x.id ? <Sources list={x.sources} /> : null}
          </EntryRow>
          );
        })}
        </Cols>
        {list.length ? null : <StateNote art={EmptySearch} body={ct('Nothing matches. Try another word.')} action={ct('Show all')} onAction={() => setQ('')} />}
        </> : <NothingYet />}
      </ReviewGate>
    </ScrollView>
  );
}
