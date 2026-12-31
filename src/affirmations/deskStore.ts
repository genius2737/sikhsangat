// Affirmations on a computer (feat_affirm_small_window), website only: the small window that stays over other programs
// (Document Picture-in-Picture: Chrome and Edge on a computer), or, in a browser without it, the words in the page. The
// show goes on while the app's page is open, on whatever screen of the app; closing the window or the page ends it.
// Nothing starts by itself: start() runs only inside a press, which the browser asks for too. Limits: ./everywhere.ts.
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fonts } from '@/ui';
import { clampOpacity, clampSize } from './everywhere';
import { langOf } from './speak';
import { cleanDeskPrefs, createDesk, type DeskFrame, type DeskOptions, type DeskPrefs } from './desk';

type Pip = { requestWindow: (o: { width: number; height: number }) => Promise<Window> };
const pipOf = (): Pip | null => (Platform.OS === 'web' && typeof window !== 'undefined' ? ((window as unknown as { documentPictureInPicture?: Pip }).documentPictureInPicture ?? null) : null);
export const canFloat = () => !!pipOf()?.requestWindow;
const reduced = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

export type DeskMode = 'off' | 'window' | 'page';
export type DeskState = { mode: DeskMode; frame: DeskFrame; refused: boolean; still: boolean };
const NONE: DeskFrame = { line: null, up: false, resting: false };
let state: DeskState = { mode: 'off', frame: NONE, refused: false, still: false };
const listeners = new Set<() => void>();
const set = (s: Partial<DeskState>) => { state = { ...state, ...s }; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useDesk = () => useSyncExternalStore(subscribe, () => state, () => state);

export type DeskLook = { dark: boolean; size: number; punjabi: boolean; labels: { title: string; stop: string; resting: string } };
let opts: DeskOptions = { lines: [], plan: { gap: 8000, fade: 1200, hold: 1800, peak: 0.18, total: 4200 } };
let look: DeskLook = { dark: false, size: 28, punjabi: false, labels: { title: '', stop: '', resting: '' } };
let show: ReturnType<typeof createDesk> | null = null;
let float: { win: Window; paint: (f: DeskFrame) => void } | null = null;
let resting = false;

// The small window's own page: the words, and one quiet Stop. The words are text only, never markup.
function dress(win: Window) {
  const d = win.document;
  // The app's own letters (Gurmukhi and Devanagari too): the page's font rules, copied into this window.
  const faces: string[] = [];
  for (const s of Array.from(document.styleSheets)) { try { for (const r of Array.from(s.cssRules)) if (/^@font-face/.test(r.cssText)) faces.push(r.cssText); } catch { /* another site's sheet cannot be read */ } }
  const style = d.createElement('style');
  style.textContent = `${faces.join('\n')}
    html,body{height:100%;margin:0} body{display:flex;flex-direction:column;overflow:hidden;font-family:${fonts.body},${fonts.devanagari},system-ui,sans-serif}
    #w{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:4px 16px;overflow:hidden;opacity:0}
    #w div{overflow-wrap:anywhere} #p{font-family:${fonts.gurmukhi},${fonts.body},sans-serif;line-height:1.9}
    #r{font-size:13px;text-align:center;min-height:18px} button{font:inherit;font-size:13px;min-height:32px;padding:0 14px;margin:0 auto 6px;border-radius:8px;border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer}`;
  d.head.append(style);
  const box = d.createElement('div'), en = d.createElement('div'), pa = d.createElement('div'), rest = d.createElement('div'), stop = d.createElement('button');
  box.id = 'w'; pa.id = 'p'; rest.id = 'r'; box.append(en, pa); d.body.append(box, rest, stop);
  stop.onclick = () => stopDesk();
  const paint = (f: DeskFrame) => {
    const ink = look.dark ? '#F5EFE4' : '#172A3D', paper = look.dark ? '#172A3D' : '#F5EFE4', size = clampSize(look.size);
    d.title = look.labels.title; d.body.style.background = paper; d.body.style.color = ink;
    stop.textContent = look.labels.stop; rest.textContent = f.resting ? look.labels.resting : '';
    box.style.transition = state.still ? 'none' : `opacity ${opts.plan.fade}ms ease-in-out`;
    if (f.up && f.line) {
      en.textContent = f.line.text; pa.textContent = look.punjabi ? f.line.pa : '';
      const g = langOf(f.line.text); // Gurmukhi and Devanagari have their own letters and need more room above and below
      en.style.cssText = `font-size:${size}px;` + (g === 'pa' ? `font-family:${fonts.gurmukhi},${fonts.body},sans-serif;line-height:1.9` : g === 'hi' ? `font-family:${fonts.devanagari},${fonts.body},sans-serif;line-height:1.7` : 'line-height:1.35'); pa.style.fontSize = `${Math.round(size * 0.75)}px`;
    }
    box.style.opacity = String(f.up ? clampOpacity(opts.plan.peak) : 0);
  };
  return { win, paint };
}

function run(mode: DeskMode, win: Window, refused: boolean) {
  const still = reduced();
  set({ mode, frame: NONE, refused, still });
  show = createDesk(() => opts, (f) => { set({ frame: f }); float?.paint(f); }, {
    set: (fn, ms) => win.setTimeout(fn, ms), clear: (id) => { try { win.clearTimeout(id as number); } catch { /* its window is gone */ } }, now: () => Date.now(),
  });
  show.rest(resting);
}

export async function startDesk(o: DeskOptions, l: DeskLook) {
  stopDesk();
  opts = o; look = l;
  const pip = pipOf();
  if (pip) {
    try {
      const win = await pip.requestWindow({ width: 460, height: 190 });
      if (show) return; // a second press while the window was opening
      float = dress(win);
      win.addEventListener('pagehide', () => { if (float?.win === win) stopDesk(); });
      run('window', win, false);
      return;
    } catch { /* the browser said no: the words show in the page, and the page says so */ }
  }
  run('page', window, !!pip);
}

export function stopDesk() {
  show?.stop(); show = null;
  const f = float; float = null;
  if (state.mode !== 'off') set({ mode: 'off', frame: NONE, refused: false });
  try { f?.win.close(); } catch { /* already closed */ }
}

// Other words, speed, faintness or look while it is on: used from the next line.
export function changeDesk(o: DeskOptions, l: DeskLook) { opts = o; look = l; }
// Gurbani open or playing in the app (DeskGuard).
export function restDesk(v: boolean) { resting = v; show?.rest(v); }

// How often and how faint, kept on this device.
const KEY = 'sangat-saathi:affirm-desk:v1';
let prefs: DeskPrefs = cleanDeskPrefs(null), read = false;
export function useDeskPrefs(): DeskPrefs {
  if (!read) { read = true; AsyncStorage.getItem(KEY).then((raw) => { if (raw) { prefs = cleanDeskPrefs(raw); set({}); } }).catch(() => {}); }
  return useSyncExternalStore(subscribe, () => prefs, () => prefs);
}
export function setDeskPrefs(change: Partial<DeskPrefs>) {
  prefs = cleanDeskPrefs({ ...prefs, ...change }); set({});
  AsyncStorage.setItem(KEY, JSON.stringify(prefs)).catch(() => {});
}
