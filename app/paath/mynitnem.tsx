import React from 'react';
import { Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Card, ListGroup, P, Pill, Screen, SectionTitle, typo, useTheme } from '@/ui';
import { NITNEM } from '@/data/nitnem';
import { MY_TEXT, baniName, myNitnemView, tr, versionsText } from '@/paath/logic';
import { useMyNitnem, usePaathItems, usePaathPrefs } from '@/paath/hooks';
import { LangPicker, ListenRow } from '@/paath/components';
import { useContent } from '@/content';

// My Nitnem (feat_my_nitnem, with feat_paath_audio): the banis the person added, each with the reciters they chose.
export default function MyNitnemScreen() {
  const t = useTheme();
  const { on } = useContent();
  const { enabled, items } = usePaathItems();
  const { list } = useMyNitnem();
  const { lang, setLang } = usePaathPrefs();
  if (!enabled || !on('my_nitnem')) return <Screen><Stack.Screen options={{ title: 'My Nitnem' }} /><Card><P>My Nitnem is not switched on.</P></Card></Screen>;
  const view = myNitnemView(list, items);
  return (
    <Screen>
      <Stack.Screen options={{ title: MY_TEXT.title[lang] }} />
      <Card><LangPicker lang={lang} setLang={setLang} /></Card>
      {!view.length ? <Card style={{ marginTop: 16 }}><Text style={[typo('body', MY_TEXT.empty[lang]), { color: t.ink }]}>{MY_TEXT.empty[lang]}</Text></Card> : null}
      {view.map((b) => {
        const name = NITNEM.find((x) => x.id === b.baniId)?.title ?? baniName(b.baniId);
        return (
          <View key={b.baniId} style={{ marginTop: 20 }}>
            <SectionTitle title={name} />
            <View style={{ marginBottom: 8 }}>
              <Pill label={tr('read', lang)} icon="book-outline" onPress={() => router.push({ pathname: '/bani/[id]', params: { id: String(b.baniId), title: name } })} />
            </View>
            {b.reciters.map((r) => (
              <ListGroup key={r.name}>
                <View style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
                  <Text style={[typo('bodyStrong', r.name), { color: t.ink, paddingTop: 8 }]}>{`${r.name} · ${versionsText(r.versions.length, lang)}`}</Text>
                  {r.versions.map((x) => <ListenRow key={x.id} item={x} lang={lang} />)}
                </View>
              </ListGroup>
            ))}
          </View>
        );
      })}
    </Screen>
  );
}
