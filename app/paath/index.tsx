import React from 'react';
import { Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { ArchGrid, ArchTile, column, ListGroup, P, Pill, Screen, SectionTitle, typo, useTheme } from '@/ui';
import { EmptyListen, OnboardListen } from '@/art/objects';
import { NITNEM } from '@/data/nitnem';
import { FOLDER_NAMES, MY_TEXT, baniFolders, baniName, groupByFolder, tr, versionsText, type FolderGroup } from '@/paath/logic';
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
  if (!enabled) return <Screen style={column}><Stack.Screen options={{ title: 'Paath audio' }} /><P style={{ textAlign: 'center' }}>Paath audio is not switched on.</P></Screen>;
  // feat_bani_folders: one folder per bani (Nitnem always, any other bani once it has a recording), each opening to every reciter version.
  const folders = on('bani_folders');
  const groups: FolderGroup[] = folders ? [] : groupByFolder(items);
  const perBani = folders ? baniFolders(items) : [];
  const nameOf = (id: number) => NITNEM.find((x) => x.id === id)?.title ?? baniName(id);
  const read = (id: number) => router.push({ pathname: '/bani/[id]', params: { id: String(id), title: nameOf(id) } });
  const empty = !groups.length && !perBani.length;
  return (
    <Screen style={column}>
      <Stack.Screen options={{ title }} />
      <View style={{ alignItems: 'center', gap: 12 }}>
        {empty ? null : <OnboardListen style={{ maxWidth: 220 }} />}
        <LangPicker lang={lang} setLang={setLang} />
        {on('my_nitnem') ? <Pill label={MY_TEXT.title[lang]} icon="list" onPress={() => router.push('/paath/mynitnem')} /> : null}
        <Text style={[typo('small', tr('linksOnly', lang)), { color: t.sub, textAlign: 'center' }]}>{tr('linksOnly', lang)}</Text>
      </View>
      {empty ? (
        <View style={{ alignItems: 'center', gap: 16, paddingVertical: 24 }}>
          <EmptyListen style={{ maxWidth: 120 }} />
          <Text style={[typo('body', tr('empty', lang)), { color: t.ink, textAlign: 'center' }]}>{tr('empty', lang)}</Text>
        </View>
      ) : null}
      {[...new Set(perBani.map((f) => f.folder))].map((folder) => (
        <View key={folder}>
          <SectionTitle title={FOLDER_NAMES[folder][lang]} />
          <ArchGrid>
            {perBani.filter((f) => f.folder === folder).map((f) => (
              <ArchTile
                key={f.baniId}
                icon="headset"
                label={nameOf(f.baniId)}
                detail={versionsText(f.count, lang)}
                onPress={() => router.push({ pathname: '/paath/bani', params: { id: String(f.baniId) } })}
              />
            ))}
          </ArchGrid>
        </View>
      ))}
      {groups.map((g) => (
        <View key={g.id}>
          <SectionTitle title={FOLDER_NAMES[g.id][lang]} />
          {g.banis.map((b) => (
            <View key={b.baniId} style={{ marginBottom: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                <Text style={[typo('bodyStrong', nameOf(b.baniId)), { color: t.ink, flex: 1 }]}>{nameOf(b.baniId)}</Text>
                <Pill label={tr('read', lang)} icon="book-outline" onPress={() => read(b.baniId)} />
              </View>
              <ListGroup>{b.items.map((x) => <ListenRow key={x.id} item={x} lang={lang} />)}</ListGroup>
            </View>
          ))}
        </View>
      ))}
      {/* The remaining paath pages from SikhNet Play and SikhLive.com, as official links (feat_sources; src/officiallinks). */}
      {on('sources') ? <OfficialLinks list="paath_links" heading={LINKS.paathHeading} /> : null}
    </Screen>
  );
}
