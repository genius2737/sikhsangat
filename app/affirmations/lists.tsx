// My lists: the person's own lists of affirmations, kept on this phone. Make, reorder and open them here.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { router, Stack } from 'expo-router';
import { Button, MIN_TOUCH, P, Screen, fonts, type, useTheme, radius } from '@/ui';
import { useContent } from '@/content';
import { MAX_NAME, createList, moveList, newId } from '@/affirmations/logic';
import { update, useAffirmations } from '@/affirmations/storage';
import { AffOff, RoundButton } from '@/affirmations/components';
import { S } from '@/affirmations/strings';

export default function MyLists() {
  const t = useTheme();
  const { on } = useContent();
  const st = useAffirmations();
  const [name, setName] = useState('');
  if (!on('affirmations')) return <AffOff />;
  const make = () => {
    const n = name.trim();
    if (!n) return;
    update((s) => createList(s, n, newId('l', s, Date.now())));
    setName('');
  };
  return (
    <>
      <Stack.Screen options={{ title: S.myLists }} />
      <Screen>
        <P muted style={{ marginBottom: 16 }}>{S.myListsDetail}.</P>
        {st.lists.map((l, i) => (
          <View key={l.id} style={{ flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: t.line }}>
            <Pressable
              onPress={() => router.push({ pathname: '/affirmations/list', params: { id: l.id } })}
              accessibilityRole="button"
              accessibilityLabel={`${l.name}, ${S.lines(l.items.length)}`}
              style={({ pressed }) => ({ flex: 1, minHeight: 64, paddingVertical: 14, paddingRight: 8, opacity: pressed ? 0.8 : 1 })}
            >
              <Text style={[type.bodyStrong, { color: t.ink }]}>{l.name}</Text>
              <Text style={[type.small, { color: t.sub }]}>{S.lines(l.items.length)}</Text>
            </Pressable>
            <RoundButton icon="arrow-up" label={`${S.moveUp}: ${l.name}`} disabled={i === 0} onPress={() => update((s) => moveList(s, i, i - 1))} />
            <RoundButton icon="arrow-down" label={`${S.moveDown}: ${l.name}`} disabled={i === st.lists.length - 1} onPress={() => update((s) => moveList(s, i, i + 1))} />
          </View>
        ))}
        <Text style={[type.label, { color: t.ink, marginTop: 14, marginBottom: 6 }]}>{S.newList}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <TextBox value={name} onChangeText={setName} onSubmitEditing={make} placeholder={S.newListHint} placeholderTextColor={t.sub} maxLength={MAX_NAME} accessibilityLabel={S.newList}
            style={{ flexGrow: 1, flexBasis: 180, minWidth: 0, minHeight: MIN_TOUCH + 4, borderRadius: radius.field, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, paddingHorizontal: 14, color: t.ink, fontFamily: fonts.body, fontSize: 16 }} />
          <Button title={S.create} icon="add" onPress={make} disabled={!name.trim()} />
        </View>
        {!name.trim() ? <Text style={[type.small, { color: t.sub, marginTop: 6 }]}>{S.needName}</Text> : null}
      </Screen>
    </>
  );
}
