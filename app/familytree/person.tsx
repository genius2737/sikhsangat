import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { MIN_TOUCH, Screen, SectionTitle, radius } from '@/ui';
import { Icon } from '@/art/Icon';
import { dayKey } from '@/simran/logic';
import { Avatar, BigButton, Block, FamilyGate, Field, More, Notice, NotFound, T, TakeBack, useRelationText } from '@/familytree/components';
import { currentTree, offerBack, takeNews, useFamily, useLook, useWords } from '@/familytree/hooks';
import { useUndo } from '@/page/Undo';
import {
  addNote, canAddParent, canAddSpouse, childrenOf, cleanDate, dateText, displayName, indexTree, lifeYears, putBack, relationsFrom, removeNote, relinkParent, relinkSpouse, removePerson, siblingsOf, unlinkParent, unlinkSpouse, type LinkError, type Note, type Tree,
} from '@/familytree/logic';
import { REL_BUTTONS } from '@/familytree/strings';
import { DEBUG } from '@/debug';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';

export default function PersonScreen() {
  return <FamilyGate><Person /></FamilyGate>;
}

function Person() {
  const hideDev = useHideDevNotes();
  const { tree: treeId, id } = useLocalSearchParams<{ tree: string; id: string }>();
  const { state, ready, saveTree } = useFamily();
  const look = useLook();
  const S = useWords();
  const relText = useRelationText();
  const tree = state.trees.find((t) => t.id === treeId);
  const p = tree?.people[id];
  const idx = useMemo(() => (tree ? indexTree(tree) : null), [tree]);
  const rels = useMemo(() => (tree && idx ? relationsFrom(tree, tree.meId, idx) : null), [tree, idx]);
  const [noteDate, setNoteDate] = useState(() => dateText(dayKey()));
  const [noteText, setNoteText] = useState('');
  const [noteErr, setNoteErr] = useState('');
  const [confirm, setConfirm] = useState(false);
  const links = useUndo(S.undo), notes = useUndo(S.undo); // Undo stands under the list it belongs to
  const [msg, setMsg] = useState<{ text: string; bad?: boolean }>({ text: '' });
  useFocusEffect(useCallback(() => { setMsg({ text: takeNews() }); }, [])); // what was said before the page was left is old news
  if (!ready) return <Screen><Stack.Screen options={{ title: '' }} /></Screen>;
  if (!tree || !p || !idx || !rels) return <NotFound />;

  const name = displayName(p) || S.unknownName;
  const nameOf = (x: string) => displayName(tree.people[x]) || S.unknownName;
  const go = (x: string) => router.push({ pathname: '/familytree/person', params: { tree: tree.id, id: x } });
  const meName = nameOf(tree.meId);
  const rel = relText(rels.get(p.id));
  const save = (t: Tree) => saveTree(t);
  // To the tree itself, however many people were opened one after the other on the way here.
  const toTree = () => router.dismissTo({ pathname: '/familytree/tree', params: { id: tree.id } });
  const kids = childrenOf(tree, p.id, idx);
  const sibs = siblingsOf(tree, p.id, idx);

  // Unlink and Delete note happen at one tap, so each can be undone. Undo works on the tree as it is by then; when the
  // link cannot come back (another father was added meanwhile), it says why.
  const undoing = (f: (now: Tree) => Tree, why?: (now: Tree) => LinkError | null) => () => {
    const now = currentTree(tree.id);
    if (!now) return;
    const no = why?.(now);
    if (no) return setMsg({ text: S.linkError[no], bad: true });
    setMsg({ text: '' });
    save(f(now));
  };
  const unlinkFrom = (x: string) => {
    const at = p.parents.indexOf(x);
    save(unlinkParent(tree, p.id, x));
    links.offer(S.unlinked(nameOf(x)), undoing((now) => relinkParent(now, p.id, x, at), (now) => canAddParent(now, p.id, x)));
  };
  const unlinkMarried = (x: string) => {
    const atP = p.spouses.indexOf(x), atX = tree.people[x].spouses.indexOf(p.id);
    save(unlinkSpouse(tree, p.id, x));
    links.offer(S.unlinked(nameOf(x)), undoing((now) => relinkSpouse(now, p.id, x, atP, atX), (now) => canAddSpouse(now, p.id, x)));
  };
  const deleteNote = (n: Note) => {
    save(removeNote(tree, p.id, n.id));
    notes.offer(S.noteDeleted, undoing((now) => addNote(now, p.id, n.date, n.text, n.id)));
  };

  const addNoteNow = () => {
    if (!noteText.trim()) return;
    if (noteDate.trim() && !cleanDate(noteDate)) return setNoteErr(S.badDate);
    save(addNote(tree, p.id, noteDate, noteText));
    setNoteText(''); setNoteErr('');
  };
  const remove = () => {
    const r = removePerson(tree, p.id);
    if (!r.ok) { setConfirm(false); return setMsg({ text: S.linkError[r.error], bad: true }); }
    save(r.tree);
    offerBack({ kind: 'person', name, treeId: tree.id, photos: p.photo ? [p.photo] : [], back: () => { const now = currentTree(tree.id); if (now) save(putBack(now, tree, p.id)); } });
    toTree(); // never only back: on a page opened by its address that is Home, which says nothing of Undo
  };

  // A list of relatives; parents and spouses can be unlinked (both people stay in the tree).
  const People = ({ title, ids, unlink, half }: { title: string; ids: string[]; unlink?: (x: string) => void; half?: Set<string> }) => (
    <View style={{ marginBottom: 10 }}>
      <T bold>{title}</T>
      {ids.length === 0 ? <T muted size={14}>{S.none}</T> : ids.map((x) => {
        const r = relText(rels.get(x));
        return (
          <View key={x} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Pressable onPress={() => go(x)} accessibilityRole="button" style={({ pressed }) => ({ flex: 1, minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 10, opacity: pressed ? 0.8 : 1 })}>
              <Avatar p={tree.people[x]} size={look.fs(36)} />
              <View style={{ flex: 1 }}>
                <T>{nameOf(x)}{half?.has(x) ? ` (${S.half(tree.people[x].gender === 'f')})` : ''}</T>
                <T muted size={13}>{[r.pa, r.roman, r.english, lifeYears(tree.people[x], S)].filter(Boolean).join(' · ')}</T>
              </View>
              <Icon name="chevron-forward" size={18} color={look.sub} />
            </Pressable>
            {unlink ? (
              <Pressable onPress={() => unlink(x)} accessibilityRole="button" accessibilityLabel={`${S.unlink} ${nameOf(x)}`} hitSlop={6}
                style={({ pressed }) => ({ minHeight: MIN_TOUCH, minWidth: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
                <Icon name="unlink" size={20} color={look.sub} />
              </Pressable>
            ) : null}
          </View>
        );
      })}
    </View>
  );

  return (
    <Screen>
      <Stack.Screen options={{ title: name }} />
      <TakeBack treeId={tree.id} />
      <Notice text={msg.text} bad={msg.bad} />
      <View style={{ alignItems: 'center', paddingBottom: 8 }}>
        <Avatar p={p} size={look.fs(96)} />
        <T bold size={22} style={{ marginTop: 8, textAlign: 'center' }}>{name}</T>
        {p.gurmukhi && p.name ? <T size={20} style={{ textAlign: 'center' }}>{p.gurmukhi}</T> : null}
        {p.nickname ? <T muted>{S.nickname}: {p.nickname}</T> : null}
        {lifeYears(p, S) ? <T muted>{lifeYears(p, S)}</T> : null}
        {p.place ? <T muted>{p.place}</T> : null}
        {/* The number can be selected and copied; the app no longer hands it to the phone dialler (owner, 30 Nov 2026:
            nothing opens another app). */}
        {p.phone ? <T size={18} selectable>{p.phone}</T> : null}
        <View style={{ marginTop: 10, alignItems: 'center' }}>
          {p.id === tree.meId ? <T muted size={14}>{S.you}</T> : (
            <>
              <T muted size={13}>{S.relationTo(meName)}</T>
              {rel.pa ? <T bold size={20}>{rel.pa}</T> : null}
              <T>{[rel.roman, rel.english].filter(Boolean).join(' · ') || (rel.pa ? '' : '—')}</T>
            </>
          )}
          {(DEBUG && !hideDev) ? <T muted size={12} style={{ textAlign: 'center', marginTop: 4 }}>{S.reviewNote}</T> : null}
        </View>
      </View>

      <BigButton wide label={S.edit} icon="create-outline" onPress={() => router.push({ pathname: '/familytree/edit', params: { tree: tree.id, id: p.id } })} />

      <SectionTitle title={S.add} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 }}>
        {REL_BUTTONS.map((b) => (
          <BigButton key={b.rel} label={S.relButton[b.rel]} icon={b.icon as never} onPress={() => router.push({ pathname: '/familytree/edit', params: { tree: tree.id, of: p.id, rel: b.rel } })} />
        ))}
      </View>

      <SectionTitle title={S.relatives} />
      <Block>
        <People title={S.parents} ids={p.parents} unlink={unlinkFrom} />
        <People title={S.spouses} ids={p.spouses} unlink={unlinkMarried} />
        {links.bar}
        <People title={S.children} ids={kids} />
        <People title={S.siblings} ids={sibs.map((s) => s.id)} half={new Set(sibs.filter((s) => s.half).map((s) => s.id))} />
      </Block>

      <View style={{ height: 20 }} />
      <More label={p.notes.length ? `${S.notes} · ${p.notes.length}` : S.notes}>
        <T muted size={14} style={{ marginBottom: 10 }}>{S.notesHint}</T>
        <Field label={S.noteDate} value={noteDate} onChange={(v) => { setNoteDate(v); setNoteErr(''); }} hint={S.noteDateHint} keyboard="numbers-and-punctuation" error={noteErr} />
        <Field label={S.noteText} value={noteText} onChange={setNoteText} multiline />
        <BigButton wide label={S.addNote} icon="add" tone="primary" onPress={addNoteNow} disabled={!noteText.trim()} />
        <View style={{ marginTop: 14 }}>
          {notes.bar}
          {p.notes.length === 0 ? <T muted>{S.noNotes}</T> : p.notes.map((n) => (
            <View key={n.id} style={{ flexDirection: 'row', gap: 10, paddingVertical: 8, borderTopWidth: 1, borderTopColor: look.line }}>
              <View style={{ width: 10, alignItems: 'center', paddingTop: 6 }}>
                <View style={{ width: 10, height: 10, borderRadius: radius.round, backgroundColor: look.t.accent }} />
              </View>
              <View style={{ flex: 1 }}>
                <T bold size={14}>{n.date ? dateText(n.date) : S.undated}</T>
                <T>{n.text}</T>
              </View>
              <Pressable onPress={() => deleteNote(n)} accessibilityRole="button" accessibilityLabel={`${S.deleteNote}: ${n.text}`} hitSlop={6}
                style={({ pressed }) => ({ minHeight: MIN_TOUCH, minWidth: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
                <Icon name="trash-outline" size={20} color={look.sub} />
              </Pressable>
            </View>
          ))}
        </View>
      </More>
      <More label={S.more}>
        <View style={{ gap: 10 }}>
          <BigButton wide label={S.startHere} icon="git-network-outline" onPress={() => { save({ ...tree, rootId: p.id, collapsed: [] }); toTree(); }} />
          <BigButton wide label={S.seeFromHere} icon="eye-outline" disabled={tree.meId === p.id} onPress={() => save({ ...tree, meId: p.id })} />
        </View>
      </More>
      <View style={{ marginTop: 16 }}>
        {confirm ? (
          <Block>
            <T>{S.removeAsk(name)}</T>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
              <BigButton label={S.yesRemove} icon="trash" tone="danger" onPress={remove} />
              <BigButton label={S.cancel} onPress={() => setConfirm(false)} />
            </View>
          </Block>
        ) : <BigButton wide label={S.remove} icon="trash-outline" tone="danger" onPress={() => setConfirm(true)} />}
      </View>
    </Screen>
  );
}
