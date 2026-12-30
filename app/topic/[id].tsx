import React, { useState } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Button, Card, GText, P, column, radius, typo, useTheme } from '@/ui';
import { EntryRow } from '@/page/parts';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { useLines } from '@/display/lines';
import { useContent } from '@/content';
import { ReviewGate, Sources } from '@/review/components';
import { WordLangChooser } from '@/reading/LanguageChooser';
import { InLangs } from '@/reading/Written';
import { FLAG, type Lang } from '@/review/logic';
import { said, toPictures } from '@/discover/logic';
import { Picture } from '@/discover/Picture';
import { nameIn, pairs, partsOf, relatedOf, shareTopic, type Topic } from '@/topics/logic';
import { useGlossary, useTopics } from '@/topics/hooks';
import { Linked } from '@/topics/Linked';
import { shareWords } from '@/share';

// One topic of Know Sikhi, to be taken in at a look: the picture, one line, At a glance, the years, then short parts (the first three, the rest
// under Read more), what it leads to, its sources and the next topic. A name in the text opens a card over the page.
const FIRST = 3;
export default function TopicPage() {
  const t = useTheme(), ct = useChrome(), lang = useChromeLang(), lines = useLines();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { content, on } = useContent();
  const all = useTopics(), x = all.find((a) => a.id === id), list = useGlossary();
  const [wide, setWide] = useState(0);
  const { width: screen } = useWindowDimensions();
  const room = wide || Math.min(screen, 720) - 40;
  const picture = x && on('pictures') ? toPictures(content.pictures).find((p) => p.id === x.picture) : undefined;
  const more = x ? relatedOf(x, list) : [], next = x && all.length > 1 ? all[(all.indexOf(x) + 1) % all.length] : undefined;
  const name = x ? said(x.name, lang) : ct('Know Sikhi');
  return (
    <ScrollView key={id} style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20, paddingBottom: 48 }]}>
      <Stack.Screen options={{ title: name }} />
      <View onLayout={(e) => setWide(Math.floor(e.nativeEvent.layout.width))}>
        <ReviewGate flag={FLAG.topics} name={ct('Know Sikhi')}>
          {!x ? <>
            <P>{ct('This page is not here any more.')}</P>
            <Button title={ct('Know Sikhi')} tone="ghost" icon="chevron-forward" style={{ marginTop: 16 }} onPress={() => router.replace('/topics' as never)} />
          </> : <>
            {picture ? <View style={{ marginBottom: 20 }}><Picture row={picture} width={Math.min(room, 640)} title={false} /></View> : null}
            <Text accessibilityRole="header" style={[typo('display', name), { color: t.ink }]}>{name}</Text>
            {x.name.pa && x.name.pa !== name ? <GText size={20} muted>{x.name.pa}</GText> : null}
            <Text style={[typo('reading', said(x.one, lang)), { color: t.ink, marginTop: 8, marginBottom: 16 }]}>{said(x.one, lang)}</Text>
            <WordLangChooser />
            <Glance x={x} />
            <Years x={x} />
            <InLangs texts={x.parts} gap={28}>{(text, l) => <Parts text={text} lang={l} self={`topic:${x.id}`} />}</InLangs>
            {more.length ? (
              <View style={{ marginTop: 28 }}>
                <Text accessibilityRole="header" style={[typo('title', ct('Goes with this')), { color: t.ink }]}>{ct('Goes with this')}</Text>
                {more.map((e) => {
                  const own = nameIn(e, lang), line = said(e.line, lang), n = own === name ? ct('Its history, map and way there') : own;
                  return (
                    <EntryRow key={e.key} label={`${n}. ${line}`} onPress={() => router.push(e.href as never)}>
                      <Text style={[typo('heading', n), { color: t.ink }]}>{n}</Text>
                      <Text numberOfLines={lines(2)} style={[typo('small', line), { color: t.sub, marginTop: 2 }]}>{line}</Text>
                    </EntryRow>
                  );
                })}
              </View>
            ) : null}
            <Sources list={x.sources} />
            <Button title={ct('Share')} tone="ghost" icon="share-outline" style={{ marginTop: 24 }} onPress={() => { shareWords({ title: name, message: shareTopic(x, lang, ct('Shared from Sangat Saathi')) }); }} />
            {next ? <Button title={ct('Next: {name}', { name: said(next.name, lang) })} tone="ghost" icon="arrow-forward" style={{ marginTop: 12 }} onPress={() => router.replace({ pathname: '/topic/[id]', params: { id: next.id } } as never)} /> : null}
          </>}
        </ReviewGate>
      </View>
    </ScrollView>
  );
}

// The facts as rows: what on the left, the answer on the right, so the eye finds one without reading the others.
function Glance({ x }: { x: Topic }) {
  const t = useTheme(), ct = useChrome();
  if (!x.glance.en) return null;
  return (
    <Card style={{ marginTop: 16, marginBottom: 0 }}>
      <Text accessibilityRole="header" style={[typo('heading', ct('At a glance')), { color: t.ink, marginBottom: 8 }]}>{ct('At a glance')}</Text>
      <InLangs texts={x.glance} quiet>{(text) => pairs(text).map(([what, is], i) => (
        <View key={i} accessible accessibilityLabel={`${what}: ${is}`} style={{ flexDirection: 'row', gap: 12, paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
          <Text style={[typo('small', what), { color: t.sub, width: '30%' }]}>{what}</Text>
          <Text style={[typo('body', is), { color: t.ink, flex: 1 }]}>{is}</Text>
        </View>
      ))}</InLangs>
    </Card>
  );
}

// What happened when: each year beside a line that joins them.
function Years({ x }: { x: Topic }) {
  const t = useTheme(), ct = useChrome();
  if (!x.timeline.en) return null;
  return (
    <View style={{ marginTop: 28 }}>
      <Text accessibilityRole="header" style={[typo('title', ct('Through the years')), { color: t.ink, marginBottom: 12 }]}>{ct('Through the years')}</Text>
      <InLangs texts={x.timeline} quiet>{(text, l) => pairs(text).map(([year, what], i, all) => (
        <View key={i} style={{ flexDirection: 'row', gap: 14 }}>
          <View style={{ alignItems: 'center', width: 12 }}>
            <View style={{ width: 12, height: 12, borderRadius: radius.round, backgroundColor: t.icon, marginTop: 8 }} />
            {i < all.length - 1 ? <View style={{ flex: 1, width: 2, backgroundColor: t.line, marginTop: 4 }} /> : null}
          </View>
          <View style={{ flex: 1, paddingBottom: 18 }}>
            <Text style={[typo('heading', year), { color: t.ink }]}>{year}</Text>
            <Linked text={what} lang={l} self={`topic:${x.id}`} />
          </View>
        </View>
      ))}</InLangs>
    </View>
  );
}

function Parts({ text, lang, self }: { text: string; lang: Lang; self: string }) {
  const t = useTheme(), ct = useChrome();
  const [open, setOpen] = useState(false);
  const all = partsOf(text), shown = open ? all : all.slice(0, FIRST);
  return (
    <View style={{ marginTop: 28, gap: 22 }}>
      {shown.map((p, i) => (
        <View key={i}>
          <Text accessibilityRole="header" style={[typo('title', p.title), { color: t.ink, marginBottom: 6 }]}>{p.title}</Text>
          <Linked text={p.text} lang={lang} self={self} />
        </View>
      ))}
      {all.length > FIRST ? <Button title={open ? ct('Read less') : ct('Read more')} tone="ghost" icon={open ? 'chevron-up' : 'chevron-down'} onPress={() => setOpen(!open)} /> : null}
    </View>
  );
}
