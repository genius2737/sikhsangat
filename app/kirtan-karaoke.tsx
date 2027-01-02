import React from 'react';
import { router, Stack } from 'expo-router';
import { ActivityIndicator, Text, View } from 'react-native';
import { WithSave } from '@/favourites/FavSheet';
import { saveListen } from '@/favourites/recordings';
import { Button, ListGroup, ListItem, Screen, SectionTitle, type, typo, useTheme } from '@/ui';
import { EmptyListen, EmptyOffline, EmptySearch } from '@/art';
import { Opener } from '@/listen/page';
import { StateNote } from '@/page/parts';
import { useAwakeWhileFocused } from '@/safeKeepAwake';
import { API_URL, useContent } from '@/content';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';
import { karaokeGrade } from '@/devnotes/logic';
import { useListen } from '@/listen/PlayerProvider';
import NowPlaying from '@/listen/NowPlaying';
import { useKirtanLang, useKirtanLibrary } from '@/kirtanlibrary/hooks';
import { hasKaraoke, singId, t as words, tapAction, toPlayerItem } from '@/kirtanlibrary/logic';
import { SearchBox } from '@/library/components';
import { LIST_SEARCH_FLAG } from '@/search/listFilter';
import { ScopedBox, useScopeQuery, useScopesOn } from '@/search/Scoped';
import { sing as singWords, whatYouCanDo } from '@/kirtanlibrary/sing';
import { HomeButton } from '@/page/WayOn';
import { useChrome } from '@/chrome/useChrome';

// Sing Kirtan (More > Sing Kirtan and Home > Explore, owner request 20 Dec 2026, StarMaker-style): karaoke from the
// Kirtan library (feat_kirtan_library) with its sing-along tools on the player card (tune guide, sing after the ragi,
// practice speed, record a take, practice log; each behind its own switch). While the tune guide is on it lists only
// the recordings ready with their tune (a sample first, owner 20 Dec 2026); while none is, it says so and opens the
// Kirtan library, where every recording with lit lines is.
// Karaoke from the Kirtan library (feat_kirtan_library): the player card of the track that is playing, with its kirtan
// lines lit in time (src/library/KirtanLines.tsx, inside NowPlaying). The audio is the same player bar as Radio; it
// streams from the track's own link and is never downloaded or stored. Works while the Library screen is off.
// Below it (or alone, when nothing is playing) the recordings that have karaoke lines, to pick one directly: never an
// empty screen. What can be done with them is told at the end. They play as one list, so the next one follows when a Shabad ends.
const FILTER = { raga: '', ragi: '', source: '', q: '', karaoke: true };

