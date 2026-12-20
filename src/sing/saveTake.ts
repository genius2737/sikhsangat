// Save or send my recording (the Sing screen's result): on a phone, the share sheet opens with the take, so it can be
// saved to Files, kept in a chat with oneself or sent on. The person chooses where it goes; nothing is sent by the app.
// The web version (saveTake.web.ts) downloads the file. The take is the singer's voice alone (the app cannot mix the
// music into it on a phone).
import * as Sharing from 'expo-sharing';

export async function saveTake(uri: string, name: string): Promise<'done' | 'unavailable'> {
  try {
    if (!(await Sharing.isAvailableAsync())) return 'unavailable';
    await Sharing.shareAsync(uri, { mimeType: 'audio/wav', dialogTitle: name, UTI: 'com.microsoft.waveform-audio' });
    return 'done';
  } catch { return 'unavailable'; }
}
export const takeFileName = (title: string) => `${title.replace(/[^\p{L}\p{M}\p{N} ]+/gu, '').trim().slice(0, 60) || 'Kirtan'} - my singing`;
