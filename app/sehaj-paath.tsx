import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { P, Screen, SectionTitle, ListGroup, type, typo, useTheme, column } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptySearch } from '@/art/objects';
import { useContent } from '@/content';
import NowPlaying from '@/listen/NowPlaying';
import { useListen } from '@/listen/PlayerProvider';
import { TRACKS, TrackRow } from '@/sehajpaath/components';
import { LICENCE, SOURCE_FOLDER, TEXT, TITLE } from '@/sehajpaath/logic';
import { SearchBox } from '@/library/components';
import { LIST_SEARCH_FLAG, angTrackMatches } from '@/search/listFilter';
import { ScopedBox, useScopeQuery, useScopesOn } from '@/search/Scoped';
import { filterRows } from '@/search/logic';
import { DEBUG } from '@/debug';
import { useChrome } from '@/chrome/useChrome';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';

// Sehaj Paath - Giani Mehnga Singh (feat_sehaj), from the Guru Granth Sahib section: one entry per recording,
// under its exact name, with the Angs it reads. Shown in blocks of Angs so the long list is easy to move through.
const BLOCK = 100;
const COLUMN = column;

export default function SehajPaath() {
  const hideDev = useHideDevNotes();
  const t = useTheme();
  const ct = useChrome();
  const { on } = useContent();
  const { item } = useListen();
  const [typed, setQ] = useState('');
  const scopes = useScopesOn();
  const find = useScopeQuery('sehaj');
  if (!on('sehaj')) return <Screen style={COLUMN}><Stack.Screen options={{ title: 'Sehaj Paath' }} /><P>{ct(TEXT.off)}</P></Screen>;
  // Search (feat_list_search): by Ang number or by the recording's name.
  const search = scopes || on(LIST_SEARCH_FLAG);
  const q = scopes ? find.q : typed;
  // A number is an Ang; words match the recording's name (across scripts with feat_search_scopes).
  const shown = !search || !q.trim() ? TRACKS : scopes && !/^[\d੦-੯\s]+$/.test(q) ? filterRows(TRACKS, q, (x) => x.original_name) : TRACKS.filter((x) => angTrackMatches(q, x));
  const blocks = [...new Set(shown.map((x) => Math.floor((x.angFrom - 1) / BLOCK)))];
  return (
    <Screen style={COLUMN}>
      <Stack.Screen options={{ title: 'Sehaj Paath' }} />
      {item?.kind === 'sehaj' ? <NowPlaying /> : null}
      <Text accessibilityRole="header" style={[typo('title', TITLE), { color: t.ink }]}>{TITLE}</Text>
      <Text style={[typo('body', ct(TEXT.intro)), { color: t.sub, marginTop: 4, marginBottom: 12 }]}>{ct(TEXT.intro)}</Text>
      {scopes ? <ScopedBox scope="granths" query={find.query} setQuery={find.setQuery} placeholder={ct('Search by Ang number or name')} count={q ? shown.length : null} />
        : search ? <SearchBox value={typed} onChange={setQ} placeholder={ct('Search by Ang number or name')} /> : null}
      {!shown.length && !scopes ? (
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
      <Text style={[type.small, { color: t.sub, marginTop: 28 }]}>{(DEBUG && !hideDev) ? `${LICENCE}. ${SOURCE_FOLDER}` : LICENCE}</Text>
    </Screen>
  );
}
