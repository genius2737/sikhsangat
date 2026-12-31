// The Favourites picker is one sheet for the whole app (mounted once in the layout). Any screen asks for it with
// openFavSheet(item); nothing here keeps data, the store does.
import type { Meta } from './logic';
export type SheetItem = { key: string } & Meta;
let current: SheetItem | null = null;
const subs = new Set<() => void>();
export const getSheetItem = () => current;
export const subscribeSheet = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const emit = () => subs.forEach((f) => f());
export const openFavSheet = (item: SheetItem) => { current = item; emit(); };
export const closeFavSheet = () => { current = null; emit(); };
