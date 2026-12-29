import React from 'react';
import { Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { ArchGrid, ArchTile, ListGroup, ListItem, Pill, Screen, SectionTitle, typo, useTheme } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptySaved } from '@/art';
import { EmptyListen } from '@/art/objects';
import { NITNEM } from '@/data/nitnem';
import { FOLDER_NAMES, MY_TEXT, baniFolders, baniName, groupByFolder, shownFolders, tr, versionsText, type FolderGroup } from '@/paath/logic';
import { usePaathItems, usePaathPrefs } from '@/paath/hooks';
import { ByReciter, LibraryRows, ListenRow, RecordingsState, useLibraryRecordings } from '@/paath/components';
import { OwnRecordings } from '@/ownrecordings/OwnRecordings';
import { GranthList } from '@/readaudio/GranthList';
import { useGranthAudio } from '@/readaudio/granthHooks';
import { useHeadings } from '@/library/hooks';
import { trCount } from '@/listen/say';
import { PageLanguage } from '@/listen/PageLanguage';
import { useContent } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { OfficialLinks } from '@/officiallinks/OfficialLinks';
import { TEXT as LINKS } from '@/officiallinks/logic';
import { HomeButton } from '@/page/WayOn';
import { baniIn } from '@/nitnem/baniIn';

// The Library's own name for its folder of paths.
const LIBRARY_PATHS = 'Nitnem and Paths';

// Paath audio (feat_paath_audio, on by default since 21 Dec 2026): every approved recording, in the same folders and order as the banis
// (Nitnem, Sukhmani Sahib, Dasam Bani, ...). Listen opens the official player; Read opens the bani with Follow along.
export default function PaathAudio() {
  const t = useTheme();
  const ct = useChrome();
  const { enabled, items } = usePaathItems();
  const granth = useGranthAudio(); // the Vaaran, Dasam Bani, Bhai Nand Lal Ji and the Rehatname
  const { lang, setLang } = usePaathPrefs();
  const { on } = useContent();
  const title = tr('paathAudio', lang);
  // What the Library has for each bani (what the reader plays), and its whole folder of paths, most not tied to one bani.
  // Until that answer is in, no bani is said to have "0 recordings" and the empty note waits (RecordingsState says why).
  const rec = useLibraryRecordings();
  const library = rec.data;
  const settled = rec.load === 'ready';
  const paths = useHeadings().data.find((h) => h.name === LIBRARY_PATHS);
  if (!enabled) return <Screen grid><Stack.Screen options={{ title }} /><StateNote art={EmptySaved} body={ct('Paath audio is not switched on.')}><HomeButton /></StateNote></Screen>;
  // feat_bani_folders: one folder per bani (Nitnem always, any other bani once it has a recording), each opening to every reciter version.
  const folders = on('bani_folders');
  const groups: FolderGroup[] = folders ? [] : groupByFolder(items, Object.keys(library).map(Number));
  const perBani = folders ? shownFolders(baniFolders(items, Object.fromEntries(Object.entries(library).map(([id, x]) => [id, x.length]))), settled) : [];
  const nameOf = (id: number) => NITNEM.find((x) => x.id === id)?.title ?? baniName(id);
  const read = (id: number) => router.push({ pathname: '/bani/[id]', params: { id: String(id), title: nameOf(id) } });
  const empty = settled && granth.state === 'ready' && !granth.items.length && !items.length && !Object.keys(library).length;
  return (
    <Screen grid>
      <Stack.Screen options={{ title }} />
      <View style={{ alignItems: 'center', gap: 12 }}>
        {on('my_nitnem') ? <Pill label={MY_TEXT.title[lang]} icon="list" onPress={() => router.push('/paath/mynitnem')} /> : null}
        {items.length || granth.items.length ? <Text style={[typo('small', tr('linksOnly', lang)), { color: t.sub, textAlign: 'center' }]}>{tr('linksOnly', lang)}</Text> : null}
      </View>
      <RecordingsState rec={rec} lang={lang} />
      {empty ? (
        <StateNote art={EmptyListen} body={tr('empty', lang)} />
      ) : null}
      <ByReciter library={library} lang={lang} nameOf={nameOf} />
      {[...new Set(perBani.map((f) => f.folder))].map((folder) => (
        <View key={folder}>
          <SectionTitle title={FOLDER_NAMES[folder][lang]} mark="paath-audio" />
          <ArchGrid>
            {perBani.filter((f) => f.folder === folder).map((f) => (
              <ArchTile
                key={f.baniId}
                gurmukhi={NITNEM.find((x) => x.id === f.baniId)?.gurmukhi}
                label={lang === 'pa' && NITNEM.some((x) => x.id === f.baniId) ? '' : baniIn(lang, f.baniId, nameOf(f.baniId))}
                accessibilityLabel={`${baniIn(lang, f.baniId, nameOf(f.baniId))}, ${versionsText(f.count, lang)}`}
                detail={versionsText(f.count, lang)}
                onPress={() => router.push({ pathname: '/paath/bani', params: { id: String(f.baniId) } })}
              />
            ))}
          </ArchGrid>
        </View>
      ))}
      {groups.map((g) => (
        <View key={g.id}>
          <SectionTitle title={FOLDER_NAMES[g.id][lang]} mark="paath-audio" />
          {g.banis.map((b) => (
            <View key={b.baniId} style={{ marginBottom: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                <Text style={[typo('bodyStrong', baniIn(lang, b.baniId, nameOf(b.baniId))), { color: t.ink, flex: 1 }]}>{baniIn(lang, b.baniId, nameOf(b.baniId))}</Text>
                <Pill label={tr('read', lang)} icon="book-outline" onPress={() => read(b.baniId)} />
              </View>
              {b.items.length ? <ListGroup>{b.items.map((x) => <ListenRow key={x.id} item={x} lang={lang} />)}</ListGroup> : null}
              {library[b.baniId] ? <LibraryRows tracks={library[b.baniId]} /> : null}
            </View>
          ))}
        </View>
      ))}
      <OwnRecordings kind="paath" title="Banis by Ang" />
      <GranthList items={granth.items} lang={lang} />
      {on('library') && paths ? (
        <View style={{ marginTop: 16 }}>
          <ListGroup><ListItem icon="library" label={ct(paths.name)} detail={trCount(ct, paths.count, 'recording')} onPress={() => router.push({ pathname: '/library/artists', params: { heading: paths.name } })} /></ListGroup>
        </View>
      ) : null}
      {/* The remaining paath pages from SikhNet Play and SikhLive.com, as official links (feat_sources; src/officiallinks). */}
      {on('sources') ? <OfficialLinks list="paath_links" heading={LINKS.paathHeading} /> : null}
      <PageLanguage lang={lang} setLang={setLang} />
    </Screen>
  );
}
