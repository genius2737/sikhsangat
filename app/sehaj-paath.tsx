import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { P, Screen, SectionTitle, ListGroup, type, typo, useTheme, column } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptySearch } from '@/art/objects';
import { useContent } from '@/content';
import NowPlaying from '@/listen/NowPlaying';
import { useListen } from '@/listen/PlayerProvider';
import { TRACKS, TrackRow } from '@/sehajpaath/components';
import { LICENCE, SOURCE_FOLDER, TEXT, TITLE, onServer } from '@/sehajpaath/logic';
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
  const t = useTheme();
  const { on } = useContent();
  const { item } = useListen();
  const [typed, setQ] = useState('');
  const scopes = useScopesOn();
  const find = useScopeQuery('sehaj');
  // Only the recordings the server really has (C3): a row whose file is missing is not shown.
  const { have, load, retry } = useSehajHave(on('sehaj'));
  const READY = onServer(TRACKS, have);
  const intro = READY.length === TRACKS.length ? TEXT.intro : TEXT.introSome;
  if (!on('sehaj')) return <Screen style={COLUMN}><Stack.Screen options={{ title: 'Sehaj Paath' }} /><P>{TEXT.off}</P></Screen>;
  // Search (feat_list_search): by Ang number or by the recording's name.
  const search = scopes || on(LIST_SEARCH_FLAG);
  const q = scopes ? find.q : typed;
  // A number is an Ang; words match the recording's name (across scripts with feat_search_scopes).
  const shown = !search || !q.trim() ? READY : scopes && !/^[\d੦-੯\s]+$/.test(q) ? filterRows(READY, q, (x) => x.original_name) : READY.filter((x) => angTrackMatches(q, x));
  const blocks = [...new Set(shown.map((x) => Math.floor((x.angFrom - 1) / BLOCK)))];
  return (
    <Screen style={COLUMN}>
      <Stack.Screen options={{ title: 'Sehaj Paath' }} />
      {item?.kind === 'sehaj' ? <NowPlaying /> : null}
      <Text accessibilityRole="header" style={[typo('title', TITLE), { color: t.ink }]}>{TITLE}</Text>
      {READY.length ? <Text style={[typo('body', intro), { color: t.sub, marginTop: 4, marginBottom: 12 }]}>{intro}</Text> : null}
      {!READY.length ? (
        load === 'asking' ? <StateNote kind="loading" body={TEXT.checking} />
          : load === 'failed' ? <StateNote kind="error" body={TEXT.failed} action={TEXT.retry} onAction={retry} />
            : <StateNote art={EmptySearch} body={TEXT.none} action={TEXT.read} onAction={() => router.push('/sggs')} />
      ) : null}
      {READY.length && READY.length < TRACKS.length ? <Text style={[typo('small', TEXT.some), { color: t.sub, marginBottom: 12 }]}>{TEXT.some}</Text> : null}
      {!READY.length ? null : scopes ? <ScopedBox scope="granths" query={find.query} setQuery={find.setQuery} placeholder="Search by Ang number or name" count={q ? shown.length : null} />
        : search ? <SearchBox value={typed} onChange={setQ} placeholder="Search by Ang number or name" /> : null}
      {READY.length && !shown.length && !scopes ? (
        <StateNote art={EmptySearch} body="Nothing matches." />
      ) : null}
      {blocks.map((b) => (
        <View key={b} style={{ marginTop: 8 }}>
          <SectionTitle title={`From Ang ${b * BLOCK + 1}`} />
          <ListGroup>
            {shown.filter((x) => Math.floor((x.angFrom - 1) / BLOCK) === b).map((x) => <TrackRow key={x.no} track={x} />)}
          </ListGroup>
        </View>
      ))}
      <Text style={[type.small, { color: t.sub, marginTop: 28 }]}>{(DEBUG && !hideDev) ? `${LICENCE}. ${SOURCE_FOLDER}` : LICENCE}</Text>
    </Screen>
  );
}
