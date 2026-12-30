import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { P, Screen, SectionTitle, ListGroup, type, typo, useTheme, column } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptySearch } from '@/art/objects';
import { useContent } from '@/content';
import NowPlaying from '@/listen/NowPlaying';
import { useListen } from '@/listen/PlayerProvider';
import { SehajGoOn, TrackRow } from '@/sehajpaath/components';
import { useSehajTracks } from '@/sehajpaath/lazyTracks';
import { LICENCE, SOURCE_FOLDER, RECITER, TEXT, TITLE_WORDS, angWords, onServer } from '@/sehajpaath/logic';
import { OwnRecordings } from '@/ownrecordings/OwnRecordings';
import { useChrome, useHeaderTitle } from '@/chrome/useChrome';
import { useSehajHave } from '@/sehajpaath/have';
import { SearchBox } from '@/library/components';
import { LIST_SEARCH_FLAG, angTrackMatches } from '@/search/listFilter';
import { ScopedBox, useScopeQuery, useScopesOn } from '@/search/Scoped';
import { filterRows } from '@/search/logic';
import { DEBUG } from '@/debug';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';

// Sehaj Paath - Giani Mehnga Singh (feat_sehaj), from the Guru Granth Sahib section: one entry per recording,
// under its exact name, with the Angs it reads. Shown in blocks of Angs so the long list is easy to move through.
const BLOCK = 100;
const COLUMN = column;

export default function SehajPaath() {
  const hideDev = useHideDevNotes();
  const ct = useChrome();
  const header = useHeaderTitle();
  const t = useTheme();
  const { on } = useContent();
  const { item } = useListen();
  const [typed, setQ] = useState('');
  const scopes = useScopesOn();
  const find = useScopeQuery('sehaj');
  // Only the recordings the server really has (C3): a row whose file is missing is not shown.
  const { have, load, retry } = useSehajHave(on('sehaj'));
  const tracks = useSehajTracks(on('sehaj'));
  const READY = onServer(tracks, have);
  const intro = READY.length === tracks.length ? ct(TEXT.intro, { name: RECITER }) : ct(TEXT.introSome, { name: RECITER });
  const title = ct(TITLE_WORDS, { name: RECITER }), some = ct(TEXT.some), licence = (DEBUG && !hideDev) ? `${LICENCE}. ${SOURCE_FOLDER}` : ''; // everybody else reads the source on Credits (owner, 29 Dec 2026)
  const placeholder = ct('Search by Ang number');
  if (!on('sehaj')) return <Screen grid><Stack.Screen options={{ title: header('Sehaj Paath') }} /><P>{ct(TEXT.off)}</P></Screen>;
  // Search (feat_list_search): by Ang number or by the recording's name.
  const search = scopes || on(LIST_SEARCH_FLAG);
  const q = scopes ? find.q : typed;
  // A number is an Ang; words match the recording's name (across scripts with feat_search_scopes).
  const shown = !search || !q.trim() ? READY : scopes && !/^[\d੦-੯\s]+$/.test(q) ? filterRows(READY, q, (x) => `${ct(...angWords(x))} ${x.original_name}`) : READY.filter((x) => angTrackMatches(q, x));
  const blocks = [...new Set(shown.map((x) => Math.floor((x.angFrom - 1) / BLOCK)))];
  return (
    <Screen grid>
      <Stack.Screen options={{ title: header('Sehaj Paath') }} />
      {item?.kind === 'sehaj' ? <NowPlaying words /> : null}
      <Text accessibilityRole="header" style={[typo('title', title), { color: t.ink }]}>{title}</Text>
      {READY.length ? <Text style={[typo('body', intro), { color: t.sub, marginTop: 4, marginBottom: 12 }]}>{intro}</Text> : null}
      {!READY.length ? (
        load === 'asking' || !tracks.length ? <StateNote kind="loading" body={ct(TEXT.checking)} />
          : load === 'failed' ? <StateNote kind="error" body={ct(TEXT.failed)} action={ct(TEXT.retry)} onAction={retry} />
            : <StateNote art={EmptySearch} body={ct(TEXT.none)} action={ct(TEXT.read)} onAction={() => router.push('/sggs')} />
      ) : null}
      {READY.length && READY.length < tracks.length ? <Text style={[typo('small', some), { color: t.sub, marginBottom: 12 }]}>{some}</Text> : null}
      <SehajGoOn />
      {!READY.length ? null : scopes ? <ScopedBox scope="granths" query={find.query} setQuery={find.setQuery} placeholder={placeholder} count={q ? shown.length : null} />
        : search ? <SearchBox value={typed} onChange={setQ} placeholder={placeholder} /> : null}
      {READY.length && !shown.length && !scopes ? (
        <StateNote art={EmptySearch} body={ct('Nothing matches.')} />
      ) : null}
      {blocks.map((b) => (
        <View key={b} style={{ marginTop: 8 }}>
          <SectionTitle title={ct('From Ang {n}', { n: b * BLOCK + 1 })} />
          <ListGroup>
            {shown.filter((x) => Math.floor((x.angFrom - 1) / BLOCK) === b).map((x) => <TrackRow key={x.no} track={x} />)}
          </ListGroup>
        </View>
      ))}
      <OwnRecordings kind="sehaj" title="Another Sehaj Paath" />
      {licence ? <Text style={[typo('small', licence), { color: t.sub, marginTop: 28 }]}>{licence}</Text> : null}
    </Screen>
  );
}
