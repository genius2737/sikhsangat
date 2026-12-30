// One list (Favourites or one of My Gutka's): open a Shabad (its screen then offers the next one in this list),
// reorder, remove, rename or delete the list.
import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Modal } from '@/page/Modal';
import { TextBox } from '@/keyboard/Keyboard';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, radius, typo, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useMiniPlayerSpace } from '@/listen/placement';
import { FAV_ID, deleteList, listById, moveItem, putBack, removeFromList, renameList, type ShabadRef } from '@/pothi/logic';
import { update } from '@/pothi/storage';
import { usePothiLists, useSavedShabads } from '@/pothi/saved';
import { COLUMN, IconButton, Message, PothiOff, ShabadRow } from '@/pothi/components';
import { listName, usePothiWords } from '@/pothi/usePothiWords';
import { useUndo } from '@/page/Undo';
import { ScopedBox, useScoped } from '@/search/Scoped';
import { TEXT_OF } from '@/search/scopes';

const NO_ITEMS: ShabadRef[] = [];

export default function ListScreen() {
  const t = useTheme();
  const { S } = usePothiWords();
  const { on } = useContent();
  const extra = useMiniPlayerSpace();
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const st = usePothiLists();
  const saved = useSavedShabads();
  const list = listById(st, String(id));
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [asking, setAsking] = useState(false);
  const undo = useUndo(S.undo);
  const find = useScoped(`pothi:${id}`, list?.items ?? NO_ITEMS, TEXT_OF.shabad);
  if (!on('pothi')) return <PothiOff />;
  if (!list) return <><Stack.Screen options={{ title: S.myGutka }} /><View style={[COLUMN, { padding: 20 }]}><Message art="empty" text={S.listGone} /><View style={{ alignItems: 'center' }}><Button title={S.myGutka} tone="ghost" onPress={() => router.replace('/pothi/gutka' as never)} /></View></View></>; // audit L7
  const isFav = list.id === FAV_ID;
  const rename = () => { update((s) => renameList(s, list.id, name)); setEditing(false); };
  // Remove happens at one tap, so it can be undone.
  const takeOut = (r: ShabadRef, at: number) => {
    const text = S.removed(listName(list, S));
    if (isFav) return undo.offer(text, saved.remove(r));
    update((s) => removeFromList(s, list.id, r.id));
    undo.offer(text, () => update((s) => putBack(s, list.id, r, at)));
  };
  const remove = () => { setAsking(false); update((s) => deleteList(s, list.id)); router.dismissTo('/pothi/gutka' as never); };

  return (
    <>
      <Stack.Screen options={{ title: listName(list, S) }} />
      <ScrollView style={{ flex: 1, backgroundColor: t.bg }} keyboardShouldPersistTaps="handled" contentContainerStyle={[COLUMN, { padding: 20, paddingBottom: 48 + extra }]}>
        <Text style={[typo('small', S.savedOffline), { color: t.sub }]}>{S.shabads(list.items.length)} · {S.savedOffline}</Text>
        {editing ? (
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 12 }}>
            <TextBox value={name} onChangeText={setName} onSubmitEditing={rename} autoFocus maxLength={40} accessibilityLabel={S.rename}
              style={{ flex: 1, minWidth: 0, minHeight: 48, borderRadius: radius.chip, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, paddingHorizontal: 14, color: t.ink, fontFamily: typo('body', name).fontFamily, fontSize: 16 }} />
            <Button title={S.done} onPress={rename} />
          </View>
        ) : null}
        {undo.bar}
        {!list.items.length ? <><Message art="empty" text={isFav ? S.emptySaved : S.emptyList} /><View style={{ alignItems: 'center' }}><Button title={S.title} tone="ghost" onPress={() => router.push('/pothi' as never)} /></View></> : null}
        {find.on && list.items.length ? <ScopedBox name={{ en: 'Pothi', pa: 'ਪੋਥੀ', hi: 'पोथी' }} query={find.query} setQuery={find.setQuery} count={find.active ? find.shown.length : null} /> : null}
        {find.shown.map((r) => { const i = list.items.indexOf(r); return (
          <ShabadRow
            key={r.id}
            r={r}
            onPress={() => router.push({ pathname: '/pothi/shabad', params: { id: String(r.id), list: list.id } })}
            right={(
              <View style={{ flexDirection: 'row' }}>
                {find.active ? null : <IconButton icon="arrow-up" label={`${S.moveUp}: ${r.first}`} disabled={i === 0} onPress={() => (isFav ? saved.move(r.id, -1) : update((s) => moveItem(s, list.id, i, i - 1)))} />}
                {find.active ? null : <IconButton icon="arrow-down" label={`${S.moveDown}: ${r.first}`} disabled={i === list.items.length - 1} onPress={() => (isFav ? saved.move(r.id, 1) : update((s) => moveItem(s, list.id, i, i + 1)))} />}
                <IconButton icon="close" label={`${S.remove}: ${r.first}`} onPress={() => takeOut(r, i)} />
              </View>
            )}
          />
        ); })}
        {!isFav ? (
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
            <Button title={S.rename} tone="ghost" icon="create-outline" onPress={() => { setName(list.name); setEditing(true); }} />
            <Button title={S.delete} tone="ghost" icon="trash-outline" onPress={() => setAsking(true)} />
          </View>
        ) : null}
      </ScrollView>
      <Modal visible={asking} transparent animationType="fade" onRequestClose={() => setAsking(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(12,23,24,0.55)', justifyContent: 'center', padding: 20 }}>
          <View accessibilityViewIsModal style={{ backgroundColor: t.card, borderRadius: radius.sheet, padding: 24, gap: 14, width: '100%', maxWidth: 480, alignSelf: 'center' }}>
            <Text style={[typo('body', S.yesDelete), { color: t.ink }]}>{S.deleteAsk(list.name)}</Text>
            <Button title={S.yesDelete} onPress={remove} />
            <Button title={S.cancel} tone="ghost" onPress={() => setAsking(false)} />
          </View>
        </View>
      </Modal>
    </>
  );
}
