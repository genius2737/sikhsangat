import React, { useEffect, useMemo, useRef, useState } from 'react';
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Modal } from '@/page/Modal';
import { useSheet } from '@/page/sheet';
import { ScrollRow } from '@/ScrollRow';
import { Cols, Button, SectionTitle, GURMUKHI_LINE, MIN_TOUCH, Pill, fonts, radius, space, typo, useTheme, type IconName } from '@/ui';
import { useLines } from '@/display/lines';
import { Icon } from '@/art/Icon';
import { EmptySaved, EmptySearch } from '@/art';
import { StateNote } from '@/page/parts';
import { KeyboardArea, TextBox } from '@/keyboard/Keyboard';
import { shareWords } from '@/share';
import { useApp } from '@/store';
import { useContent } from '@/content';
import {
  SEED_FOLDERS, createFolder, deleteFolder, exportFavourites, folderName, foldersOf, foldersShown, importFavourites, itemsIn, moveItem, removeFromFavourites,
  renameFolder, restoreFolder, restoreItem, searchItems, sortItems, SORTS, type FavItem, type FavSlice, type Folder, type Sort,
} from './logic';
import { useFavWords, useNitnemWords, type FavWords } from './useFavWords';
import { NitnemPlayAll, useNitnemOn } from './NitnemFolder';
import { Dropdown } from '@/dropdown/Dropdown';
import { needsDropdown } from '@/dropdown/logic';
import { usePlaySaved } from './usePlaySaved';
import { partsOf, type Part } from './recordings';
import { SECTION_ICON } from './savedLayout';
import { moveInNitnem, nitnemFolderId } from './nitnem';
import { useChrome } from '@/chrome/useChrome';

export type Shown = FavItem & { icon: IconName; note?: string; line?: string; gone?: boolean; open?: () => void };
const nameError = (S: FavWords, e: string) => (e === 'empty' ? S.nameEmpty : e === 'long' ? S.nameLong : e === 'same' ? S.nameSame : e === 'full' ? S.nameFull : '');
const FEW = 5; // a list this short is seen whole: no search and no order to choose
type Undo = { text: string; run: () => void };
type Ask = { title: string; help?: string; value: string; multiline?: boolean; action: string; submit: (v: string) => string } | null;

