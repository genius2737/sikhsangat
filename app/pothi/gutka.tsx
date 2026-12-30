// My Gutka: the person's own lists of Shabads, on this phone. Make, rename, reorder and delete lists here.
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { router, Stack } from 'expo-router';
import { Button, GText, MIN_TOUCH, radius, typo, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useMiniPlayerSpace } from '@/listen/placement';
import { FAV_ID, MAX_LISTS, createList, listsFull, moveList, newListId } from '@/pothi/logic';
import { update } from '@/pothi/storage';
import { usePothiLists } from '@/pothi/saved';
import { COLUMN, IconButton, PothiOff } from '@/pothi/components';
import { PA } from '@/pothi/strings';
import { beside, listName, usePothiWords } from '@/pothi/usePothiWords';

export default function Gutka() {
  const t = useTheme();
  const { S, lang } = usePothiWords();
  const { on } = useContent();
  const extra = useMiniPlayerSpace();
  const st = usePothiLists();
  const [name, setName] = useState('');
  if (!on('pothi')) return <PothiOff />;
  const full = listsFull(st);
  const make = () => {
    const n = name.trim();
    if (!n || full) return;
    update((s) => createList(s, n, newListId(s, Date.now())));
    setName('');
  };
  return (
    <>
      <Stack.Screen options={{ title: S.myGutka }} />
      <ScrollView style={{ flex: 1, backgroundColor: t.bg }} keyboardShouldPersistTaps="handled" contentContainerStyle={[COLUMN, { padding: 20, paddingBottom: 48 + extra }]}>
        {lang === 'en' ? <GText size={20} bold>{PA.myGutka}</GText> : null}
        <Text style={[typo('body', S.myGutkaIntro), { color: t.sub, marginBottom: 16 }]}>{S.myGutkaIntro}</Text>
        {st.lists.map((l, i) => (
          <View key={l.id} style={{ flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: t.line }}>
            <Pressable
              onPress={() => router.push({ pathname: '/pothi/list', params: { id: l.id } })}
              accessibilityRole="button"
              accessibilityLabel={`${listName(l, S)}, ${S.shabads(l.items.length)}`}
              style={({ pressed }) => ({ flex: 1, minHeight: 64, paddingVertical: 12, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
            >
              <Text style={[typo('bodyStrong', l.id === FAV_ID ? S.favourites : l.name), { color: t.ink }]}>{l.id === FAV_ID ? beside(lang, S.favourites, PA.favourites) : l.name}</Text>
              <Text style={[typo('small', S.shabads(1)), { color: t.sub }]}>{S.shabads(l.items.length)}</Text>
            </Pressable>
            {l.id !== FAV_ID ? (
              <>
                <IconButton icon="arrow-up" label={`${S.moveUp}: ${l.name}`} disabled={i <= 1} onPress={() => update((s) => moveList(s, i, i - 1))} />
                <IconButton icon="arrow-down" label={`${S.moveDown}: ${l.name}`} disabled={i >= st.lists.length - 1} onPress={() => update((s) => moveList(s, i, i + 1))} />
              </>
            ) : null}
          </View>
        ))}
        <Text style={[typo('label', S.newListName), { color: t.ink, marginTop: 24, marginBottom: 8 }]}>{S.newListName}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <TextBox value={name} onChangeText={setName} onSubmitEditing={make} placeholder={S.newListHint} placeholderTextColor={t.sub} maxLength={40} accessibilityLabel={S.newListName}
            style={{ flexGrow: 1, flexBasis: 180, minWidth: 0, minHeight: MIN_TOUCH + 4, borderRadius: radius.chip, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, paddingHorizontal: 14, color: t.ink, fontFamily: typo('body', name || S.newListHint).fontFamily, fontSize: 16 }} />
          <Button title={S.create} icon="add" onPress={make} disabled={!name.trim()} />
        </View>
        {full ? <Text accessibilityLiveRegion="polite" style={[typo('small', S.listsFull(MAX_LISTS)), { color: t.ink, marginTop: 6 }]}>{S.listsFull(MAX_LISTS)}</Text>
          : !name.trim() ? <Text style={[typo('small', S.needName), { color: t.sub, marginTop: 6 }]}>{S.needName}</Text> : null}
      </ScrollView>
    </>
  );
}
