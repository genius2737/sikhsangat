import React from 'react';
import { Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Button, column, ListGroup, P, Pill, Screen, SectionTitle, typo, useTheme } from '@/ui';
import { EmptySaved } from '@/art/objects';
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
  if (!enabled || !on('my_nitnem')) return <Screen style={column}><Stack.Screen options={{ title: 'My Nitnem' }} /><P style={{ textAlign: 'center' }}>My Nitnem is not switched on.</P></Screen>;
  const view = myNitnemView(list, items);
  return (
    <Screen style={column}>
      <Stack.Screen options={{ title: MY_TEXT.title[lang] }} />
      <View style={{ alignItems: 'center' }}><LangPicker lang={lang} setLang={setLang} /></View>
      {!view.length ? (
        <View style={{ alignItems: 'center', gap: 16, paddingVertical: 32 }}>
          <EmptySaved style={{ maxWidth: 200 }} />
          <Text style={[typo('body', MY_TEXT.empty[lang]), { color: t.ink, textAlign: 'center' }]}>{MY_TEXT.empty[lang]}</Text>
          <Button title={tr('paathAudio', lang)} icon="arrow-forward" tone="accent" onPress={() => router.push('/paath')} />
        </View>
      ) : null}
      {view.map((b) => {
        const name = NITNEM.find((x) => x.id === b.baniId)?.title ?? baniName(b.baniId);
        return (
          <View key={b.baniId}>
            <SectionTitle title={name} />
            <View style={{ alignSelf: 'flex-start', marginBottom: 4 }}>
              <Pill label={tr('read', lang)} icon="book-outline" onPress={() => router.push({ pathname: '/bani/[id]', params: { id: String(b.baniId), title: name } })} />
            </View>
            {b.reciters.map((r) => (
              <View key={r.name}>
                <Text style={[typo('bodyStrong', r.name), { color: t.ink, marginTop: 12, marginBottom: 4 }]}>{`${r.name} · ${versionsText(r.versions.length, lang)}`}</Text>
                <ListGroup>{r.versions.map((x) => <ListenRow key={x.id} item={x} lang={lang} />)}</ListGroup>
              </View>
            ))}
          </View>
        );
      })}
    </Screen>
  );
}
