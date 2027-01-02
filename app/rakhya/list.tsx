// Sankat Mochan Shabad: the shabads of one need, each passage once, or one whole collection with its book's own numbers and order.
import React from 'react';
import { View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, ListGroup, P, Screen } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { useContent } from '@/content';
import { HomeButton } from '@/page/WayOn';
import { StateNote } from '@/page/parts';
import { useMiniPlayerSpace } from '@/listen/placement';
import { CATS, once, rowsOfNeed, setOf, SETS } from '@/rakhya/collection';
import { C } from '@/rakhya/storage';
import { EntryLine, PassageLine } from '@/rakhya/Row';
import { HOME_TITLE, TEXT } from '@/rakhya/logic';

const SAKHI = 's57';

export default function RakhyaList() {
  const ct = useChrome(), extra = useMiniPlayerSpace();
  const { on, content } = useContent();
  const { need, set } = useLocalSearchParams<{ need?: string; set?: string }>();
  const cat = CATS.find((c) => c.id === need), of = SETS.find((s) => s.id === set);
  const passages = cat ? once(C, rowsOfNeed(C, cat.id)) : [], rows = of && !cat ? C.rows.filter((r) => setOf(r.id) === of.id) : [];
  const title = ct(cat?.name || of?.name || HOME_TITLE);
  if (!on('rakhya') || !(rows.length + passages.length)) return <Screen><Stack.Screen options={{ title }} /><StateNote body={ct(on('rakhya') ? TEXT.nothing : TEXT.off)}><HomeButton /></StateNote></Screen>;
  const sakhi = on('sakhis') && (content.sakhis || []).some((s: { id?: unknown }) => s.id === SAKHI);
  return (
    <Screen>
      <Stack.Screen options={{ title }} />
      <P muted>{ct(TEXT.count, { n: rows.length + passages.length })}</P>
      {rows.length && of?.id === 'd' ? (
        <View style={{ gap: 10, marginTop: 12 }}>
          {on('nitnem') ? <Button title={ct(TEXT.whole)} icon="book" onPress={() => router.push({ pathname: '/bani/[id]', params: { id: '36', title: ct('Dukh Bhanjani Sahib') } })} /> : null}
          {sakhi ? <Button title={ct(TEXT.sakhi)} icon="library" tone="ghost" onPress={() => router.push({ pathname: '/sakhi/[id]', params: { id: SAKHI } })} /> : null}
        </View>
      ) : null}
      <View style={{ marginTop: 14 }}><ListGroup>{cat ? passages.map((x) => <PassageLine key={x.key} x={x} />) : rows.map((r) => <EntryLine key={r.id} r={r} from />)}</ListGroup></View>
      <View style={{ height: extra }} />
    </Screen>
  );
}
