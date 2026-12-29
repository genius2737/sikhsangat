// The completely silent sound (./shift.ts) on the phone: made there by the Android helper (modules/sangat-bgvoice, SilentVoice.kt) from
// the ordinary recording, or from a line in the phone's own voice, and kept in the app's cache. The website: ./make.web.ts.
import { Directory, File, Paths } from 'expo-file-system';
import { native } from '@/affirmations/bgvoiceNative';

export type Silent = { uri: string; levels: string; seconds: number };
export const CAN_SILENT = typeof native?.silentFile === 'function'; // an iPhone and an older build cannot
export const CAN_SILENT_LINE = CAN_SILENT;

const plain = (uri: string) => decodeURIComponent(uri.replace(/^file:\/\//, ''));

// A recording that is played over and over, kept on the phone: day and night it needs no internet, and no data.
const coming = new Map<string, Promise<string>>();
export function onPhone(url: string): Promise<string> {
  if (!/^https?:/.test(url)) return Promise.resolve(url);
  const had = coming.get(url);
  if (had) return had;
  const get = (async () => {
    const dir = new Directory(Paths.cache, 'repeat');
    if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
    const name = decodeURIComponent(url.split(/[?#]/)[0].split('/').pop() || '').replace(/[^\w.-]/g, '_').slice(-80);
    const whole = new File(dir, name);
    if (whole.exists && whole.size) return whole.uri;
    // Under another name until it is complete: half a recording is never taken for the whole.
    const part = await File.downloadFileAsync(url, new File(dir, `${name}.part`), { idempotent: true });
    if (!part.size) throw new Error('empty');
    if (whole.exists) whole.delete();
    await part.move(whole);
    return new File(dir, name).uri;
  })().finally(() => coming.delete(url));
  coming.set(url, get);
  return get;
}

export async function silentOf(url: string): Promise<Silent> {
  if (!native || !CAN_SILENT) throw new Error('not in this build');
  return native.silentFile!(plain(await onPhone(url)));
}
export async function silentLine(text: string, voice: string, rate: number): Promise<Silent> {
  if (!native || !CAN_SILENT) throw new Error('not in this build');
  return native.silentLine!(text, voice, rate);
}
