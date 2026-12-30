// Save or send my recording (the Sing screen's result): on a phone, the share sheet opens with the take, so it can be
// saved to Files, kept in a chat with oneself or sent on. The person chooses where it goes; nothing is sent by the app.
// The web version (saveTake.web.ts) downloads the file. The take is the singer's voice alone (the app cannot mix the
// music into it on a phone). The file carries the app's name, in its name and in its details (src/sing/takeFile.ts).
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import { tagWav } from '../library/exportTag.ts';
import { singTags, takeFileName } from './takeFile';

export async function saveTake(uri: string, title: string, _seconds = 0): Promise<'done' | 'unavailable'> {
  const at = new Date(), name = takeFileName(title, at);
  try {
    if (!(await Sharing.isAvailableAsync())) return 'unavailable';
    let file = uri;
    // The take itself is always "sing-take.wav": a copy with its own name is what is shared. Without room for one, the take is.
    try {
      const f = new File(Paths.cache, `${name}.wav`), bytes = await new File(uri).bytes();
      if (f.exists) f.delete();
      f.create();
      f.write(tagWav(bytes, singTags(title, at)));
      file = f.uri;
    } catch { file = uri; }
    await Sharing.shareAsync(file, { mimeType: 'audio/wav', dialogTitle: name, UTI: 'com.microsoft.waveform-audio' });
    return 'done';
  } catch { return 'unavailable'; }
}
