// Tracks saved for offline on this phone. Works without internet: everything here plays from the local copy.
// With feat_download_manager on this is also the Downloads screen: size of each copy, storage used, delete all,
// downloads that failed (with Retry), and the "Download only on Wi-Fi" switch.
import React from 'react';
import { FlatList, Text, View } from 'react-native';
import { Button, SwitchRow, type, useTheme } from '@/ui';
import { confirmAction } from '@/ask';
import { useContent } from '@/content';
import { EmptySaved } from '@/art';
import { StateNote } from '@/page/parts';
import { formatBytes, plural, totalBytes } from '@/library/logic';
import { deleteAllOffline, deleteOffline, forgetFailed, saveForOffline, setWifiOnly, useOffline } from '@/library/offline';
import { useRecordingChanges } from '@/library/hooks';
import { LibraryHeader, LibraryOff, TrackRow, useLibraryOn, useListStyle } from '@/library/components';
import { ScopedBox, useScoped } from '@/search/Scoped';
import { TEXT_OF } from '@/search/scopes';

function Manager() {
  const t = useTheme();
  const off = useOffline();
  const used = totalBytes(off.saved);
  const unknown = off.saved.some((s) => !s.size);
  return (
    <View style={{ marginBottom: 12, gap: 8 }}>
      {off.saved.length ? (
        <Text accessibilityLiveRegion="polite" style={[type.label, { color: t.ink }]}>
          {`${formatBytes(used)}${unknown ? '+' : ''} used by ${plural(off.saved.length, 'download')}`}
        </Text>
      ) : null}
      <SwitchRow
        label="Download only on Wi-Fi"
        detail="Saving waits until you are on Wi-Fi, so mobile data is not used."
        value={off.wifiOnly}
        onChange={setWifiOnly}
      />
      {off.failed.map(({ track, why }) => (
        <View key={track.id} style={{ gap: 6, paddingVertical: 6 }}>
          <Text style={[type.small, { color: t.ink }]}>
            {why === 'wifi' ? `"${track.title}" is waiting for Wi-Fi. It starts by itself when this phone is on Wi-Fi.` : `"${track.title}" did not download.`}
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {why === 'wifi' ? null : <Button title="Try again" tone="ghost" onPress={() => saveForOffline(track)} accessibilityLabel={`Try again to save ${track.title}`} />}
            <Button title={why === 'wifi' ? 'Cancel' : 'Remove'} tone="ghost" onPress={() => forgetFailed(track.id)} accessibilityLabel={why === 'wifi' ? `Cancel the download of ${track.title}` : `Remove ${track.title} from failed downloads`} />
          </View>
        </View>
      ))}
      {off.saved.length ? (
        <Button
          title="Delete all downloads"
          tone="ghost"
          icon="trash-outline"
          onPress={() => confirmAction('Delete all downloads?', `${plural(off.saved.length, 'track')} will be removed from this phone. You can still stream them.`, 'Delete all', deleteAllOffline, { destructive: true })}
        />
      ) : null}
    </View>
  );
}

export default function Saved() {
  const t = useTheme();
  const enabled = useLibraryOn();
  const manager = useContent().on('download_manager');
  const list = useListStyle();
  const off = useOffline();
  const { removed, ragi } = useRecordingChanges();
  const named = off.saved.map((s) => ({ ...s, artist: ragi(s.id, s.artist) ?? s.artist }));
  const scoped = useScoped('library-saved', named, TEXT_OF.track);
  const playable = scoped.shown.filter((s) => !removed.has(s.id));
  if (!enabled) return <FlatList {...list} data={[]} renderItem={null} ListHeaderComponent={<LibraryOff />} />;
  return (
    <FlatList
      {...list}
      data={scoped.shown}
      keyExtractor={(s) => s.id}
      renderItem={({ item: s, index }) => (removed.has(s.id) ? (
        <View style={{ paddingVertical: 12, gap: 6 }}>
          <Text style={[type.bodyStrong, { color: t.ink }]}>{s.title}</Text>
          <Text style={[type.small, { color: t.sub }]}>This recording was removed.</Text>
          <Button title="Delete from this phone" tone="ghost" onPress={() => deleteOffline(s.id)} />
        </View>
      ) : <TrackRow track={s} queue={playable} index={playable.indexOf(s)} first={index === 0} last={index === scoped.shown.length - 1} />)}
      ListHeaderComponent={
        <LibraryHeader>
          {scoped.on && off.saved.length ? <ScopedBox scope="library" query={scoped.query} setQuery={scoped.setQuery} count={scoped.active ? scoped.shown.length : null} /> : null}
          {off.saved.length ? (
            <Text style={[type.label, { color: t.sub, marginBottom: 12 }]}>{`${plural(off.saved.length, 'track')} on this phone. They play without internet. Tap the bin to delete one.`}</Text>
          ) : (
            <StateNote art={EmptySaved} body={off.supported ? 'Nothing saved yet. Tap the download button on a track to keep it on this phone.' : 'Saving for offline works in the Android and iPhone apps.'} />
          )}
          {manager && off.supported ? <Manager /> : null}
        </LibraryHeader>
      }
    />
  );
}
