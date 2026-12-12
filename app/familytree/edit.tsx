import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useContent } from '@/content';
import { searchAny } from '@/keyboard/logic';
import { Screen, SectionTitle } from '@/ui';
import { Avatar, BigButton, Block, Choice, FamilyGate, Field, GurmukhiName, Notice, NotFound, T } from '@/familytree/components';
import { useFamily, useLook } from '@/familytree/hooks';
import {
  addRelative, cleanDate, dateProblem, displayName, Gender, lifeYears, link, linkCandidates, nameMissing, newId, REL_GENDER, searchPeople, updatePerson, type Person, type Rel,
} from '@/familytree/logic';
import { deletePhoto, pickPhoto } from '@/familytree/files';
import { LINK_ERROR, REL_WORD, S } from '@/familytree/strings';

const RELS: Rel[] = ['son', 'daughter', 'child', 'father', 'mother', 'parent', 'spouse', 'brother', 'sister', 'sibling'];

export default function EditScreen() {
  return <FamilyGate><Edit /></FamilyGate>;
}

// Edit someone (?tree=&id=) or add a relative of someone (?tree=&of=&rel=son).
function Edit() {
  const params = useLocalSearchParams<{ tree: string; id?: string; of?: string; rel?: string }>();
  const { state, ready, saveTree } = useFamily();
  const look = useLook();
  const tree = state.trees.find((t) => t.id === params.tree);
  const rel = RELS.includes(params.rel as Rel) ? (params.rel as Rel) : null;
  const editing = params.id ? tree?.people[params.id] : undefined;
  const of = params.of ? tree?.people[params.of] : undefined;
  const [newPersonId] = useState(() => newId());
  const start: Partial<Person> = editing ?? { gender: rel ? REL_GENDER[rel] : '' };
  const [f, setF] = useState({
    name: start.name ?? '', gurmukhi: start.gurmukhi ?? '', nickname: start.nickname ?? '', gender: (start.gender ?? '') as Gender,
    born: start.born ?? '', died: start.died ?? '', place: start.place ?? '', phone: start.phone ?? '', photo: start.photo ?? '',
  });
  // A new child's other parent: the only husband or wife by default.
  const [other, setOther] = useState<string>(() => (of && (rel === 'son' || rel === 'daughter' || rel === 'child') && of.spouses.length === 1 ? of.spouses[0] : ''));
  const [err, setErr] = useState<{ name?: string; born?: string; died?: string; top?: string }>({});
  const [picking, setPicking] = useState(false);
  const [q, setQ] = useState('');
  const three = useContent().on('keypads');
  const candidates = useMemo(() => (tree && of && rel && picking ? linkCandidates(tree, of.id, rel) : []), [tree, of, rel, picking]);
  if (!ready) return <Screen wide><Stack.Screen options={{ title: '' }} /></Screen>;
  if (!tree || (!editing && !(of && rel))) return <NotFound />;

  const set = (k: keyof typeof f) => (v: string) => { setF((x) => ({ ...x, [k]: v })); setErr({}); };
  const title = editing ? S.editTitle : S.addTitle(REL_WORD[rel as Rel], displayName(of) || S.unknownName);
  const isChild = rel === 'son' || rel === 'daughter' || rel === 'child';
  const personId = editing?.id ?? newPersonId;

  const submit = () => {
    const e: typeof err = {};
    if (nameMissing(f)) e.name = S.needName;
    if (f.born.trim() && !cleanDate(f.born)) e.born = S.badDate;
    if (f.died.trim() && !cleanDate(f.died)) e.died = S.badDate;
    if (!e.born && dateProblem(f.born, '') === 'future') e.born = S.futureDate;
    if (!e.died && dateProblem('', f.died) === 'future') e.died = S.futureDate;
    if (!e.born && !e.died && dateProblem(f.born, f.died) === 'order') e.died = S.diedBeforeBorn;
    if (Object.keys(e).length) return setErr(e);
    if (editing) {
      if (editing.photo && editing.photo !== f.photo) deletePhoto(editing.photo);
      saveTree(updatePerson(tree, editing.id, f));
      return router.back();
    }
    const r = addRelative(tree, (of as Person).id, rel as Rel, f, isChild ? other || null : null, personId);
    if (!r.ok) return setErr({ top: LINK_ERROR[r.error] });
    saveTree(r.tree);
    router.back();
  };
  const choose = (target: string) => {
    const r = link(tree, (of as Person).id, rel as Rel, target, isChild ? other || null : null);
    if (!r.ok) return setErr({ top: LINK_ERROR[r.error] });
    if (f.photo && f.photo !== editing?.photo) deletePhoto(f.photo);
    saveTree(r.tree);
    router.back();
  };
  const photo = async () => {
    try {
      const uri = await pickPhoto(personId);
      if (uri) { if (f.photo && f.photo !== editing?.photo) deletePhoto(f.photo); set('photo')(uri); }
    } catch (e) {
      setErr({ top: (e as Error).message || S.fileError });
    }
  };
  const cancel = () => { if (f.photo && f.photo !== editing?.photo) deletePhoto(f.photo); router.back(); };
  const shown = q.trim() ? searchAny(three, q, (s) => searchPeople(tree, s, 200)).filter((x) => candidates.includes(x)) : candidates.slice(0, 60);

  return (
    <Screen wide>
      <Stack.Screen options={{ title }} />
      <T bold size={20} style={{ marginBottom: 12 }}>{title}</T>
      <Notice text={err.top ?? ''} bad />

      <Field label={S.nameEnglish} value={f.name} onChange={set('name')} error={err.name} autoFocus={!editing} maxLength={80} />
      <GurmukhiName value={f.gurmukhi} onChange={set('gurmukhi')} />
      <Field label={S.nickname} value={f.nickname} onChange={set('nickname')} maxLength={60} />
      <Choice label={S.gender} value={f.gender} onChange={set('gender') as (v: Gender) => void}
        options={[{ value: 'm', label: S.man }, { value: 'f', label: S.woman }, { value: '', label: S.notSet }]} />
      {isChild && of && of.spouses.length ? (
        <Choice label={S.otherParent} value={other} onChange={setOther}
          options={[...of.spouses.map((s) => ({ value: s, label: displayName(tree.people[s]) || S.unknownName })), { value: '', label: S.otherParentNone }]} />
      ) : null}
      <Field label={S.born} value={f.born} onChange={set('born')} hint={S.dateHint} keyboard="numbers-and-punctuation" error={err.born} maxLength={10} />
      <Field label={S.died} value={f.died} onChange={set('died')} hint={S.dateHint} keyboard="numbers-and-punctuation" error={err.died} maxLength={10} />
      <Field label={S.place} value={f.place} onChange={set('place')} maxLength={80} />
      <Field label={S.phone} value={f.phone} onChange={set('phone')} keyboard="phone-pad" maxLength={30} />

      <T bold style={{ marginBottom: 6 }}>{S.photo}</T>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 }}>
        <Avatar p={{ ...(editing ?? ({} as Person)), ...f, id: personId } as Person} size={look.fs(64)} />
        <View style={{ flex: 1, gap: 8 }}>
          <BigButton wide label={S.addPhoto} icon="image-outline" onPress={photo} />
          {f.photo ? <BigButton wide label={S.removePhoto} icon="close-circle-outline" onPress={() => { if (f.photo !== editing?.photo) deletePhoto(f.photo); set('photo')(''); }} /> : null}
        </View>
      </View>
      <T muted size={13} style={{ marginBottom: 16 }}>{S.photoNote}</T>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <BigButton label={S.save} icon="checkmark" tone="primary" onPress={submit} />
        <BigButton label={S.cancel} onPress={cancel} />
      </View>

      {!editing ? (
        <>
          <SectionTitle title={S.orExisting} />
          {!picking ? <BigButton wide label={S.chooseExisting} icon="people-outline" onPress={() => setPicking(true)} /> : (
            <Block>
              <Field label={S.search} value={q} onChange={setQ} placeholder={S.searchHint} />
              {shown.length === 0 ? <T muted>{S.noCandidates}</T> : shown.map((x) => {
                const p = tree.people[x];
                return (
                  <Pressable key={x} onPress={() => choose(x)} accessibilityRole="button"
                    style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6, opacity: pressed ? 0.8 : 1 })}>
                    <Avatar p={p} size={look.fs(36)} />
                    <View style={{ flex: 1 }}>
                      <T>{displayName(p) || S.unknownName}</T>
                      {lifeYears(p) || p.place ? <T muted size={13}>{[lifeYears(p), p.place].filter(Boolean).join(' · ')}</T> : null}
                    </View>
                  </Pressable>
                );
              })}
            </Block>
          )}
        </>
      ) : null}
    </Screen>
  );
}
