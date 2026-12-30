import React, { useState } from 'react';
import { View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Card, Screen, SectionTitle } from '@/ui';
import { Icon } from '@/art/Icon';
import { OnboardSangat } from '@/art';
import { StateNote } from '@/page/parts';
import { BigButton, Block, Choice, DisplayPrefs, FamilyGate, Field, More, Notice, T, TakeBack } from '@/familytree/components';
import { offerBack, useFamily, useLook, useSavedCopies, useWords } from '@/familytree/hooks';
import { KeptCopies, SavedTrouble } from '@/familytree/SavedCopies';
import { createTree, displayName, freeName, Gender, nameMissing, Tree } from '@/familytree/logic';
import { openBackup } from '@/familytree/files';

export default function FamilyTrees() {
  return <FamilyGate><Trees /></FamilyGate>;
}

function Trees() {
  const { state, ready, addTree, deleteTree, restoreTree, saveTree } = useFamily();
  const { trouble } = useSavedCopies();
  const look = useLook();
  const S = useWords();
  const [creating, setCreating] = useState(false);
  const [msg, setMsg] = useState<{ text: string; bad?: boolean }>({ text: '' });
  if (!ready) return <Screen><Stack.Screen options={{ title: S.title }} /></Screen>;

  const doImport = async () => {
    setMsg({ text: '' });
    try {
      const r = await openBackup(S);
      if (!r) return;
      if (!r.ok) return setMsg({ text: S.importError[r.error], bad: true });
      const name = freeName(r.tree.name, state.trees);
      addTree({ ...r.tree, name });
      const n = Object.keys(r.tree.people).length;
      setMsg({ text: S.imported(name, n) + (r.dropped ? ' ' + S.importRepaired(r.dropped) : '') });
    } catch (e) {
      setMsg({ text: (e as Error).message || S.fileError, bad: true });
    }
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: S.title }} />
      <TakeBack />
      <Notice text={msg.text} bad={msg.bad} />
      <SavedTrouble />

      {state.trees.length ? <SectionTitle title={S.myTrees} /> : null}
      {state.trees.length === 0 && !creating && !trouble ? <StateNote art={OnboardSangat} body={S.noTrees} /> : null}
      {state.trees.map((t, i) => <TreeRow key={t.id} tree={t} onDelete={() => { deleteTree(t.id); offerBack({ kind: 'tree', name: t.name, treeId: t.id, photos: Object.values(t.people).map((p) => p.photo).filter(Boolean), back: () => restoreTree(t, i) }); }} onRename={(name) => saveTree({ ...t, name, updated: Date.now() })} />)}

      {creating ? (
        <NewTree onCancel={() => setCreating(false)} onCreate={(t) => { addTree(t); setCreating(false); router.push({ pathname: '/familytree/tree', params: { id: t.id } }); }} />
      ) : (
        <BigButton wide label={S.newTree} icon="add-circle" tone={state.trees.length ? 'card' : 'primary'} onPress={() => setCreating(true)} />
      )}

      <Card tone="mint" style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
        <Icon name="lock-closed" size={22} color={look.t.icon} />
        <View style={{ flex: 1 }}>
          <T bold size={17}>{S.privacyTitle}</T>
          <T>{S.privacy}</T>
          <T muted size={14} style={{ marginTop: 6 }}>{S.privacyBackup}</T>
        </View>
      </Card>
      {/* A damaged tree's note sends the person to a saved copy, so the way to open one then stands open. */}
      <More key={trouble ? 'open' : 'shut'} label={S.more} startOpen={!!trouble}>
        <BigButton wide label={S.importFile} icon="folder-open" onPress={doImport} />
        <View style={{ height: 16 * look.scale }} />
        <DisplayPrefs />
      </More>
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
      <BigButton wide tone="primary" label={`${tree.name} · ${S.people(n)}`} icon="git-network" onPress={() => router.push({ pathname: '/familytree/tree', params: { id: tree.id } })} />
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
        <More label={S.renameOrDelete}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <BigButton label={S.renameTree} icon="create-outline" onPress={() => setMode('rename')} />
            <BigButton label={S.deleteTree} icon="trash-outline" onPress={() => setMode('delete')} />
          </View>
        </More>
      )}
    </Block>
  );
}

function NewTree({ onCreate, onCancel }: { onCreate: (t: Tree) => void; onCancel: () => void }) {
  const S = useWords();
  const [treeName, setTreeName] = useState('');
  const [name, setName] = useState('');
  const [gender, setGender] = useState<Gender>('');
  const [err, setErr] = useState('');
  const submit = () => {
    if (nameMissing({ name })) return setErr(S.needName);
    onCreate(createTree(treeName, { name, gender }));
  };
  return (
    <Block>
      <T bold size={18}>{S.newTree}</T>
      <View style={{ height: 10 }} />
      <T muted size={14} style={{ marginBottom: 10 }}>{S.firstPersonHint}</T>
      <Field label={S.nameEnglish} value={name} onChange={(v) => { setName(v); setErr(''); }} error={err} autoFocus />
      <Choice label={S.gender} value={gender} onChange={setGender} options={[{ value: 'm', label: S.man }, { value: 'f', label: S.woman }, { value: '', label: S.notSet }]} />
      <Field label={S.treeName} value={treeName} onChange={setTreeName} placeholder={S.treeNameHint} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <BigButton label={S.create} icon="checkmark" tone="primary" onPress={submit} />
        <BigButton label={S.cancel} onPress={onCancel} />
      </View>
    </Block>
  );
}
