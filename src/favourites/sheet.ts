// The Favourites picker is one sheet for the whole app (mounted once in the layout). Any screen asks for it with
// openFavSheet(item); nothing here keeps data, the store does.
import type { Meta } from './logic';
export type SheetItem = { key: string; shown?: string } & Meta; // shown: the row's name as the page says it, where that is not the title that is kept
let current: SheetItem | null = null;
const subs = new Set<() => void>();
export const getSheetItem = () => current;
export const subscribeSheet = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const emit = () => subs.forEach((f) => f());
export const openFavSheet = (item: SheetItem) => { current = item; bar = null; emit(); };
export const closeFavSheet = () => { current = null; emit(); };
// One press on a heart saves, with nothing more to press: a small bar says so for a moment and offers a folder.
export const SAVED_BAR_MS = 6000;
let bar: SheetItem | null = null, timer: ReturnType<typeof setTimeout> | undefined;
export const getSavedBar = () => bar;
export const hideSavedBar = () => { clearTimeout(timer); bar = null; emit(); };
export const showSavedBar = (item: SheetItem) => { clearTimeout(timer); bar = item; timer = setTimeout(hideSavedBar, SAVED_BAR_MS); emit(); };
