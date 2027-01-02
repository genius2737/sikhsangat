import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Modal } from '@/page/Modal';
import { useSheet } from '@/page/sheet';
import { Button, MIN_TOUCH, fonts, radius, space, type, typo, useTheme } from '@/ui';
import { useLines } from '@/display/lines';
import { Icon } from '@/art/Icon';
import { KeyboardArea, TextBox } from '@/keyboard/Keyboard';
import { useApp } from '@/store';
import { useContent } from '@/content';
import { closeFavSheet, getSavedBar, getSheetItem, hideSavedBar, openFavSheet, showSavedBar, subscribeSheet, type SheetItem } from './sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { addToFavourites as addFav, createFolder, folderName, foldersOf, keepTypedFolder, removeFromFavourites } from './logic';
import { useFavWords, type FavWords } from './useFavWords';
import { useChrome } from '@/chrome/useChrome';

const nameError = (S: FavWords, e: string) => (e === 'empty' ? S.nameEmpty : e === 'long' ? S.nameLong : e === 'same' ? S.nameSame : e === 'full' ? S.nameFull : '');

export const useFavFolders = () => useContent().on('fav_folders');

// The one way every screen saves something. Switch off: the old toggle. Switch on: one press saves and a small bar says so
// (SavedBar); a press on something saved opens the sheet, to choose folders or take it off.
export function useSaveItem() {
  const { toggleFav } = useApp();
  const folders = useFavFolders();
  const heart = useHeart();
  return (item: SheetItem) => (folders ? heart(item) : toggleFav(item.key));
}
function useHeart() {
  const { isFav, addToFavourites } = useApp();
  return (item: SheetItem) => { if (isFav(item.key)) openFavSheet(item); else { addToFavourites(item); showSavedBar(item); } };
}

