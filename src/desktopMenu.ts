// Desktop (feat_desktop_menu, off by default): from this width on a website, the tab bar moves to a side menu and the
// reading column gets wider. Phones, and narrower windows, are unchanged.
export const DESKTOP_MIN_WIDTH = 1024;
export const SIDE_MENU_WIDTH = 220;
export const DESKTOP_COLUMN = 760;
export const desktopMenu = (flagOn: boolean, os: string, width: number) => flagOn && os === 'web' && width >= DESKTOP_MIN_WIDTH;