export default function KirtanKaraoke() {
  const { on } = useContent();
  const hideDev = useHideDevNotes(); // no bare grade letter on release
  const t = useTheme();
  const { item, phase } = useListen();
  useAwakeWhileFocused('kirtan-karaoke', !!item && phase === 'playing');
  const [lang] = useKirtanLang();
  const L = words(lang);
  const S = singWords(lang);
  const ct = useChrome();
  // Search (feat_list_search): the Kirtan library's own search, over every karaoke recording.
  const scopes = useScopesOn();
  const find = useScopeQuery('kirtan-karaoke', 0); // useKirtanLibrary waits for the pause
  const q = find.query;
  const search = scopes || on(LIST_SEARCH_FLAG);
  const guide = on('sing_guide');
  // Sing Kirtan lists only the recordings ready with their tune guide while the guide is on (owner: a sample of 2 or 3
  // first, then the rest); with it off, every recording with karaoke lines, as before.
  const lib = useKirtanLibrary({ ...FILTER, q: search ? q.trim() : '', ...(guide ? { tune: true } : {}) });
  const tunes = lib.page ? lib.page.tune : 0;
  const can = whatYouCanDo(S, on, guide ? tunes : 0, lib.page ? lib.page.backing : 0);
  const count = lib.page ? (guide || (search && !!q.trim()) ? (lib.fresh ? lib.page.total : null) : lib.page.karaoke) : null;
  const tracks = lib.items.filter((e) => tapAction(e) === 'play' && hasKaraoke(e));
  // A row opens its Sing screen (app/sing/[id].tsx): the song page, then singing over the music with the words filling.
  const sing = (e: (typeof tracks)[number]) => router.push({ pathname: '/sing/[id]', params: { id: singId(e) } });
  if (!on('kirtan_library')) return <Screen grid><Stack.Screen options={{ title: S.title }} /><StateNote art={EmptyListen} body={L.off}><HomeButton /></StateNote></Screen>;
  return (
    <Screen grid>
      <Stack.Screen options={{ title: S.title }} />
      {item ? <NowPlaying words /> : <Opener art={EmptyListen} width={90}>{S.pick}</Opener>}
      <SectionTitle title={`${guide ? S.ready : ct('Recordings to sing along with')}${count != null ? ` (${count.toLocaleString()})` : ''}`} />
      {scopes ? <ScopedBox scope="kirtan" query={q} setQuery={find.setQuery} count={q.trim() && lib.fresh && lib.page ? lib.page.total : null} searching={!!q.trim() && lib.state === 'loading'} />
        : search ? <SearchBox value={q} onChange={find.setQuery} placeholder={L.search} /> : null}
      {lib.state === 'loading' && !tracks.length ? <ActivityIndicator accessibilityLabel={L.loading} style={{ marginVertical: 16 }} /> : null}
      {lib.state === 'offline' || lib.state === 'error' ? (
        <StateNote kind={lib.state} art={EmptyOffline} body={ct('The list could not be loaded. Check your internet, then tap {button}.', { button: L.retry })} action={L.retry} onAction={lib.retry} />
      ) : null}
      {lib.state === 'ready' && lib.fresh && !tracks.length && !(scopes && q.trim()) ? (
        search && q.trim() ? <StateNote art={EmptySearch} body={L.noResults} />
          : guide ? (
            <View style={{ gap: 10 }}>
              <StateNote body={S.samplePending} />
              <Button title={S.openLibrary} tone="ghost" onPress={() => router.push('/kirtan-library')} />
            </View>
          ) : <StateNote body={ct('There is nothing to sing along with yet.')} />
      ) : null}
      {tracks.length ? (
        <ListGroup>
          {tracks.map((e) => {
            const cur = item?.key === toPlayerItem(e).key;
            return (
              <WithSave key={e.id} item={saveListen(toPlayerItem(e), API_URL)}>
              <ListItem icon="mic-outline" label={e.title} a11y={ct('Sing {title}, {ragi}', { title: e.title, ragi: e.ragi })}
                detail={[cur ? ct('Playing now') : '', e.ragi, e.backing && on('sing_backing') ? ct('Music only ready') : '', karaokeGrade(String(e.karaoke), hideDev)].filter(Boolean).join(' · ')}
                onPress={() => sing(e)} />
              </WithSave>
            );
          })}
        </ListGroup>
      ) : null}
      {lib.hasMore ? (
        <View style={{ marginTop: 12 }}><Button title={ct(lib.loadingMore ? 'Loading…' : 'Show more')} tone="ghost" onPress={lib.loadMore} disabled={lib.loadingMore} /></View>
      ) : null}
      {/* While the tune guide is on, only the recordings with a tune are listed above: the others, our own among them, are one press away. */}
      {guide && !q.trim() && tracks.length > 0 && lib.page && lib.page.karaoke > lib.page.tune ? (
        <View style={{ marginTop: 12 }}><Button title={`${ct('Recordings to sing along with')} (${lib.page.karaoke.toLocaleString()})`} tone="ghost" onPress={() => router.push('/kirtan-library?list=sing')} /></View>
      ) : null}
      <SectionTitle title={S.what} />
      <View style={{ gap: 4 }} accessible accessibilityLabel={`${S.what}: ${can.join(' ')}`}>
        {can.map((w) => <Text key={w} style={[typo('small', `•  ${w}`), { color: t.sub }]}>{`•  ${w}`}</Text>)}
      </View>
    </Screen>
  );
}
