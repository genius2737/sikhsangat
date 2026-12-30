import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useContent } from '@/content';
import { searchAny } from '@/keyboard/logic';
import { Screen, SectionTitle } from '@/ui';
import { Avatar, BigButton, Block, Choice, FamilyGate, Field, GurmukhiName, More, Notice, NotFound, T } from '@/familytree/components';
import { tellNext, useFamily, useLook, useWords } from '@/familytree/hooks';
import {
  addRelative, changedFields, cleanDate, dateProblem, displayName, formOf, Gender, lifeYears, link, linkCandidates, nameMissing, newId, REL_GENDER, searchPeople, updatePerson, type Person, type Rel, type Tree,
} from '@/familytree/logic';
import { deletePhoto, pickPhoto } from '@/familytree/files';

const RELS: Rel[] = ['son', 'daughter', 'child', 'father', 'mother', 'parent', 'spouse', 'brother', 'sister', 'sibling'];

export default function EditScreen() {
  return <FamilyGate><Edit /></FamilyGate>;
}

// Edit someone (?tree=&id=) or add a relative of someone (?tree=&of=&rel=son). The form is only made once the saved
// trees have been read, because its boxes are filled in once, when it is made: on a reload of the web page they were
// filled in before the person was there, so they stood empty (H19).
function Edit() {
  const params = useLocalSearchParams<{ tree: string; id?: string; of?: string; rel?: string }>();
  const { state, ready } = useFamily();
  const tree = state.trees.find((t) => t.id === params.tree);
  const rel = RELS.includes(params.rel as Rel) ? (params.rel as Rel) : null;
  const editing = params.id ? tree?.people[params.id] : undefined;
  const of = params.of ? tree?.people[params.of] : undefined;
  if (!ready) return <Screen><Stack.Screen options={{ title: '' }} /></Screen>;
  if (!tree || (!editing && !(of && rel))) return <NotFound />;
  return <EditForm key={[tree.id, editing?.id, of?.id, rel].join('|')} tree={tree} editing={editing} of={of} rel={rel} />;
}

function EditForm({ tree, editing, of, rel }: { tree: Tree; editing?: Person; of?: Person; rel: Rel | null }) {
  const { saveTree } = useFamily();
  const look = useLook();
  const S = useWords();
  const [newPersonId] = useState(() => newId());
  const [filled] = useState(() => formOf(editing ?? { gender: rel ? REL_GENDER[rel] : '' }));
  const [f, setF] = useState(filled);
  // A new child's other parent: the only husband or wife by default.
  const [other, setOther] = useState<string>(() => (of && (rel === 'son' || rel === 'daughter' || rel === 'child') && of.spouses.length === 1 ? of.spouses[0] : ''));
  const [err, setErr] = useState<{ name?: string; born?: string; died?: string; top?: string }>({});
  const [picking, setPicking] = useState(false);
  const [q, setQ] = useState('');
  const three = useContent().on('keypads');
  const candidates = useMemo(() => (of && rel && picking ? linkCandidates(tree, of.id, rel) : []), [tree, of, rel, picking]);

  // Offered only when there is someone to choose. A large tree is not gone through before it is asked for.
  const anyone = useMemo(() => !!of && !!rel && (Object.keys(tree.people).length > 200 || linkCandidates(tree, of.id, rel).length > 0), [tree, of, rel]);
  const told = !!rel && !!REL_GENDER[rel]; // "Add father" already says a man
  const [detailed] = useState(() => [filled.nickname, filled.born, filled.died, filled.place, filled.phone, filled.photo, filled.gurmukhi].some(Boolean));

  const set = (k: keyof typeof f) => (v: string) => { setF((x) => ({ ...x, [k]: v })); setErr({}); };
  const title = editing ? S.editTitle : S.addTitle(S.relWord[rel as Rel], displayName(of) || S.unknownName);
  const isChild = rel === 'son' || rel === 'daughter' || rel === 'child';
  const personId = editing?.id ?? newPersonId;

  // To the person's page under this one, or in its place when this page was opened by its address (back would be Home then).
  const done = (id: string) => router.dismissTo({ pathname: '/familytree/person', params: { tree: tree.id, id } });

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
      saveTree(updatePerson(tree, editing.id, changedFields(filled, f)));
      tellNext(S.saved);
      return done(editing.id);
    }
    const r = addRelative(tree, (of as Person).id, rel as Rel, f, isChild ? other || null : null, personId);
    if (!r.ok) return setErr({ top: S.linkError[r.error] });
    saveTree(r.tree);
    tellNext(S.added(displayName(r.tree.people[personId]) || S.unknownName));
    done((of as Person).id);
  };
  const choose = (target: string) => {
    const r = link(tree, (of as Person).id, rel as Rel, target, isChild ? other || null : null);
    if (!r.ok) return setErr({ top: S.linkError[r.error] });
    if (f.photo && f.photo !== editing?.photo) deletePhoto(f.photo);
    saveTree(r.tree);
    tellNext(S.added(displayName(tree.people[target]) || S.unknownName));
    done((of as Person).id);
  };
  const photo = async () => {
    try {
      const uri = await pickPhoto(personId, S);
      if (uri) { if (f.photo && f.photo !== editing?.photo) deletePhoto(f.photo); set('photo')(uri); }
    } catch (e) {
      setErr({ top: (e as Error).message || S.fileError });
    }
  };
  const cancel = () => { if (f.photo && f.photo !== editing?.photo) deletePhoto(f.photo); done((editing ?? (of as Person)).id); };
  const shown = q.trim() ? searchAny(three, q, (s) => searchPeople(tree, s, 200)).filter((x) => candidates.includes(x)) : candidates.slice(0, 60);

  return (
    <Screen>
      <Stack.Screen options={{ title }} />
      <Notice text={err.top ?? ''} bad />

      <Field label={S.nameEnglish} value={f.name} onChange={set('name')} error={err.name} autoFocus={!editing} maxLength={80} />
      {told ? null : <Choice label={S.gender} value={f.gender} onChange={set('gender') as (v: Gender) => void}
        options={[{ value: 'm', label: S.man }, { value: 'f', label: S.woman }, { value: '', label: S.notSet }]} />}
      {isChild && of && of.spouses.length ? (
        <Choice label={S.otherParent} value={other} onChange={setOther}
          options={[...of.spouses.map((s) => ({ value: s, label: displayName(tree.people[s]) || S.unknownName })), { value: '', label: S.otherParentNone }]} />
      ) : null}
      <More label={S.moreDetails} startOpen={detailed} wrong={err.born || err.died ? err : undefined}>
      <GurmukhiName value={f.gurmukhi} onChange={set('gurmukhi')} />
      <Field label={S.nickname} value={f.nickname} onChange={set('nickname')} maxLength={60} />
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
      <T muted size={13}>{S.photoNote}</T>
      </More>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <BigButton label={S.save} icon="checkmark" tone="primary" onPress={submit} />
        <BigButton label={S.cancel} onPress={cancel} />
      </View>

      {!editing && anyone ? (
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
                      {lifeYears(p, S) || p.place ? <T muted size={13}>{[lifeYears(p, S), p.place].filter(Boolean).join(' · ')}</T> : null}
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
