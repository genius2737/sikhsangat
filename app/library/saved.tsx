// Tracks saved for offline on this phone. Works without internet: everything here plays from the local copy.
import React from 'react';
import { FlatList, Text } from 'react-native';
import { type, useTheme } from '@/ui';
import { EmptySaved } from '@/art';
import { StateNote } from '@/page/parts';
import { plural } from '@/library/logic';
import { useOffline } from '@/library/offline';
import { LibraryHeader, LibraryOff, TrackRow, useLibraryOn, useListStyle } from '@/library/components';
import { ScopedBox, useScoped } from '@/search/Scoped';
import { TEXT_OF } from '@/search/scopes';

export default function Saved() {
  const t = useTheme();
  const enabled = useLibraryOn();
  const list = useListStyle();
  const off = useOffline();
  const scoped = useScoped('library-saved', off.saved, TEXT_OF.track);
  if (!enabled) return <FlatList {...list} data={[]} renderItem={null} ListHeaderComponent={<LibraryOff />} />;
  return (
    <FlatList
      {...list}
      data={scoped.shown}
      keyExtractor={(s) => s.id}
      renderItem={({ item: s, index }) => <TrackRow track={s} queue={scoped.shown} index={index} first={index === 0} last={index === scoped.shown.length - 1} />}
      ListHeaderComponent={
        <LibraryHeader>
          {scoped.on && off.saved.length ? <ScopedBox scope="library" query={scoped.query} setQuery={scoped.setQuery} count={scoped.active ? scoped.shown.length : null} /> : null}
          {off.saved.length ? (
            <Text style={[type.label, { color: t.sub, marginBottom: 12 }]}>{`${plural(off.saved.length, 'track')} on this phone. They play without internet. Tap the bin to delete one.`}</Text>
          ) : (
            <StateNote art={EmptySaved} body={off.supported ? 'Nothing saved yet. Tap the download button on a track to keep it on this phone.' : 'Saving for offline works in the Android and iPhone apps.'} />
          )}
        </LibraryHeader>
      }
    />
  );
}
