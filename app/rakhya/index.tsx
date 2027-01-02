// Sankat Mochan Shabad (feat_rakhya): the shabads people turn to in a need. By need, by collection, by search, and the person's own
// paath with its counts. src/rakhya/collection.ts, docs/RAKHYA.md.
import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Icon, type IconName } from '@/art/Icon';
import { ArchTile, Button, ListGroup, P, radius, Screen, SectionTitle, ArchGrid, raised, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { useContent } from '@/content';
import { HomeButton } from '@/page/WayOn';
import { StateNote } from '@/page/parts';
import { AppLanguage } from '@/page/AppLanguage';
import { TextBox } from '@/keyboard/Keyboard';
import { useMiniPlayerSpace } from '@/listen/placement';
import { begun, CATS, once, rowsOfNeed, search, SETS } from '@/rakhya/collection';
import { C, usePractice } from '@/rakhya/storage';
import { useSavedShabads } from '@/rakhya/saved';
import { useSilent } from '@/rakhya/Silent';
import { SoundBars } from '@/silent/Bars';
import { EntryLine, PassageLine } from '@/rakhya/Row';
import { HOME_TITLE, TEXT, TITLE, WORDS } from '@/rakhya/logic';

const STEP = 80;

export default function SankatMochan() {
  const t = useTheme(), ct = useChrome();
  const { on } = useContent();
  const extra = useMiniPlayerSpace();
  const p = usePractice();
  const silent = useSilent(), quietly = silent.quiet && C.byId.get(silent.quiet.tag);
  const [q, setQ] = useState('');
  const [upTo, setUpTo] = useState(STEP); // of what was found; the rest after Show more
  const [open, setOpen] = useState<'how' | 'words' | null>(null);
  const found = useMemo(() => once(C, search(C, q, ct)), [q, ct]); // each passage once, whichever books it is in
  const count = useMemo(() => Object.fromEntries(CATS.map((c) => [c.id, once(C, rowsOfNeed(C, c.id)).length])), []);
  const mine = once(C, begun(p).map((id) => C.byId.get(id)).filter((r) => !!r)).slice(0, 5);
  const saved = once(C, useSavedShabads()); // the app's one Saved list
  const go = (params: Record<string, string>) => router.push({ pathname: '/rakhya/list', params } as never);
  const title = ct(HOME_TITLE);
  if (!on('rakhya')) return <Screen><Stack.Screen options={{ title }} /><StateNote body={ct(TEXT.off)}><HomeButton /></StateNote></Screen>;
  const fold = (id: 'how' | 'words', head: string, body: React.ReactNode) => (
    <View style={[raised(t), { padding: 16, marginTop: 14 }]}>
      <Pressable onPress={() => setOpen(open === id ? null : id)} accessibilityRole="button" accessibilityState={{ expanded: open === id }} aria-expanded={open === id} accessibilityLabel={ct(head)} style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Text style={[typo('heading', ct(head)), { color: t.ink, flex: 1 }]}>{ct(head)}</Text>
        <Icon name={open === id ? 'chevron-up' : 'chevron-down'} size={22} color={t.icon} />
      </Pressable>
      {open === id ? <View style={{ gap: 10, paddingTop: 8 }}>{body}</View> : null}
    </View>
  );
  return (
    <Screen>
      <Stack.Screen options={{ title }} />
      <AppLanguage />
      <P>{ct(TEXT.home)}</P>
      {silent.quiet && quietly ? (
        <View style={[raised(t), { padding: 16, marginTop: 14, gap: 8 }]}>
          <Text style={[typo('bodyStrong', ct(TEXT.silentOn)), { color: t.ink }]}>{`${ct(silent.paused ? TEXT.silentPaused : TEXT.silentOn)} ${ct(silent.quiet.done === 1 ? TEXT.timeOne : TEXT.timesN, { n: silent.quiet.done })}`}</Text>
          {silent.loud === 'silent' ? <SoundBars levels={silent.levels} at={() => (silent.sounding() ? silent.where() : -1)} label={ct(TEXT.bars)} /> : null}
          <ListGroup><EntryLine r={quietly} from /></ListGroup>
          <Button title={ct(TEXT.stop)} icon="stop" onPress={silent.stop} />
        </View>
      ) : null}
      <TextBox value={q} onChangeText={(v: string) => { setQ(v); setUpTo(STEP); }} placeholder={ct(TEXT.search)} placeholderTextColor={t.sub} accessibilityLabel={ct(TEXT.search)} returnKeyType="search" autoCorrect={false}
        style={[typo('body', q || ct(TEXT.search)), { color: t.ink, backgroundColor: t.card, borderWidth: 1, borderColor: t.line, borderRadius: radius.card, minHeight: 52, paddingHorizontal: 16, marginTop: 14 }]} />
      {q.trim() ? (
        <>
          <SectionTitle title={ct(TEXT.found, { n: found.length })} />
          {found.length ? <ListGroup>{found.slice(0, upTo).map((x) => <PassageLine key={x.key} x={x} />)}</ListGroup> : <P muted>{ct(TEXT.nothing)}</P>}
          {found.length > upTo ? <Button title={ct('Show more')} icon="chevron-down" tone="ghost" style={{ marginTop: 12 }} onPress={() => setUpTo(upTo + STEP)} /> : null}
        </>
      ) : (
        <>
          {mine.length ? <><SectionTitle title={ct(TEXT.mine)} /><ListGroup>{mine.map((x) => <PassageLine key={x.key} x={x} />)}</ListGroup></> : null}
          {saved.length ? <><SectionTitle title={ct(TEXT.saved)} /><ListGroup>{saved.map((x) => <PassageLine key={x.key} x={x} />)}</ListGroup></> : null}
          <SectionTitle title={ct(TEXT.needs)} />
          <ArchGrid>
            {CATS.map((c) => <ArchTile key={c.id} icon={c.icon as IconName} label={ct(c.name)} detail={ct(TEXT.count, { n: count[c.id] })} mark={String(count[c.id])} onPress={() => go({ need: c.id })} />)}
          </ArchGrid>
          <SectionTitle title={ct(TEXT.sets)} />
          <ListGroup>
            {[...SETS.map((s) => ({ key: s.id as string, name: s.name, detail: s.detail, go: () => go({ set: s.id }) })), { key: 'r', name: TITLE, detail: TEXT.detail as string, go: () => router.push('/rakhya/rakhiya' as never) }].map((s) => (
              <Pressable key={s.key} onPress={s.go} accessibilityRole="button" accessibilityLabel={`${ct(s.name)}. ${ct(s.detail)}`}
                style={({ pressed }) => ({ minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 6, paddingVertical: 10, backgroundColor: pressed ? t.sand : 'transparent' })}>
                <Icon name="book" size={24} color={t.icon} />
                <View style={{ flex: 1 }}>
                  <Text style={[typo('label', ct(s.name), 16), { color: t.ink }]}>{ct(s.name)}</Text>
                  <Text style={[typo('small', ct(s.detail)), { color: t.sub }]}>{ct(s.detail)}</Text>
                </View>
                <Icon name="chevron-forward" size={20} color={t.sub} />
              </Pressable>
            ))}
          </ListGroup>
          {fold('how', TEXT.how, [TEXT.how1, TEXT.how2, TEXT.how3, TEXT.how4].map((x) => <P key={x}>{ct(x)}</P>))}
          {fold('words', TEXT.words, WORDS.map(([w, m]) => <P key={w}>{`${ct(w)}: ${ct(m)}`}</P>))}
          <P muted style={{ marginTop: 18 }}>{ct(TEXT.note)}</P>
        </>
      )}
      <View style={{ height: extra }} />
    </Screen>
  );
}
