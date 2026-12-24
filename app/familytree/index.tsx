import React, { useState } from 'react';
import { View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Card, Screen, SectionTitle } from '@/ui';
import { Icon } from '@/art/Icon';
import { OnboardSangat } from '@/art';
import { StateNote } from '@/page/parts';
import { BigButton, Block, Choice, DisplayPrefs, FamilyGate, Field, GurmukhiName, Notice, T } from '@/familytree/components';
import { useFamily, useLook, useSavedCopies, useWords } from '@/familytree/hooks';
import { KeptCopies, SavedTrouble } from '@/familytree/SavedCopies';
import { createTree, displayName, Gender, nameMissing, Tree } from '@/familytree/logic';
import { deletePhoto, openBackup } from '@/familytree/files';

export default function FamilyTrees() {
  return <FamilyGate><Trees /></FamilyGate>;
}

function Trees() {
  const { state, ready, addTree, deleteTree, saveTree } = useFamily();
  const { trouble } = useSavedCopies();
  const look = useLook();
  const S = useWords();
  const [creating, setCreating] = useState(false);
  const [msg, setMsg] = useState<{ text: string; bad?: boolean }>({ text: '' });
  if (!ready) return <Screen wide><Stack.Screen options={{ title: S.title }} /></Screen>;

  const doImport = async () => {
    setMsg({ text: '' });
    try {
      const r = await openBackup(S);
      if (!r) return;
      if (!r.ok) return setMsg({ text: S.importError[r.error], bad: true });
      addTree(r.tree);
      const n = Object.keys(r.tree.people).length;
      setMsg({ text: S.imported(r.tree.name, n) + (r.dropped ? ' ' + S.importRepaired(r.dropped) : '') });
    } catch (e) {
      setMsg({ text: (e as Error).message || S.fileError, bad: true });
    }
  };

  return (
    <Screen wide>
      <Stack.Screen options={{ title: S.title }} />
      <Card tone="mint" style={{ flexDirection: 'row', gap: 12 }}>
        <Icon name="lock-closed" size={22} color={look.t.icon} />
        <View style={{ flex: 1 }}>
          <T bold size={17}>{S.privacyTitle}</T>
          <T>{S.privacy}</T>
          <T muted size={14} style={{ marginTop: 6 }}>{S.privacyBackup}</T>
        </View>
      </Card>
      <Notice text={msg.text} bad={msg.bad} />
      <SavedTrouble />

      <SectionTitle title={S.myTrees} />
      {state.trees.length === 0 && !creating && !trouble ? <StateNote art={OnboardSangat} body={S.noTrees} /> : null}
      {state.trees.map((t) => <TreeRow key={t.id} tree={t} onDelete={() => { Object.values(t.people).forEach((p) => p.photo && deletePhoto(p.photo)); deleteTree(t.id); }} onRename={(name) => saveTree({ ...t, name, updated: Date.now() })} />)}

      {creating ? (
        <NewTree onCancel={() => setCreating(false)} onCreate={(t) => { addTree(t); setCreating(false); router.push({ pathname: '/familytree/tree', params: { id: t.id } }); }} />
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10, marginTop: 4 }}>
          <BigButton label={S.newTree} icon="add-circle" tone="primary" onPress={() => setCreating(true)} />
          <BigButton label={S.importFile} icon="folder-open" onPress={doImport} />
        </View>
      )}

      <View style={{ height: 16 * look.scale }} />
      <DisplayPrefs />
      <KeptCopies />
    </Screen>
  );
}

function TreeRow({ tree, onDelete, onRename }: { tree: Tree; onDelete: () => void; onRename: (name: string) => void }) {
  const S = useWords();
  const [mode, setMode] = useState<'' | 'delete' | 'rename'>('');
  const [name, setName] = useState(tree.name);
  const n = Object.keys(tree.people).length;
  const root = displayName(tree.people[tree.rootId]);
  return (
    <Block>
      <BigButton wide label={`${tree.name} · ${S.people(n)}`} icon="git-network" onPress={() => router.push({ pathname: '/familytree/tree', params: { id: tree.id } })} />
      {root ? <T muted size={13} style={{ marginTop: 6 }}>{root}</T> : null}
      {mode === 'delete' ? (
        <View style={{ marginTop: 10 }}>
          <T>{S.deleteTreeAsk(tree.name)}</T>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
            <BigButton label={S.yesDelete} icon="trash" tone="danger" onPress={onDelete} />
            <BigButton label={S.cancel} onPress={() => setMode('')} />
          </View>
        </View>
      ) : mode === 'rename' ? (
        <View style={{ marginTop: 10 }}>
          <Field label={S.treeName} value={name} onChange={setName} autoFocus />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <BigButton label={S.save} tone="primary" onPress={() => { if (name.trim()) onRename(name.trim().slice(0, 60)); setMode(''); }} />
            <BigButton label={S.cancel} onPress={() => { setName(tree.name); setMode(''); }} />
          </View>
        </View>
      ) : (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
          <BigButton label={S.renameTree} icon="create-outline" onPress={() => setMode('rename')} />
          <BigButton label={S.deleteTree} icon="trash-outline" onPress={() => setMode('delete')} />
        </View>
      )}
    </Block>
  );
}

function NewTree({ onCreate, onCancel }: { onCreate: (t: Tree) => void; onCancel: () => void }) {
  const S = useWords();
  const [treeName, setTreeName] = useState('');
  const [name, setName] = useState('');
  const [gurmukhi, setGurmukhi] = useState('');
  const [gender, setGender] = useState<Gender>('');
  const [err, setErr] = useState('');
  const submit = () => {
    if (nameMissing({ name, gurmukhi })) return setErr(S.needName);
    onCreate(createTree(treeName, { name, gurmukhi, gender }));
  };
  return (
    <Block>
      <T bold size={18}>{S.newTree}</T>
      <View style={{ height: 10 }} />
      <Field label={S.treeName} value={treeName} onChange={setTreeName} placeholder={S.treeNameHint} />
      <T bold>{S.firstPerson}</T>
      <T muted size={14} style={{ marginBottom: 10 }}>{S.firstPersonHint}</T>
      <Field label={S.nameEnglish} value={name} onChange={(v) => { setName(v); setErr(''); }} error={err} />
      <GurmukhiName value={gurmukhi} onChange={(v) => { setGurmukhi(v); setErr(''); }} />
      <Choice label={S.gender} value={gender} onChange={setGender} options={[{ value: 'm', label: S.man }, { value: 'f', label: S.woman }, { value: '', label: S.notSet }]} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <BigButton label={S.create} icon="checkmark" tone="primary" onPress={submit} />
        <BigButton label={S.cancel} onPress={onCancel} />
      </View>
    </Block>
  );
}
