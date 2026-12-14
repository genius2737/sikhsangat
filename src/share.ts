// Sharing words (a story, a name, a Gurdwara, a shabad). Many desktop browsers have no share sheet and React Native web
// then only rejects, so the Share button did nothing there; on those the words are copied and the person is told.
import { Platform, Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { tell } from '@/ask';

export async function shareWords(content: { title?: string; message: string }): Promise<void> {
  if (Platform.OS === 'web' && typeof navigator !== 'undefined' && !navigator.share) {
    try {
      await Clipboard.setStringAsync(content.message);
      tell('Copied', 'This browser cannot share, so the words are copied. Paste them where you like.');
    } catch {
      tell('Could not copy', 'This browser cannot share or copy these words.');
    }
    return;
  }
  // Closing the share sheet without choosing also rejects; there is nothing to say then.
  await Share.share(content).catch(() => {});
}
