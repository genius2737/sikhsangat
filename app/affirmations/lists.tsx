// My lists: the person's own lists of affirmations, kept on this phone. Make, reorder and open them here.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { router, Stack } from 'expo-router';
import { Button, MIN_TOUCH, P, Screen, fonts, type, typo, useTheme, radius } from '@/ui';
import { useContent } from '@/content';
import { LANGS, MAX_NAME, createList, moveList, newId, setListLang, type ListLang } from '@/affirmations/logic';
import { EDIT } from '@/affirmations/editText';
import { t3 } from '@/affirmations/everywhereText';
import { useOnboarding } from '@/onboarding/store';
import { update, useAffirmations } from '@/affirmations/storage';
import { AffOff, Choice, RoundButton } from '@/affirmations/components';
import { S as EN } from '@/affirmations/strings';
import { useAffText } from '@/affirmations/useText';
import { useHeaderTitle } from '@/chrome/useChrome';

export default function MyLists() {
  const t = useTheme();
  const { S } = useAffText();
  const tr = useHeaderTitle();
  const { on } = useContent();
  const st = useAffirmations();
  const [name, setName] = useState('');
  const [picked, setNewLang] = useState<ListLang | null>(null);
  const edit = on('affirm_edit');
  const lang = useOnboarding().saved.lang;
  const newLang = picked ?? lang; // a new list starts in the app language
  const mine = st.lists.filter((l) => !l.base); // a changed ready list belongs to its ready list, not here
  if (!on('affirmations')) return <AffOff />;
  const make = () => {
    const n = name.trim();
    if (!n) return;
    update((s) => {
      const id = newId('l', s, Date.now());
      const made = createList(s, n, id);
      return made && edit ? setListLang(made, id, newLang) ?? made : made;
    });
    setName('');
  };
  return (
    <>
      <Stack.Screen options={{ title: tr(EN.myLists) }} />
      <Screen>
        <P muted style={{ marginBottom: 16 }}>{S.myListsDetail}{S.myListsDetail === EN.myListsDetail ? '.' : '।'}</P>
        {mine.map((l, i) => (
          <View key={l.id} style={{ flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: t.line }}>
            <Pressable
              onPress={() => router.push({ pathname: '/affirmations/list', params: { id: l.id } })}
              accessibilityRole="button"
              accessibilityLabel={`${l.name}, ${S.lines(l.items.length)}`}
              style={({ pressed }) => ({ flex: 1, minHeight: 64, paddingVertical: 14, paddingRight: 8, opacity: pressed ? 0.8 : 1 })}
            >
              <Text style={[typo('bodyStrong', l.name), { color: t.ink }]}>{l.name}</Text>
              <Text style={[typo('small', S.lines(l.items.length)), { color: t.sub }]}>{S.lines(l.items.length)}</Text>
            </Pressable>
            <RoundButton icon="arrow-up" label={`${S.moveUp}: ${l.name}`} disabled={i === 0} onPress={() => update((s) => moveList(s, s.lists.findIndex((x) => x.id === l.id), s.lists.findIndex((x) => x.id === mine[i - 1].id)))} />
            <RoundButton icon="arrow-down" label={`${S.moveDown}: ${l.name}`} disabled={i === mine.length - 1} onPress={() => update((s) => moveList(s, s.lists.findIndex((x) => x.id === l.id), s.lists.findIndex((x) => x.id === mine[i + 1].id)))} />
          </View>
        ))}
        <Text style={[typo('label', S.newList), { color: t.ink, marginTop: 14, marginBottom: 6 }]}>{S.newList}</Text>
        {edit ? <Choice label={t3(EDIT.language, lang)} value={newLang} options={LANGS.map((g) => [g, t3(EDIT.langs[g], lang)] as [ListLang, string])} onChange={setNewLang} /> : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginTop: edit ? 10 : 0 }}>
          <TextBox value={name} onChangeText={setName} onSubmitEditing={make} placeholder={S.newListHint} placeholderTextColor={t.sub} maxLength={MAX_NAME} accessibilityLabel={S.newList}
            style={{ flexGrow: 1, flexBasis: 180, minWidth: 0, minHeight: MIN_TOUCH + 4, borderRadius: radius.field, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, paddingHorizontal: 14, color: t.ink, fontFamily: fonts.body, fontSize: 16 }} />
          <Button title={S.create} icon="add" onPress={make} disabled={!name.trim()} />
        </View>
        {!name.trim() ? <Text style={[typo('small', S.needName), { color: t.sub, marginTop: 6 }]}>{S.needName}</Text> : null}
      </Screen>
    </>
  );
}
