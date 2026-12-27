// Tracks saved for offline on this phone. Works without internet: everything here plays from the local copy.
// With feat_download_manager on this is also the Downloads screen: size of each copy, storage used, delete all,
// downloads that failed (with Retry), and the "Download only on Wi-Fi" switch.
import React from 'react';
import { FlatList, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, SwitchRow, type, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { confirmAction } from '@/ask';
import { useContent } from '@/content';
import { EmptySaved } from '@/art';
import { StateNote } from '@/page/parts';
import { formatBytes, totalBytes } from '@/library/logic';
import { deleteAllOffline, deleteOffline, forgetFailed, saveForOffline, setWifiOnly, useOffline } from '@/library/offline';
import { useRecordingChanges } from '@/library/hooks';
import { LibraryHeader, LibraryOff, ListCell, TrackRow, useLibraryOn, useListStyle } from '@/library/components';
import { ScopedBox, useScoped } from '@/search/Scoped';
import { TEXT_OF } from '@/search/scopes';

function Manager() {
  const t = useTheme();
  const ct = useChrome();
  const off = useOffline();
  const used = totalBytes(off.saved);
  const unknown = off.saved.some((s) => !s.size);
  return (
    <View style={{ marginBottom: 12, gap: 8 }}>
      {off.saved.length ? (
        <Text accessibilityLiveRegion="polite" style={[typo('label', ct('{size} used by {n} downloads')), { color: t.ink }]}>
          {ct(off.saved.length === 1 ? '{size} used by {n} download' : '{size} used by {n} downloads', { size: `${formatBytes(used)}${unknown ? '+' : ''}`, n: off.saved.length.toLocaleString() })}
        </Text>
      ) : null}
      <SwitchRow
        label={ct('Download only on Wi-Fi')}
        detail={ct('Saving waits until you are on Wi-Fi, so mobile data is not used.')}
        value={off.wifiOnly}
        onChange={setWifiOnly}
      />
      {off.failed.map(({ track, why }) => (
        <View key={track.id} style={{ gap: 6, paddingVertical: 6 }}>
          <Text style={[typo('small', ct('"{title}" did not download.')), { color: t.ink }]}>
            {ct(why === 'wifi' ? '"{title}" is waiting for Wi-Fi. It starts by itself when this phone is on Wi-Fi.' : '"{title}" did not download.', { title: track.title })}
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {why === 'wifi' ? null : <Button title={ct('Try again')} tone="ghost" onPress={() => saveForOffline(track)} accessibilityLabel={ct('Try again to save {title}', { title: track.title })} />}
            <Button title={ct(why === 'wifi' ? 'Cancel' : 'Remove')} tone="ghost" onPress={() => forgetFailed(track.id)} accessibilityLabel={ct(why === 'wifi' ? 'Cancel the download of {title}' : 'Remove {title} from failed downloads', { title: track.title })} />
          </View>
        </View>
      ))}
      {off.saved.length ? (
        <Button
          title={ct('Delete all downloads')}
          tone="ghost"
          icon="trash-outline"
          onPress={() => confirmAction(ct('Delete all downloads?'), ct(off.saved.length === 1 ? '{n} recording will be removed from this phone. You can still stream them.' : '{n} recordings will be removed from this phone. You can still stream them.', { n: off.saved.length.toLocaleString() }), ct('Delete all'), deleteAllOffline, { destructive: true })}
        />
      ) : null}
    </View>
  );
}

export default function Saved() {
  const t = useTheme();
  const ct = useChrome();
  const enabled = useLibraryOn();
  const manager = useContent().on('download_manager');
  const list = useListStyle();
  const off = useOffline();
  const { removed, ragi } = useRecordingChanges();
  const named = off.saved.map((s) => ({ ...s, artist: ragi(s.id, s.artist) ?? s.artist }));
  const scoped = useScoped('library-saved', named, TEXT_OF.track);
  const playable = scoped.shown.filter((s) => !removed.has(s.id));
  if (!enabled) return <FlatList key={list.numColumns} {...list} data={[]} renderItem={null} ListHeaderComponent={<LibraryOff />} />;
  return (
    <FlatList
      key={list.numColumns} {...list}
      data={scoped.shown}
      keyExtractor={(s) => s.id}
      renderItem={({ item: s, index }) => <ListCell>{removed.has(s.id) ? (
        <View style={{ paddingVertical: 12, gap: 6 }}>
          <Text style={[typo('bodyStrong', s.title), { color: t.ink }]}>{s.title}</Text>
          <Text style={[typo('small', ct('This recording was removed.')), { color: t.sub }]}>{ct('This recording was removed.')}</Text>
          <Button title={ct('Delete from this phone')} tone="ghost" onPress={() => deleteOffline(s.id)} />
        </View>
      ) : <TrackRow track={s} queue={playable} index={playable.indexOf(s)} first={index < list.numColumns} last={index === scoped.shown.length - 1} />}</ListCell>}
      ListHeaderComponent={
        <LibraryHeader>
          {scoped.on && off.saved.length ? <ScopedBox scope="library" query={scoped.query} setQuery={scoped.setQuery} count={scoped.active ? scoped.shown.length : null} /> : null}
          {off.saved.length ? (
            <Text style={[typo('label', ct('{n} recordings on this phone. They play without internet. Tap the bin to delete one.')), { color: t.sub, marginBottom: 12 }]}>{ct(off.saved.length === 1 ? '{n} recording on this phone. It plays without internet. Tap the bin to delete it.' : '{n} recordings on this phone. They play without internet. Tap the bin to delete one.', { n: off.saved.length.toLocaleString() })}</Text>
          ) : (
            <StateNote art={EmptySaved} body={ct(off.supported ? 'Nothing saved yet. Tap the download button on a recording to keep it on this phone.' : 'Saving for offline works in the Android and iPhone apps.')} action={ct('Open the Library')} onAction={() => router.navigate('/library')} />
          )}
          {manager && off.supported ? <Manager /> : null}
        </LibraryHeader>
      }
    />
  );
}
