// Status cards: the picture (SVG text from logic.ts) as a PNG, then shared or saved. Nothing leaves the phone until the
// person picks where it goes.
//   Share: phones open the share sheet; the website uses the browser's share sheet where it can send a picture.
//   Save:  the website downloads the picture; phones ask for a folder and write the PNG into it.
// A real "Photos" album needs expo-media-library, which this app does not have (WORKER-REPORT.md), so a phone saves to a
// folder the person picks (on Android, Pictures shows in the gallery). Sharing to a gallery app also works from the sheet.
import { Platform } from 'react-native';
import * as Sharing from 'expo-sharing';
import { Directory, File, Paths } from 'expo-file-system';
import { withFonts } from '@/sharecard/fonts';
import { renderPng } from '@/sharecard/raster';
import { shareCard as downloadPng } from '@/sharecard/share'; // on the website this downloads the PNG
import { CARD_W, heightOf } from './logic';

export type SaveResult = 'saved' | 'cancelled';

async function webPng(svg: string): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([await withFonts(svg)], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    await new Promise<void>((ok, bad) => { img.onload = () => ok(); img.onerror = () => bad(new Error('card')); img.src = url; });
    const c = document.createElement('canvas');
    c.width = CARD_W; c.height = heightOf(svg);
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise<Blob>((ok, bad) => c.toBlob((b) => (b ? ok(b) : bad(new Error('card'))), 'image/png'));
  } finally { URL.revokeObjectURL(url); }
}

// Whether this device can open a share sheet with a picture (every phone; on the website only where the browser can).
export function canShareHere(): boolean {
  if (Platform.OS !== 'web') return true;
  try {
    const n: any = typeof navigator !== 'undefined' ? navigator : null;
    return !!n?.share && !!n?.canShare && n.canShare({ files: [browserFile('a.png')] });
  } catch { return false; }
}
// A stand-in only for asking the browser if it can send files (never written anywhere).
function browserFile(name: string): any { return new (globalThis as any).File([''], name, { type: 'image/png' }); }

export async function shareCard(svg: string, name: string, title: string): Promise<void> {
  if (Platform.OS === 'web') {
    const blob = await webPng(svg);
    const file = new (globalThis as any).File([blob], name + '.png', { type: 'image/png' });
    await (navigator as any).share({ files: [file], title });
    return;
  }
  const png = await renderPng(svg, CARD_W, heightOf(svg));
  const f = new File(Paths.cache, name + '.png');
  if (f.exists) f.delete();
  f.create();
  f.write(png, { encoding: 'base64' });
  if (!(await Sharing.isAvailableAsync())) throw new Error('no share');
  await Sharing.shareAsync(f.uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: title });
}

export async function saveCard(svg: string, name: string): Promise<SaveResult> {
  if (Platform.OS === 'web') {
    // The website download is the share card's own (src/sharecard/share.ts): the PNG made in the browser, saved as a file.
    await downloadPng(svg, name, CARD_W, heightOf(svg));
    return 'saved';
  }
  const png = await renderPng(svg, CARD_W, heightOf(svg));
  let dir: Directory;
  try { dir = await Directory.pickDirectoryAsync(); } catch (e) {
    // Closing the folder picker is not a failure.
    if (/cancel|dismiss|abort/i.test(String((e as Error)?.message ?? e))) return 'cancelled';
    throw e;
  }
  const f = dir.createFile(name, 'image/png');
  f.write(png, { encoding: 'base64' });
  return 'saved';
}
