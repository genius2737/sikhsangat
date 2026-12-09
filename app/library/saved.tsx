// Tracks saved for offline on this phone. Works without internet: everything here plays from the local copy.
import React from 'react';
import { FlatList, Text } from 'react-native';
import { type, useTheme } from '@/ui';
import { EmptySaved } from '@/art';
import { StateNote } from '@/listen/page';
import { plural } from '@/library/logic';
import { useOffline } from '@/library/offline';
import { LibraryHeader, LibraryOff, TrackRow, useLibraryOn, useListStyle } from '@/library/components';

export default function Saved() {
  const t = useTheme();
  const enabled = useLibraryOn();
  const list = useListStyle();
  const off = useOffline();
  if (!enabled) return <FlatList {...list} data={[]} renderItem={null} ListHeaderComponent={<LibraryOff />} />;
  return (
    <FlatList
      {...list}
      data={off.saved}
      keyExtractor={(s) => s.id}
      renderItem={({ item: s, index }) => <TrackRow track={s} queue={off.saved} index={index} first={index === 0} last={index === off.saved.length - 1} />}
      ListHeaderComponent={
        <LibraryHeader>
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
