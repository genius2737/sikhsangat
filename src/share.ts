// Sharing words (a story, a name, a Gurdwara, a shabad). Many desktop browsers have no share sheet and React Native web
// then only rejects, so the Share button did nothing there; on those the words are copied and the person is told.
import { Platform, Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { tell } from '@/ask';
import { chromeText } from '@/chrome/strings';
import { reminderLang } from '@/calendar/remindStore';

// The app language, as the notices outside the screens know it (src/calendar/ReminderEngine.tsx keeps it).
const say = (en: string) => chromeText(reminderLang(), en);

export async function shareWords(content: { title?: string; message: string }): Promise<void> {
  if (Platform.OS === 'web' && typeof navigator !== 'undefined' && !navigator.share) {
    try {
      await Clipboard.setStringAsync(content.message);
      tell(say('Copied'), say('This browser cannot share, so the words are copied. Paste them where you like.'));
    } catch {
      tell(say('Could not copy'), say('This browser cannot share or copy these words.'));
    }
    return;
  }
  // Closing the share sheet without choosing also rejects; there is nothing to say then.
  await Share.share(content).catch(() => {});
}
