// Banis in folders, built from BaniDB's own /banis list in its own order (never re-sorted). Nitnem keeps its daily order.
import React from 'react';
import { ScrollView, Text } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ListGroup, ListItem, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { getBaniList } from '@/sources/api';
import type { FolderId } from '@/sources/logic';
import { Loading, openTarget, useLoad, useStrings } from '@/sources/components';

export default function Banis() {
  const t = useTheme();
  const { on } = useContent();
  const { L } = useStrings();
  const { folder } = useLocalSearchParams<{ folder?: string }>();
  const { data, err, retry } = useLoad(() => getBaniList(), []);
  const open = data?.folders.find((f) => f.id === folder) ?? null;

  if (!on('sources')) return <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20 }}><Text style={[type.body, { color: t.ink }]}>{L.notOn}</Text></ScrollView>;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 48 }}>
      <Stack.Screen options={{ title: open ? L.folders[open.id as FolderId] : L.banis }} />
      {!data ? <Loading err={err} retry={retry} /> : open ? (
        <ListGroup>
          {open.banis.map((b) => (
            <ListItem
              key={b.id}
              label={b.gurmukhi || `Bani ${b.id}`}
              detail={[b.translit, b.needsReview ? L.needsReview : ''].filter(Boolean).join(' · ')}
              onPress={() => openTarget({ kind: 'bani', n: b.id, len: 's' })}
            />
          ))}
        </ListGroup>
      ) : (
        <>
          <ListGroup>
            {data.folders.map((f) => (
              <ListItem
                key={f.id}
                icon="folder"
                label={L.folders[f.id]}
                detail={`${f.banis.length}${f.needsReview ? ` · ${L.needsReview}` : ''}`}
                onPress={() => router.push({ pathname: '/granths/banis', params: { folder: f.id } })}
                right={<Ionicons name="chevron-forward" size={20} color={t.sub} />}
              />
            ))}
          </ListGroup>
          {data.fromCache ? <Text style={[type.small, { color: t.sub, marginTop: 10 }]}>{L.offlineCopy}</Text> : null}
        </>
      )}
      <Text style={[type.small, { color: t.sub, marginTop: 20 }]}>{L.credit}</Text>
    </ScrollView>
  );
}
