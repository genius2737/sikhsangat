import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Linked } from '@/topics/Linked';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Button, P, column, typo, useTheme } from '@/ui';
import { EmptySearch } from '@/art';
import { EntryRow, SearchField, StateNote } from '@/page/parts';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { useContent } from '@/content';
import { NothingYet, ReviewGate, Sources } from '@/review/components';
import { WordLangChooser } from '@/reading/LanguageChooser';
import { InLangs } from '@/reading/Written';
import { FLAG } from '@/review/logic';
import { byTopic, filterQuestions, said, toQuestions } from '@/discover/logic';

// Common questions (feat_questions, waiting for the owner: backend/review.js): short answers in our own words, one open at
// a time under its topic. Part of Sikh History.
export default function Questions() {
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  const { content, on } = useContent();
  const all = useMemo(() => toQuestions(content.questions), [content.questions]);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  // Another page asked for one question by its id: that one alone, already open. Clearing the search shows them all.
  const { open: asked } = useLocalSearchParams<{ open?: string }>();
  useEffect(() => { const x = asked && all.find((a) => a.id === asked); if (x) { setQ(said(x.question, lang)); setOpen(x.id); } }, [asked, all]); // eslint-disable-line react-hooks/exhaustive-deps
  const groups = byTopic(filterQuestions(all, q));
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20, paddingBottom: 48 }]} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: ct('Common questions') }} />
      <ReviewGate flag={FLAG.questions} name={ct('Common questions')}>
        {all.length ? <>
          <SearchField value={q} onChangeText={setQ} placeholder={ct('Search the questions')} accessibilityLabel={ct('Search the questions')} style={{ marginBottom: 12 }} />
          <WordLangChooser />
          {on('ask_pages') ? <Button title={ct('Ask your own question')} icon="help-circle" tone="ghost" style={{ marginTop: 14 }} onPress={() => router.push('/ask')} /> : null}
          {groups.map((g) => (
            <View key={g.topic} style={{ marginTop: 24 }}>
              <Text accessibilityRole="header" style={[typo('title', ct(g.topic)), { color: t.ink, marginBottom: 4 }]}>{ct(g.topic)}</Text>
              {g.items.map((x) => {
                const isOpen = open === x.id, ask = said(x.question, lang);
                return (
                  <View key={x.id}>
                    <EntryRow label={`${ask} ${isOpen ? ct('Hide the answer') : ct('Show the answer')}`} onPress={() => setOpen(isOpen ? null : x.id)} expanded={isOpen} mark={isOpen ? 'chevron-up' : 'chevron-down'}>
                      <Text style={[typo('heading', ask), { color: t.ink }]}>{ask}</Text>
                    </EntryRow>
                    {isOpen ? (
                      <View style={{ paddingVertical: 14, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: t.line }}>
                        <InLangs texts={x.answer}>{(text, l) => <View style={{ marginBottom: 6 }}><Linked text={text} lang={l} gap={6} /></View>}</InLangs>
                        <Sources list={x.sources} />
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          ))}
          {groups.length ? <P muted style={{ marginTop: 20 }}>{ct('For anything about your own life or family, please also ask the Granthi of your Gurdwara.')}</P>
            : <StateNote art={EmptySearch} body={ct('Nothing matches. Try another word.')} action={ct('Show all')} onAction={() => setQ('')} />}
        </> : <NothingYet />}
      </ReviewGate>
    </ScrollView>
  );
}
