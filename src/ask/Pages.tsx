import React, { useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { TextBox } from '@/keyboard/Keyboard';
import { LangHint } from '@/keyboard/LangSwitcher';
import { Button, Card, P, Pill, Row, column, radius, typo, useTheme } from '@/ui';
import { EntryRow } from '@/page/parts';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { useContent } from '@/content';
import { Sources } from '@/review/components';
import { titleOf } from '@/search/logic';
import { MAX_QUESTION } from './logic';
import { inDanger, inThe, langOfQuestion, type Kind, type Page } from './find';
import { useAsk } from './hooks';
import { canListen, listen } from './speech';

// Ask Sangat Saathi without a paid service (feat_ask_pages): the question is answered on the phone with the words of the app's own approved
// pages (src/ask/find.ts), each with its page and its sources. Nothing is written by a computer and nothing is sent.
const FROM: Record<Kind, string> = { topic: 'Know Sikhi', question: 'Common questions', about: 'About Sikhism', term: 'Sikh terms', guru: 'Gurus', gurdwara: 'Historical Gurdwaras', person: 'Sikh personalities', sakhi: 'Sakhis', journey: 'Journeys of Guru Nanak Dev Ji', day: 'Calendar' };
const TRY = ['Who was Guru Nanak Dev Ji?', 'What is langar?', 'What are the five Ks?', 'When is Vaisakhi?', 'Who are the ten Gurus?', 'What should I do when I visit a Gurdwara?'];
type Asked = { question: string; result: ReturnType<ReturnType<typeof useAsk>> };

export function AskPages() {
  const t = useTheme(), ct = useChrome(), app = useChromeLang();
  const { on } = useContent();
  const ask = useAsk();
  const [question, setQuestion] = useState('');
  const [asked, setAsked] = useState<Asked | null>(null);
  const [note, setNote] = useState('');
  const scroll = useRef<ScrollView>(null), answerAt = useRef(0);
  // Only what this app can answer today is offered to try.
  const [tries, setTries] = useState<string[]>([]);
  useEffect(() => { setTries(TRY.map((q) => ct(q)).filter((q) => ask(q).answer).slice(0, 4)); }, [ask, ct]);

  const send = (text = question) => {
    const q = text.trim();
    if (!q) { setNote(ct('Write a question first.')); return; }
    setNote(''); setQuestion(q); setAsked({ question: q, result: ask(q) });
  };
  const [hearing, setHearing] = useState(false);
  const speak = async () => {
    setNote(''); setHearing(true);
    try { const said = await listen(langOfQuestion(question, app), ct('Ask your question')); if (said) send(said.slice(0, MAX_QUESTION)); else setNote(ct('No voice was heard. Check that the microphone is on, then try again.')); }
    catch { setNote(ct('This phone has no voice typing. You can use the microphone on your keyboard.')); }
    finally { setHearing(false); }
  };
  const open = (p: Page) => router.push(p.href as Href);
  const a = asked?.result.answer, danger = asked ? inDanger(asked.question) : false;

  return (
    <ScrollView ref={scroll} style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20, paddingBottom: 48 }]} keyboardShouldPersistTaps="handled">
      <P>{ct('Ask anything about Sikhi, in English, Punjabi or Hindi. The answer comes from the pages of this app, and you see which page.')}</P>
      <TextBox value={question} onChangeText={(v) => { setQuestion(v); if (note) setNote(''); }} accessibilityLabel={ct('Your question')} placeholder={ct('Type your question')} placeholderTextColor={t.sub}
        multiline maxLength={MAX_QUESTION} textAlignVertical="top" onSubmitEditing={() => send()} submitBehavior="blurAndSubmit" returnKeyType="search"
        onKeyPress={Platform.OS === 'web' ? (e) => { if (e.nativeEvent.key === 'Enter' && !(e.nativeEvent as { shiftKey?: boolean }).shiftKey) { e.preventDefault(); send(); } } : undefined}
        style={[typo('body', question), { color: t.ink, minHeight: 76, marginTop: 14, borderWidth: 1, borderColor: t.line, borderRadius: radius.chip, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: t.card }]} />
      <LangHint />
      {note ? <Text accessibilityLiveRegion="polite" style={[typo('small', note), { color: t.danger, marginTop: 6 }]}>{note}</Text> : null}
      <Row gap={10} style={{ marginTop: 12 }}>
        <Button title={ct('Ask')} icon="search" onPress={() => send()} style={{ flex: 1 }} />
        {canListen() ? <Button title={ct(hearing ? 'Listening…' : 'Speak')} icon="mic-outline" tone="ghost" disabled={hearing} onPress={speak} accessibilityLabel={ct(hearing ? 'Listening…' : 'Ask by speaking')} style={{ flex: 1 }} /> : null}
      </Row>

      {!asked && tries.length ? (
        <View style={{ marginTop: 28 }}>
          <Text accessibilityRole="header" style={[typo('heading', ct('Try one of these')), { color: t.ink, marginBottom: 10 }]}>{ct('Try one of these')}</Text>
          <Row gap={8} style={{ flexWrap: 'wrap' }}>{tries.map((q) => <Pill key={q} label={q} onPress={() => send(q)} />)}</Row>
        </View>
      ) : null}

      {asked ? (
        <View accessibilityLiveRegion="polite" style={{ marginTop: 28 }} onLayout={(e) => { const y = e.nativeEvent.layout.y; if (y !== answerAt.current) { answerAt.current = y; scroll.current?.scrollTo({ y: Math.max(0, y - 12), animated: true }); } }}>
          {danger ? <Card tone="sand"><P>{ct('If you are thinking of ending your life, please talk to someone now. In India call Tele MANAS on 14416, free, day and night. Anywhere else, call your local emergency number. Please also tell a person you trust.')}</P></Card> : null}
          {danger ? null : a ? (
            <>
              <Card>
                <Text style={[typo('small', ct(FROM[a.page.kind])), { color: t.sub }]}>{ct(FROM[a.page.kind])}</Text>
                <Text accessibilityRole="header" style={[typo('title', inThe(a.page.title, a.lang)), { color: t.ink, marginTop: 2, marginBottom: 8 }]}>{inThe(a.page.title, a.lang)}</Text>
                <Text selectable style={[typo('reading', a.text), { color: t.ink }]}>{a.text}</Text>
                <Button title={ct('Open the full page')} icon="arrow-forward" tone="ghost" onPress={() => open(a.page)} style={{ marginTop: 14 }} />
              </Card>
              <Sources list={a.page.sources} />
            </>
          ) : (
            <Card>
              <Text accessibilityRole="header" style={[typo('heading', ct('This app has no answer to that yet')), { color: t.ink, marginBottom: 6 }]}>{ct('This app has no answer to that yet')}</Text>
              <P>{ct('It does not guess. Try other words, look at the pages below, or ask a granthi or the sangat at your Gurdwara.')}</P>
            </Card>
          )}
          {!danger && (asked.result.near.length || asked.result.also.length) ? (
            <View style={{ marginTop: 20 }}>
              <Text accessibilityRole="header" style={[typo('heading', ct(a ? 'More on this' : 'Closest pages')), { color: t.ink }]}>{ct(a ? 'More on this' : 'Closest pages')}</Text>
              {asked.result.also.map((x) => (
                <EntryRow key={x.id} label={titleOf(x, app)} onPress={() => router.push(x.target as Href)}><Text style={[typo('label', titleOf(x, app)), { color: t.ink }]}>{titleOf(x, app)}</Text></EntryRow>
              ))}
              {asked.result.near.map((p) => {
                const name = inThe(p.title, app), from = ct(FROM[p.kind]);
                return (
                  <EntryRow key={p.id} label={`${name}. ${from}`} onPress={() => open(p)}>
                    <Text style={[typo('label', name), { color: t.ink }]}>{name}</Text>
                    <Text style={[typo('small', from), { color: t.sub, marginTop: 2 }]}>{from}</Text>
                  </EntryRow>
                );
              })}
            </View>
          ) : null}
          {!danger && on('search') ? <Button title={ct('Search Gurbani and the whole app')} icon="search" tone="ghost" style={{ marginTop: 16 }} onPress={() => router.push({ pathname: '/search', params: { q: asked.question } } as never)} /> : null}
        </View>
      ) : null}

      <Text style={[typo('small', ct('Your question is not sent to us or kept.')), { color: t.sub, marginTop: 24 }]}>
        {ct('Your question is not sent to us or kept.')}{canListen() ? ` ${ct('When you speak, your phone’s own voice typing writes your words down.')}` : ''}
      </Text>
    </ScrollView>
  );
}