// Favourites with folders (feat_fav_folders): folders, search, sort, move, rename, delete and remove with Undo, export and import.
// more: the Pangtis of the day are saved too, so it is not "nothing saved". They are counted in All (moreCount) and shown right under the
// list (children), above the copies: nothing saved stands below the last buttons, where it would be missed.
export default function FavFolders({ items, more, moreCount = 0, children }: { items: Shown[]; more?: boolean; moreCount?: number; children?: React.ReactNode }) {
  const t = useTheme();
  const S = useFavWords();
  const ct = useChrome();
  const N = useNitnemWords();
  const lines = useLines();
  const { state, updateFav } = useApp();
  const { on, online } = useContent();
  const slice: FavSlice = state;
  const [folder, setFolder] = useState<string | 'all' | 'none'>('all');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<Sort>('recent');
  const [undo, setUndo] = useState<Undo | null>(null);
  const [ask, setAsk] = useState<Ask>(null);
  const [moving, setMoving] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  // A folder that no longer exists (deleted, then the list refreshed) falls back to All.
  const current = folder !== 'all' && folder !== 'none' && !state.favFolders.some((f) => f.id === folder) ? 'all' : folder;
  const say = (text: string, run?: () => void) => {
    if (timer.current) clearTimeout(timer.current);
    setUndo(run ? { text, run } : null); setNote(run ? '' : text);
    timer.current = setTimeout(() => { setUndo(null); setNote(''); }, 8000);
  };

  // Nothing saved, and only the folders the app itself made.
  const bare = !items.length && state.favFolders.every((f) => SEED_FOLDERS.some((x) => x.id === f.id && x.name === f.name));
  const shownFolders = foldersShown(slice, current);
  // With nothing in any folder, "Not in a folder" would only say the number of All once more.
  const loose = current === 'none' || shownFolders.some((f) => f.keys.length > 0);
  const byKey = useMemo(() => new Map(items.map((i) => [i.key, i])), [items]);
  const base: FavItem[] = items;
  const inFolder = current === 'all' ? base : itemsIn(slice, base, current === 'none' ? null : current);
  // The Nitnem folder (feat_nitnem_folder) plays in its own order, so it is shown in that order, with Move up / Move down.
  const nitnemOn = useNitnemOn();
  const isNitnem = nitnemOn && current !== 'all' && current !== 'none' && current === nitnemFolderId(slice);
  const nitnemKeys = isNitnem ? state.favFolders.find((f) => f.id === current)?.keys ?? [] : [];
  const list = isNitnem
    ? searchItems(nitnemKeys.map((k) => byKey.get(k)).filter((i): i is Shown => !!i), q) as Shown[]
    : sortItems(searchItems(inFolder, q), sort).map((i) => byKey.get(i.key)!);
  const nameOf = (id: string) => { const f = state.favFolders.find((x) => x.id === id); return f ? folderName(f, ct) : ''; };
  const cur: Folder | undefined = state.favFolders.find((f) => f.id === current);

  const pill = (label: string, id: string | 'all' | 'none', n: number) => (
    <Pill key={id} label={`${label} ${n}`} active={current === id} onPress={() => setFolder(id)} accessibilityLabel={`${label}, ${S.items(n)}`} />
  );
  const removeItem = (key: string, title: string) => {
    const meta = state.favMeta[key], ids = foldersOf(slice, key);
    updateFav((s) => removeFromFavourites(s, key));
    say(S.removed + ' ' + title, () => updateFav((s) => restoreItem(s, { key, meta, folderIds: ids })));
  };
  const delFolder = (f: Folder) => {
    const index = state.favFolders.findIndex((x) => x.id === f.id);
    updateFav((s) => deleteFolder(s, f.id)); setFolder('all');
    say(S.deleted(folderName(f, ct)), () => updateFav((s) => restoreFolder(s, f, index)));
  };
  const askNew = () => setAsk({ title: S.newFolder, value: '', action: S.create, submit: (v) => {
    const r = createFolder(slice, v); if (r.error) return nameError(S, r.error);
    updateFav((s) => createFolder(s, v).slice); return '';
  } });
  const askRename = (f: Folder) => setAsk({ title: S.renameTitle, value: f.name, action: S.save2, submit: (v) => {
    const r = renameFolder(slice, f.id, v); if (r.error) return nameError(S, r.error);
    updateFav((s) => renameFolder(s, f.id, v).slice); return '';
  } });
  const askImport = () => setAsk({ title: S.importTitle, help: S.importHelp, value: '', multiline: true, action: S.import, submit: (v) => {
    const r = importFavourites(slice, v);
    if (r.error) return r.error === 'big' ? S.importBig : S.importBad;
    updateFav((s) => importFavourites(s, v).slice); say(S.imported(r.added, r.folders)); return '';
  } });
  const doExport = () => { say(S.exportHelp); return shareWords({ title: S.exportTitle, message: exportFavourites(slice, (k) => byKey.get(k)?.title ?? null) }); };

  // The recordings, videos and stations play from here; each has its own heading, so a saved one is found at a glance.
  const media = usePlaySaved();
  const parts = isNitnem ? [] : partsOf(list);
  const rowIn = (within: Shown[], headed: boolean) => (i: Shown) => {
    const m = i.gone ? null : media.look(i.key, i.title);
    const about = headed && m ? (m.lists ? i.note || i.sub || m.note : m.note || i.note || i.sub) || '' : headed ? i.note || i.sub || '' : '';
    return (
    <View key={i.key} style={{ borderBottomWidth: 1, borderBottomColor: t.line }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: MIN_TOUCH + 8 }}>
      <Pressable onPress={m ? () => { media.press(i.key, within.map((x) => x.key)); } : i.open} disabled={!m && !i.open} accessibilityRole="button" accessibilityLabel={`${m ? m.label : i.title}${i.note ? ', ' + i.note : ''}`}
        style={({ pressed }) => ({ flex: 1, minHeight: MIN_TOUCH + 8, flexDirection: 'row', alignItems: 'center', gap: space.md, opacity: pressed ? 0.7 : 1 })}>
        {m ? m.mark : <Icon name={i.icon} size={22} color={t.icon} />}
        <View style={{ flex: 1 }}>
          <Text style={[typo('bodyStrong', i.title), { color: t.ink }]} numberOfLines={lines(2)}>{i.title}</Text>
          {/* The first line of a shabad of Sankat Mochan, BaniDB's. */}
          {i.line ? <Text numberOfLines={lines(2)} style={{ color: t.ink, fontFamily: fonts.gurmukhi, fontSize: 18, lineHeight: GURMUKHI_LINE(18) }}>{i.line}</Text> : null}
          {headed && m && !about ? null : <Text style={[typo('small', about || S.kinds.other), { color: t.sub }]} numberOfLines={lines(1)}>{about || (isNitnem && i.kind === 'track' && !i.gone ? ((i.note ?? i.sub) ? N.ragi((i.note ?? i.sub)!) : N.noRagi) : [S.kinds[i.kind] ?? S.kinds.other, i.note ?? i.sub].filter(Boolean).join(' · '))}</Text>}
        </View>
      </Pressable>
      {isNitnem && !q.trim() ? (
        <>
          <IconBtn icon="arrow-up" label={N.up(i.title)} disabled={nitnemKeys[0] === i.key} onPress={() => updateFav((s) => moveInNitnem(s, i.key, -1))} />
          <IconBtn icon="arrow-down" label={N.down(i.title)} disabled={nitnemKeys[nitnemKeys.length - 1] === i.key} onPress={() => updateFav((s) => moveInNitnem(s, i.key, 1))} />
        </>
      ) : null}
      <IconBtn icon="folder-open" label={`${S.move}: ${i.title}`} onPress={() => setMoving(i.key)} />
      <IconBtn icon="trash" label={`${S.remove}: ${i.title}`} onPress={() => removeItem(i.key, i.title)} />
    </View>
    {m?.under}
    </View>
    );
  };
  const PART_ICON: Record<Part, IconName> = { sankat: SECTION_ICON.rakhya, recordings: SECTION_ICON.rec, videos: SECTION_ICON.video, radio: SECTION_ICON.radio, rest: SECTION_ICON.other };

  return (
    <View style={{ gap: space.md }}>
      {!online ? <Text accessibilityLiveRegion="polite" style={[typo('small', S.offlineNote), { color: t.sub }]}>{S.offlineNote}</Text> : null}
      {/* Nothing saved and no folder made: the note says what to do, without a row of empty folders. */}
      {bare ? null : needsDropdown(shownFolders.length + (loose ? 2 : 1)) ? (
        <View style={{ gap: space.sm }}>
          <Dropdown
            label={S.all}
            value={current}
            choices={[
              { value: 'all', label: S.all, detail: String(items.length + moreCount) },
              ...shownFolders.map((f) => ({ value: f.id, label: folderName(f, ct), detail: String(f.keys.length) })),
              ...(loose ? [{ value: 'none', label: S.notInFolder, detail: String(itemsIn(slice, base, null).length) }] : []),
            ]}
            onChange={setFolder}
          />
          <View style={{ alignSelf: 'flex-start' }}><Pill label={S.newFolder} icon="add" onPress={askNew} /></View>
        </View>
      ) : (
        <ScrollRow contentContainerStyle={{ gap: space.sm, paddingVertical: 2 }}>
          {pill(S.all, 'all', items.length + moreCount)}
          {shownFolders.map((f) => pill(folderName(f, ct), f.id, f.keys.length))}
          {loose ? pill(S.notInFolder, 'none', itemsIn(slice, base, null).length) : null}
          <Pill label={S.newFolder} icon="add" onPress={askNew} />
        </ScrollRow>
      )}
      {cur ? (
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          <Button title={S.rename} icon="create" tone="ghost" onPress={() => askRename(cur)} style={{ flex: 1 }} />
          <Button title={S.delete} icon="trash" tone="ghost" onPress={() => delFolder(cur)} style={{ flex: 1 }} />
        </View>
      ) : null}
      {isNitnem ? <NitnemPlayAll why={nitnemKeys.length > 0} /> : null}
      {items.length > FEW || q ? ( // a search that is typed keeps its box, or the list would stay cut with no way to clear it
        <>
          <TextBox value={q} onChangeText={setQ} placeholder={S.search} placeholderTextColor={t.sub} accessibilityLabel={S.search} maxLength={80}
            style={{ minHeight: MIN_TOUCH, borderRadius: radius.field, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, paddingHorizontal: 14, color: t.ink, fontFamily: fonts.body, fontSize: 16 }} />
          {isNitnem ? null : <ScrollRow contentContainerStyle={{ gap: space.sm }} accessibilityLabel={S.sortBy}>
            {SORTS.map((s) => <Pill key={s} label={S.sorts[s]} active={sort === s} onPress={() => setSort(s)} accessibilityLabel={`${S.sortBy}: ${S.sorts[s]}`} />)}
          </ScrollRow>}
        </>
      ) : null}
      {items.length === 0 ? more ? null : (
        <StateNote art={EmptySaved} body={S.emptyAll}>
          {on('nitnem') ? <Button title={ct('Open Nitnem')} tone="ghost" onPress={() => router.push('/nitnem')} /> : null}
        </StateNote>
      )
        : list.length === 0 ? <StateNote art={EmptySearch} body={q.trim() ? S.noMatch : isNitnem ? N.empty : S.emptyFolder} />
        : parts.length ? parts.map((p) => (
          <View key={p.part}>
            <SectionTitle title={`${S.parts[p.part]} · ${p.list.length}`} mark={PART_ICON[p.part]} />
            <Cols gap={24}>{p.list.map(rowIn(p.list, p.part !== 'rest'))}</Cols>
          </View>
        ))
        : <Cols gap={24}>{list.map(rowIn(list, false))}</Cols>}
      {current === 'all' && !q.trim() ? children : null}
      {undo || note ? (
        <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: t.sand, borderRadius: radius.card, paddingLeft: space.lg, minHeight: MIN_TOUCH }}>
          <Text style={[typo('small', undo ? undo.text : note), { color: t.ink, flex: 1 }]}>{undo ? undo.text : note}</Text>
          {undo ? <Button title={S.undo} tone="ghost" onPress={() => { undo.run(); setUndo(null); }} /> : null}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', gap: space.sm }}>
        {items.length ? <Button title={S.export} icon="share" tone="ghost" onPress={doExport} style={{ flex: 1 }} /> : null}
        <Button title={S.import} icon="download" tone="ghost" onPress={askImport} style={{ flex: 1 }} />
      </View>
      {ask ? <AskBox ask={ask} onClose={() => setAsk(null)} /> : null}
      {moving ? <MoveSheet slice={slice} itemKey={moving} onClose={() => setMoving(null)} onMove={(to) => {
        const from = current === 'all' || current === 'none' ? foldersOf(slice, moving)[0] ?? null : current;
        updateFav((s) => moveItem(s, moving, from, to)); setMoving(null);
        say(to ? S.moved(nameOf(to)) : S.moved(S.notInFolder));
      }} /> : null}
    </View>
  );
}