// The heart on any item (only with the switch on). One shared button: shabads, tracks, news, lessons, radio, videos...
export function FavButton({ item, size = 48 }: { item: SheetItem; size?: number }) {
  const t = useTheme();
  const S = useFavWords();
  const { isFav } = useApp();
  const folders = useFavFolders();
  const heart = useHeart();
  if (!folders) return null;
  const saved = isFav(item.key);
  return (
    <Pressable onPress={() => heart(item)} accessibilityRole="button" accessibilityLabel={saved ? `${S.saved}: ${item.title}` : `${S.save}: ${item.title}`} accessibilityState={{ selected: saved }} aria-selected={saved}
      hitSlop={4} style={({ pressed }) => ({ width: Math.max(size, MIN_TOUCH), height: Math.max(size, MIN_TOUCH), alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
      <Icon name={saved ? 'heart' : 'heart-outline'} size={24} color={t.icon} />
    </Pressable>
  );
}

// Save on every recording, video and station: the same heart, there whether folders are on or not (off: one press saves, the
// next takes off, and the title and what it plays are kept all the same). It sits beside the row, never inside its button.
// `name`: the row's name as the page shows it, where that is not the title that is kept (src/officiallinks/rowName.ts).
export function SaveButton({ item, onNavy, name = item?.title }: { item: SheetItem | null; onNavy?: boolean; name?: string }) {
  const t = useTheme();
  const S = useFavWords();
  const { isFav, addToFavourites, updateFav } = useApp();
  const folders = useFavFolders();
  const heart = useHeart();
  if (!item) return null;
  const saved = isFav(item.key);
  const press = () => (folders ? heart(name === item.title ? item : { ...item, shown: name }) : saved ? updateFav((s) => removeFromFavourites(s, item.key)) : addToFavourites(item));
  return (
    <Pressable testID="save-recording" onPress={press} accessibilityRole="button" accessibilityLabel={`${saved ? S.saved : S.save}: ${name}`} accessibilityState={{ selected: saved }} aria-selected={saved}
      style={({ pressed }) => ({ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
      <Icon name={saved ? 'heart' : 'heart-outline'} size={24} color={onNavy ? t.onNavy : t.icon} />
    </Pressable>
  );
}

// A row with Save at its end.
export function WithSave({ item, onNavy, name, children }: { item: SheetItem | null; onNavy?: boolean; name?: string; children: React.ReactNode }) {
  return <View style={{ flexDirection: 'row', alignItems: 'center' }}><View style={{ flex: 1 }}>{children}</View><SaveButton item={item} onNavy={onNavy} name={name} /></View>;
}

// Mounted once in the layout: choose folders for the item, make a new folder on the spot.
export function FavSheetHost() {
  const item = useSyncExternalStore(subscribeSheet, getSheetItem, getSheetItem);
  const bar = useSyncExternalStore(subscribeSheet, getSavedBar, getSavedBar);
  return item ? <Sheet item={item} /> : bar ? <SavedBar item={bar} /> : null;
}

// Under the top bar, so it never lies over a player at the foot of the page.
function SavedBar({ item }: { item: SheetItem }) {
  const t = useTheme();
  const S = useFavWords();
  const top = useSafeAreaInsets().top + 62;
  return (
    <View style={{ position: 'absolute', top, left: 0, right: 0, paddingHorizontal: space.md, alignItems: 'center', pointerEvents: 'box-none' }}>
      <View testID="saved-bar" style={{ width: '100%', maxWidth: 560, flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: t.card, borderRadius: radius.card, borderWidth: 1, borderColor: t.gold, paddingVertical: 8, paddingLeft: 14, paddingRight: 8 }}>
        <Icon name="heart" size={22} color={t.icon} />
        <Text accessibilityLiveRegion="polite" style={[typo('small', S.savedIn), { color: t.ink, flex: 1 }]}>{S.savedIn}</Text>
        <Button title={S.putInFolder} tone="ghost" onPress={() => { hideSavedBar(); openFavSheet(item); }} />
      </View>
    </View>
  );
}

function Sheet({ item }: { item: SheetItem }) {
  const sheet = useSheet();
  const t = useTheme();
  const S = useFavWords();
  const ct = useChrome();
  const lines = useLines();
  const { state, addToFavourites, updateFav } = useApp();
  const said = item.shown ?? item.title;
  const [name, setName] = useState('');
  const [err, setErr] = useState('');
  const slice = state;
  const saved = state.favorites.includes(item.key);
  const inIds = foldersOf(slice, item.key);
  // Saved the moment the sheet opens, and every choice is kept as it is made: closing any way loses nothing.
  useEffect(() => { if (!saved) addToFavourites(item); }, [item.key]);
  const toggle = (id: string) => addToFavourites(item, inIds.includes(id) ? inIds.filter((x) => x !== id) : [...inIds, id]);
  const make = () => {
    const r = createFolder(slice, name);
    if (r.error) { setErr(nameError(S, r.error)); return; }
    // The new folder gets the item straight away, in the same change, so both use the same folder id.
    updateFav((s) => { const c = createFolder(s, name); return c.error ? s : addFav(c.slice, item, [...foldersOf(c.slice, item.key), c.id]); });
    setName(''); setErr('');
  };
  // Done, Back or Escape: a folder name typed but not yet created is kept too (or, if it cannot be used, says why and
  // the sheet stays open), so closing never quietly drops a choice.
  const finish = () => {
    if (name.trim()) {
      const r = keepTypedFolder(slice, item, name);
      if (r.error) { setErr(nameError(S, r.error)); return; }
      updateFav((s) => keepTypedFolder(s, item, name).slice);
    }
    closeFavSheet();
  };
  return (
    <Modal visible transparent animationType="fade" onRequestClose={finish}>
      <KeyboardArea>
        <View style={{ flex: 1, backgroundColor: 'rgba(12,23,24,0.55)', ...sheet.place }}>
          <View accessibilityViewIsModal style={{ backgroundColor: t.bg, ...sheet.corners, padding: space.xl, maxHeight: '85%', width: '100%', maxWidth: 560, alignSelf: 'center' }}>
            <Text accessibilityRole="header" style={[typo('title', S.pick), { color: t.ink }]}>{S.pick}</Text>
            {said ? <Text style={[typo('small', said), { color: t.sub, marginTop: 2 }]} numberOfLines={lines(2)}>{said}</Text> : null}
            <Text style={[typo('small', S.pickHelp), { color: t.sub, marginBottom: space.sm }]}>{S.pickHelp}</Text>
            <ScrollView keyboardShouldPersistTaps="handled">
              {/* No folder: saved all the same, in none of the folders. */}
              {(() => {
                const none = saved && !inIds.length;
                return (
                  <Pressable onPress={() => addToFavourites(item, [])} accessibilityRole="checkbox" accessibilityLabel={S.notInFolder} accessibilityState={{ checked: none }} aria-checked={none}
                    style={({ pressed }) => ({ minHeight: MIN_TOUCH + 4, flexDirection: 'row', alignItems: 'center', gap: space.md, borderBottomWidth: 1, borderBottomColor: t.line, opacity: pressed ? 0.7 : 1 })}>
                    <Icon name={none ? 'checkbox' : 'square-outline'} size={24} color={t.icon} />
                    <Text style={[typo('bodyStrong', S.notInFolder), { color: t.ink, flex: 1 }]}>{S.notInFolder}</Text>
                  </Pressable>
                );
              })()}
              {state.favFolders.map((f) => {
                const has = inIds.includes(f.id);
                return (
                  <Pressable key={f.id} onPress={() => toggle(f.id)} accessibilityRole="checkbox" accessibilityLabel={folderName(f, ct)} accessibilityState={{ checked: has }} aria-checked={has}
                    style={({ pressed }) => ({ minHeight: MIN_TOUCH + 4, flexDirection: 'row', alignItems: 'center', gap: space.md, borderBottomWidth: 1, borderBottomColor: t.line, opacity: pressed ? 0.7 : 1 })}>
                    <Icon name={has ? 'checkbox' : 'square-outline'} size={24} color={t.icon} />
                    <Text style={[typo('bodyStrong', folderName(f, ct)), { color: t.ink, flex: 1 }]} numberOfLines={lines(1)}>{folderName(f, ct)}</Text>
                    <Text style={[typo('small', S.items(f.keys.length)), { color: t.sub }]}>{S.items(f.keys.length)}</Text>
                  </Pressable>
                );
              })}
              <View style={{ flexDirection: 'row', gap: space.sm, alignItems: 'center', marginTop: space.lg }}>
                <TextBox value={name} onChangeText={(v: string) => { setName(v); setErr(''); }} onSubmitEditing={make} placeholder={S.newFolderHint} placeholderTextColor={t.sub} maxLength={40} accessibilityLabel={S.newFolder}
                  style={{ flex: 1, minHeight: MIN_TOUCH, borderRadius: radius.field, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, paddingHorizontal: 14, color: t.ink, fontFamily: fonts.body, fontSize: 16 }} />
                <Button title={S.create} icon="add" onPress={make} />
              </View>
              {err ? <Text accessibilityLiveRegion="polite" style={[typo('small', err), { color: t.danger, marginTop: space.xs }]}>{err}</Text> : null}
            </ScrollView>
            <View style={{ flexDirection: 'row', gap: space.sm, marginTop: space.lg }}>
              {saved ? <Button title={S.remove} tone="ghost" onPress={() => { updateFav((s) => removeFromFavourites(s, item.key)); closeFavSheet(); }} style={{ flex: 1 }} /> : null}
              <Button title={S.done} onPress={finish} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </KeyboardArea>
    </Modal>
  );
}
