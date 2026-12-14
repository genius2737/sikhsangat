// Saves a card: the web downloads a PNG; phones open the share sheet with the SVG picture. Nothing leaves the phone
// until the person picks where it goes.
import { Platform } from 'react-native';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import { CARD_H, CARD_W } from './logic';

export async function shareCard(svg: string, name: string, w = CARD_W, h = CARD_H): Promise<void> {
  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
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
  const f = new File(Paths.cache, name + '.svg');
  if (f.exists) f.delete();
  f.create();
  f.write(svg);
  if (!(await Sharing.isAvailableAsync())) throw new Error('no share');
  await Sharing.shareAsync(f.uri, { mimeType: 'image/svg+xml', dialogTitle: 'Share card' });
}
