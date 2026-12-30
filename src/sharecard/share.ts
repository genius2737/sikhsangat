// Saves a card as a PNG: the web downloads it; phones open the share sheet with it. Nothing leaves the phone
// until the person picks where it goes.
import { Platform } from 'react-native';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import { CARD_H, CARD_W } from './logic';
import { withFonts } from './fonts';
import { renderPng } from './raster';
import { chromeText } from '@/words/words';
import { reminderLang } from '@/calendar/remindStore';

export async function shareCard(svg: string, name: string, w = CARD_W, h = CARD_H): Promise<void> {
  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([await withFonts(svg)], { type: 'image/svg+xml' }));
    try {
      const img = new Image();
      await new Promise<void>((ok, bad) => { img.onload = () => ok(); img.onerror = () => bad(new Error('card')); img.src = url; });
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d')!.drawImage(img, 0, 0, w, h);
      const a = document.createElement('a');
      a.href = c.toDataURL('image/png'); a.download = name + '.png';
      document.body.appendChild(a); a.click(); a.remove();
    } finally { URL.revokeObjectURL(url); }
    return;
  }
  const png = await renderPng(svg, w, h);
  const f = new File(Paths.cache, name + '.png');
  if (f.exists) f.delete();
  f.create();
  f.write(png, { encoding: 'base64' });
  if (!(await Sharing.isAvailableAsync())) throw new Error('no share');
  await Sharing.shareAsync(f.uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: chromeText(reminderLang(), 'Share') });
}