function IconBtn({ icon, label, onPress, disabled }: { icon: IconName; label: string; onPress: () => void; disabled?: boolean }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} accessibilityLabel={label} style={({ pressed }) => ({ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.3 : pressed ? 0.6 : 1 })}>
      <Icon name={icon} size={22} color={t.icon} />
    </Pressable>
  );
}

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const sheet = useSheet();
  const t = useTheme();
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardArea>
        <View style={{ flex: 1, backgroundColor: 'rgba(12,23,24,0.55)', ...sheet.place }}>
          <View accessibilityViewIsModal style={{ backgroundColor: t.bg, ...sheet.corners, padding: space.xl, maxHeight: '85%', width: '100%', maxWidth: 560, alignSelf: 'center', gap: space.md }}>
            <Text accessibilityRole="header" style={[typo('title', title), { color: t.ink }]}>{title}</Text>
            {children}
          </View>
        </View>
      </KeyboardArea>
    </Modal>
  );
}

function AskBox({ ask, onClose }: { ask: NonNullable<Ask>; onClose: () => void }) {
  const t = useTheme();
  const S = useFavWords();
  const [v, setV] = useState(ask.value);
  const [err, setErr] = useState('');
  const go = () => { const e = ask.submit(v); if (e) setErr(e); else onClose(); };
  return (
    <Sheet title={ask.title} onClose={onClose}>
      {ask.help ? <Text style={[typo('small', ask.help), { color: t.sub }]}>{ask.help}</Text> : null}
      <TextBox value={v} onChangeText={(x: string) => { setV(x); setErr(''); }} onSubmitEditing={ask.multiline ? undefined : go} multiline={ask.multiline} maxLength={ask.multiline ? 600000 : 40}
        placeholder={ask.multiline ? S.importBox : S.newFolderHint} placeholderTextColor={t.sub} accessibilityLabel={ask.title}
        style={{ minHeight: ask.multiline ? 140 : MIN_TOUCH, borderRadius: radius.field, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, paddingHorizontal: 14, color: t.ink, fontFamily: fonts.body, fontSize: 16, textAlignVertical: ask.multiline ? 'top' : 'center' }} />
      {err ? <Text accessibilityLiveRegion="polite" style={[typo('small', err), { color: t.danger }]}>{err}</Text> : null}
      <View style={{ flexDirection: 'row', gap: space.sm }}>
        <Button title={S.cancel} tone="ghost" onPress={onClose} style={{ flex: 1 }} />
        <Button title={ask.action} onPress={go} style={{ flex: 1 }} />
      </View>
    </Sheet>
  );
}

