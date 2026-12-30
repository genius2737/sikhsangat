import React from 'react';
import { Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, ListGroup, P, Pill, Screen, SectionTitle, typo, useTheme } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptySaved } from '@/art';
import { EmptyListen } from '@/art/objects';
import { NITNEM } from '@/data/nitnem';
import { BANI_NAMES, baniName, folderFor, tr, versionsText } from '@/paath/logic';
import { usePaathItems, usePaathPrefs } from '@/paath/hooks';
import { BaniLibrary, ListenRow, RecordingsState, useLibraryRecordings } from '@/paath/components';
import { PageLanguage } from '@/listen/PageLanguage';
import { useContent } from '@/content';
import { useChrome, useHeaderTitle } from '@/chrome/useChrome';
import { HomeButton } from '@/page/WayOn';
import { baniIn } from '@/nitnem/baniIn';

// One bani's folder (feat_bani_folders, with feat_paath_audio): every reciter version of the bani, grouped by reciter.
export default function BaniFolderScreen() {
  const t = useTheme();
  const ct = useChrome();
  const ht = useHeaderTitle();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const baniId = Number(id);
  const { on } = useContent();
  const { enabled, items } = usePaathItems();
  const { lang, setLang } = usePaathPrefs();
  const rec = useLibraryRecordings();
  const name = NITNEM.find((b) => b.id === baniId)?.title ?? baniName(baniId);
  const shown = baniIn(lang, baniId, name);
  // "Bani folder" is a top bar name (src/chrome/headerTitles.ts), as the root layout shows it.
  if (!enabled || !on('bani_folders')) return <Screen grid><Stack.Screen options={{ title: ht('Bani folder') }} /><StateNote art={EmptySaved} body={ct('Bani folders are not switched on.')}><HomeButton /></StateNote></Screen>;
  // An address without a bani (a cut-off link) said "Bani NaN", one with a number no bani has "Bani 88888".
  if (!(baniId > 0) || (rec.load === 'ready' && !BANI_NAMES[baniId] && !rec.data[baniId] && !items.some((x) => x.baniId === baniId))) return <Screen grid><Stack.Screen options={{ title: ht('Bani folder') }} /><P style={{ textAlign: 'center' }}>{ct('Choose a bani from Paath audio.')}</P><View style={{ marginTop: 12, alignItems: 'center' }}><Pill label={tr('paathAudio', lang)} icon="list-outline" onPress={() => router.replace('/paath')} /></View></Screen>;
  const tracks = rec.data[baniId] ?? [];
  const folder = folderFor(items, baniId, tracks.length ? { [baniId]: tracks.length } : undefined);
  return (
    <Screen grid>
      <Stack.Screen options={{ title: shown }} />
      <View style={{ alignItems: 'center', gap: 12 }}>
        <Button title={tr('read', lang)} icon="book-outline" tone="accent" style={{ minWidth: 200 }} onPress={() => router.push({ pathname: '/bani/[id]', params: { id: String(baniId), title: name } })} />
        {folder?.reciters.length ? <Text style={[typo('small', tr('linksOnly', lang)), { color: t.sub, textAlign: 'center' }]}>{tr('linksOnly', lang)}</Text> : null}
      </View>
      {/* Loading, no internet or a failed answer: said plainly, with Try again. "Not added yet" only once the answer is
          in and neither place has a recording of this bani. */}
      <RecordingsState rec={rec} lang={lang} />
      {rec.load === 'ready' && (!folder || !folder.count) ? (
        <StateNote art={EmptyListen} body={tr('baniNoAudioYet', lang)} />
      ) : null}
      {folder?.reciters.map((r) => (
        <View key={r.name}>
          <SectionTitle title={`${r.name} · ${versionsText(r.versions.length, lang)}`} />
          <ListGroup>{r.versions.map((x) => <ListenRow key={x.id} item={x} lang={lang} />)}</ListGroup>
        </View>
      ))}
      {tracks.length ? (
        <View>
          <SectionTitle title={`${tr('libraryRecordings', lang)} · ${versionsText(tracks.length, lang)}`} />
          <BaniLibrary tracks={tracks} lang={lang} />
        </View>
      ) : null}
      <PageLanguage lang={lang} setLang={setLang} />
    </Screen>
  );
}
