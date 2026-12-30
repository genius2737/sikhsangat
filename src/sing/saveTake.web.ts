// Save my recording on the web: the browser downloads the take (the phone version is saveTake.ts). It is written as a WAV, which
// every phone and computer opens, with the app's name in the file's name and in its details (src/sing/takeFile.ts). A take too long
// to turn round in a browser's memory, or one it cannot read, is saved as the browser recorded it, under the same name.
import { wavWithInfo } from '../library/exportTag.ts';
import { singTags, takeFileName } from './takeFile';

const RATE = 44100, LONGEST_S = 600;

async function asWav(raw: Blob, title: string, at: Date): Promise<Blob | null> {
  try {
    const sound = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await raw.arrayBuffer());
    return new Blob([wavWithInfo(sound.getChannelData(0), RATE, singTags(title, at)) as BlobPart], { type: 'audio/wav' });
  } catch { return null; }
}

export async function saveTake(uri: string, title: string, seconds = 0): Promise<'done' | 'unavailable'> {
  try {
    const at = new Date(), raw = await fetch(uri).then((r) => r.blob());
    const wav = seconds <= LONGEST_S ? await asWav(raw, title, at) : null;
    const type = raw.type || '', ext = wav ? 'wav' : type.includes('ogg') ? 'ogg' : type.includes('mp4') ? 'm4a' : 'webm';
    const url = wav ? URL.createObjectURL(wav) : uri;
    const a = document.createElement('a');
    a.href = url; a.download = `${takeFileName(title, at)}.${ext}`; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    if (wav) setTimeout(() => URL.revokeObjectURL(url), 60000);
    return 'done';
  } catch { return 'unavailable'; }
}
