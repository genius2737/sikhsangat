import React from 'react';
import { Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Card, ListGroup, P, Pill, Screen, SectionTitle, typo, useTheme } from '@/ui';
import { NITNEM } from '@/data/nitnem';
import { baniName, folderFor, tr, versionsText } from '@/paath/logic';
import { usePaathItems, usePaathPrefs } from '@/paath/hooks';
import { LangPicker, ListenRow } from '@/paath/components';
import { useContent } from '@/content';

// One bani's folder (feat_bani_folders, with feat_paath_audio): every reciter version of the bani, grouped by reciter.
export default function BaniFolderScreen() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const baniId = Number(id);
  const { on } = useContent();
  const { enabled, items } = usePaathItems();
  const { lang, setLang } = usePaathPrefs();
  const name = NITNEM.find((b) => b.id === baniId)?.title ?? baniName(baniId);
  if (!enabled || !on('bani_folders')) return <Screen><Stack.Screen options={{ title: 'Bani folder' }} /><Card><P>Bani folders are not switched on.</P></Card></Screen>;
  // An address without a bani (a cut-off link) said "Bani NaN".
  if (!(baniId > 0)) return <Screen><Stack.Screen options={{ title: 'Bani folder' }} /><Card><P>Choose a bani from Paath audio.</P><View style={{ marginTop: 10 }}><Pill label="Paath audio" icon="list-outline" onPress={() => router.replace('/paath')} /></View></Card></Screen>;
  const folder = folderFor(items, baniId);
  return (
    <Screen>
      <Stack.Screen options={{ title: name }} />
      <Card>
        <LangPicker lang={lang} setLang={setLang} />
        <View style={{ marginTop: 10 }}>
          <Pill label={tr('read', lang)} icon="book-outline" onPress={() => router.push({ pathname: '/bani/[id]', params: { id: String(baniId), title: name } })} />
        </View>
        <Text style={[typo('small', tr('linksOnly', lang)), { color: t.sub, marginTop: 10 }]}>{tr('linksOnly', lang)}</Text>
      </Card>
      {!folder || !folder.count ? <Card style={{ marginTop: 16 }}><Text style={[typo('body', tr('noAudio', lang)), { color: t.ink }]}>{tr('noAudio', lang)}</Text></Card> : null}
      {folder?.reciters.map((r) => (
        <View key={r.name} style={{ marginTop: 20 }}>
          <SectionTitle title={`${r.name} · ${versionsText(r.versions.length, lang)}`} />
          <ListGroup>
            <View style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
              {r.versions.map((x) => <ListenRow key={x.id} item={x} lang={lang} />)}
            </View>
          </ListGroup>
        </View>
      ))}
    </Screen>
  );
}