function MoveSheet({ slice, itemKey, onClose, onMove }: { slice: FavSlice; itemKey: string; onClose: () => void; onMove: (to: string | null) => void }) {
  const t = useTheme();
  const S = useFavWords();
  const ct = useChrome();
  const lines = useLines();
  const here = foldersOf(slice, itemKey);
  const opt = (label: string, to: string | null, on: boolean) => (
    <Pressable key={to ?? 'none'} onPress={() => onMove(to)} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: on }} aria-selected={on}
      style={({ pressed }) => ({ minHeight: MIN_TOUCH + 4, flexDirection: 'row', alignItems: 'center', gap: space.md, borderBottomWidth: 1, borderBottomColor: t.line, opacity: pressed ? 0.7 : 1 })}>
      <Icon name={to ? 'folder' : 'heart-outline'} size={22} color={t.icon} />
      <Text style={[typo('bodyStrong', label), { color: t.ink, flex: 1 }]} numberOfLines={lines(1)}>{label}</Text>
      {on ? <Icon name="checkbox" size={22} color={t.icon} /> : null}
    </Pressable>
  );
  return (
    <Sheet title={S.moveTitle} onClose={onClose}>
      <ScrollView>
        {slice.favFolders.map((f) => opt(folderName(f, ct), f.id, here.includes(f.id)))}
        {opt(S.notInFolder, null, here.length === 0)}
      </ScrollView>
      <Button title={S.cancel} tone="ghost" onPress={onClose} />
    </Sheet>
  );
}
