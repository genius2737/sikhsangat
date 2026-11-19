// The soft noise bed for Silent mode when no background track is chosen. The sound is made in code (noiseBedWav in
// ./logic): original, not Gurbani, not recorded music. On a phone it is written once to the app's cache folder; on
// the web it is a blob link. Nothing is downloaded or uploaded.
import { Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import { noiseBedWav } from './logic';

let made: Promise<string> | null = null;

export function noiseBedUri(): Promise<string> {
  if (made) return made;
  made = (async () => {
    const wav = noiseBedWav();
    if (Platform.OS === 'web') {
      return URL.createObjectURL(new Blob([wav as BlobPart], { type: 'audio/wav' }));
    }
    const f = new File(Paths.cache, 'affirmations-noise-bed-v1.wav');
    if (!f.exists || f.size !== wav.length) {
      if (f.exists) f.delete();
      f.create();
      f.write(wav);
    }
    return f.uri;
  })().catch(() => { made = null; return ''; });
  return made;
}
