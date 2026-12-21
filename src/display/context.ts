// The Display choices in force: the saved ones while feat_display_settings is on, else the defaults.
// `side`, `content` and `grid` come from the window (src/layout.ts): the side menu is showing, the width the screens
// draw in, and the column of a screen of tiles. `column` is the reading column in force.
import { createContext, useContext } from 'react';
import { DISPLAY_DEFAULTS, widths, type DisplayPrefs } from './logic';

export type Display = DisplayPrefs & { enabled: boolean; page: number; column: number; grid?: number; side?: boolean; content?: number };
export const DISPLAY_OFF: Display = { ...DISPLAY_DEFAULTS, ...widths('auto', 'normal'), enabled: false };
export const DisplayContext = createContext<Display>(DISPLAY_OFF);
export const useDisplay = () => useContext(DisplayContext);
