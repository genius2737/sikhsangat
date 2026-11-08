// Amritvela Trust (feat_amritvela): a link out to the trust's own official app, nothing more.
// We copy no text, photos, logo, video or audio from Amritvela or the Play Store, and use no stream
// address. Nothing is scraped, embedded, proxied, downloaded or stored. The only thing this app does
// is open the Amritvela app's Play Store page, where the person can open or install it.
// Plain TypeScript with no React Native imports, so `npm run test:amritvela` can load it in Node.

export const PACKAGE = 'in.codeaxis.www.amritvelatrust';
export const MARKET_URL = `market://details?id=${PACKAGE}`;
export const PLAY_URL = `https://play.google.com/store/apps/details?id=${PACKAGE}`;

// All words are our own.
export const TEXT = {
  title: 'Amritvela Trust',
  subtitle: 'Bhai Sahib Gurpreet Singh Ji (Mumbai Waale)',
  about:
    'The trust shares its daily live kirtan samagam, news of coming events, kirtan videos and photos in its own official Amritvela app.',
  button: 'Open the Amritvela app',
  buttonHint: 'Opens the Amritvela app page in the app store. You can open or install it from there.',
  note: 'Plays in the Amritvela app.',
  credit: 'Amritvela is provided by Amritvela Trust. We are not affiliated with them.',
  failed: 'The app store could not be opened on this device. Please search for "Amritvela" in your app store.',
  off: 'Amritvela Trust is not switched on in this version of the app.',
} as const;

// The links to try, in order. Android tries the Play Store app first, then the web page.
// iOS and web use the https link only.
export function storeLinks(os: string): string[] {
  return os === 'android' ? [MARKET_URL, PLAY_URL] : [PLAY_URL];
}

// Opens the first link that works. `open` is Linking.openURL in the app and a fake in the tests.
// Returns the link that opened, or null if none did (the screen then shows TEXT.failed).
export async function openAmritvela(os: string, open: (url: string) => Promise<unknown>): Promise<string | null> {
  for (const url of storeLinks(os)) {
    try {
      await open(url);
      return url;
    } catch {
      // try the next link
    }
  }
  return null;
}

// A ready-made group for the Radio screen: one row that opens the Amritvela app with the same link
// and note. The Radio screen shows it as its third group, named Amritvela.
export type RadioLinkRow = { id: string; label: string; detail: string; note: string; accessibilityLabel: string };
export const RADIO_GROUP: { title: string; rows: RadioLinkRow[] } = {
  title: 'Amritvela',
  rows: [
    {
      id: 'amritvela-live',
      label: 'Amritvela live kirtan',
      detail: 'Opens the Amritvela app',
      note: TEXT.note,
      accessibilityLabel: 'Amritvela live kirtan. Opens the Amritvela app.',
    },
  ],
};
