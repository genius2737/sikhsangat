// The Display choices in force: the saved ones while feat_display_settings is on, else the defaults.
import { createContext, useContext } from 'react';
import { DISPLAY_DEFAULTS, widths, type DisplayPrefs } from './logic';

export type Display = DisplayPrefs & { enabled: boolean; page: number; column: number };
export const DISPLAY_OFF: Display = { ...DISPLAY_DEFAULTS, ...widths('auto', 'normal'), enabled: false };
export const DisplayContext = createContext<Display>(DISPLAY_OFF);
export const useDisplay = () => useContext(DisplayContext);
