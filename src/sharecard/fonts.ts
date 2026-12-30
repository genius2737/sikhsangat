// The app's own letters inside a card's picture. A picture drawn from SVG text cannot use the page's fonts, so on a device
// with no Gurmukhi or Hindi letters of its own the saved card showed empty boxes. The fonts a card names (cardFont in
// logic.ts) are written into it before it is drawn.
import { Platform } from 'react-native';
import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { fontsIn, putFonts, type CardFont } from './logic';

const FILES: Record<CardFont, number> = {
  TiroGurmukhi_400Regular: require('../../assets/fonts/TiroGurmukhi_400Regular.ttf'),
  MuktaMahee_400Regular: require('../../assets/fonts/MuktaMahee_400Regular.ttf'),
  MuktaMahee_600SemiBold: require('../../assets/fonts/MuktaMahee_600SemiBold.ttf'),
  Mukta_400Regular: require('../../assets/fonts/Mukta_400Regular.ttf'),
};

const kept = new Map<CardFont, Promise<string>>();
async function read(font: CardFont): Promise<string> {
  const a = Asset.fromModule(FILES[font]);
  if (Platform.OS !== 'web') { await a.downloadAsync(); return new File(a.localUri || a.uri).base64(); }
  const blob = await (await fetch(a.uri)).blob();
  return new Promise((ok, bad) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(',')[1] ?? '');
    r.onerror = () => bad(r.error);
    r.readAsDataURL(blob);
  });
}

// A font that cannot be read is left out: the card is then drawn with the device's own letters.
export async function withFonts(svg: string): Promise<string> {
  const data: Partial<Record<CardFont, string>> = {};
  await Promise.all(fontsIn(svg).map(async (f) => {
    if (!kept.has(f)) kept.set(f, read(f));
    try { data[f] = await kept.get(f); } catch { kept.delete(f); }
  }));
  return putFonts(svg, data);
}
