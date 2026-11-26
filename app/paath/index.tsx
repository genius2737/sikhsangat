import React from 'react';
import { Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Card, ListGroup, P, Pill, Screen, SectionTitle, typo, useTheme } from '@/ui';
import { NITNEM } from '@/data/nitnem';
import { FOLDER_NAMES, baniName, groupByFolder, tr } from '@/paath/logic';
import { usePaathItems, usePaathPrefs } from '@/paath/hooks';
import { LangPicker, ListenRow } from '@/paath/components';
import { useContent } from '@/content';
import { OfficialLinks } from '@/officiallinks/OfficialLinks';
import { TEXT as LINKS } from '@/officiallinks/logic';

// Paath audio (feat_paath_audio, off by default): every approved recording, in the same folders and order as the banis
// (Nitnem, Sukhmani Sahib, Dasam Bani, ...). Listen opens the official player; Read opens the bani with Follow along.
export default function PaathAudio() {
  const t = useTheme();
  const { enabled, items } = usePaathItems();
  const { lang, setLang } = usePaathPrefs();
  const { on } = useContent();
  const title = tr('paathAudio', lang);
  if (!enabled) return <Screen><Stack.Screen options={{ title: 'Paath audio' }} /><Card><P>Paath audio is not switched on.</P></Card></Screen>;
  const groups = groupByFolder(items);
  const read = (id: number) => {
    const n = NITNEM.find((b) => b.id === id);
    router.push({ pathname: '/bani/[id]', params: { id: String(id), title: n ? n.title : baniName(id) } });
  };
  return (
    <Screen>
      <Stack.Screen options={{ title }} />
      <Card>
        <LangPicker lang={lang} setLang={setLang} />
        <Text style={[typo('small', tr('linksOnly', lang)), { color: t.sub, marginTop: 10 }]}>{tr('linksOnly', lang)}</Text>
      </Card>
      {!groups.length ? <Card style={{ marginTop: 16 }}><Text style={[typo('body', tr('empty', lang)), { color: t.ink }]}>{tr('empty', lang)}</Text></Card> : null}
      {groups.map((g) => (
        <View key={g.id} style={{ marginTop: 20 }}>
          <SectionTitle title={FOLDER_NAMES[g.id][lang]} />
          {g.banis.map((b) => (
            <ListGroup key={b.baniId}>
              <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <Text style={[typo('bodyStrong'), { color: t.ink, flex: 1 }]}>{NITNEM.find((x) => x.id === b.baniId)?.title ?? baniName(b.baniId)}</Text>
                  <Pill label={tr('read', lang)} icon="book-outline" onPress={() => read(b.baniId)} />
                </View>
                {b.items.map((x) => <ListenRow key={x.id} item={x} lang={lang} />)}
              </View>
            </ListGroup>
          ))}
        </View>
      ))}
      {/* The remaining paath pages from SikhNet Play and SikhLive.com, as official links (feat_sources; src/officiallinks). */}
      {on('sources') ? <OfficialLinks list="paath_links" heading={LINKS.paathHeading} /> : null}
    </Screen>
  );
}
