// Choosing and sending a Kirat photo from the phone (feat_kirat). The picture goes to the Kirat server as its own bytes; the
// server checks the file itself, removes where it was taken, and keeps it hidden until the post is approved (backend/kirat.js).
import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { LIMITS, TEXT, photoFailText, photoMime, photoProblem, photoUrl } from './logic';

export type Picked = { uri: string; mime: string; size: number | null };

// Opens the phone's photo chooser (no camera, no account). Returns the pictures chosen, or [] when cancelled:
// a browser can give more than `room`, and the page keeps the first ones and says so.
export async function choosePhotos(room: number): Promise<Picked[]> {
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: room > 1, selectionLimit: Math.max(1, Math.min(room, LIMITS.photos)), quality: 0.6, exif: false });
  if (r.canceled || !r.assets?.length) return [];
  return r.assets.map((a) => ({ uri: a.uri, mime: photoMime(a.mimeType, a.uri), size: typeof a.fileSize === 'number' ? a.fileSize : null }));
}

// Sends one picture; returns its id on the server, or throws an Error whose message can be shown as it is.
export async function uploadPhoto(apiUrl: string, p: Picked): Promise<string> {
  const early = photoProblem({ size: p.size, mime: p.mime });
  if (early) throw new Error(early);
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 60000);
  try {
    const blob = await (await fetch(p.uri)).blob();
    const mime = p.mime || photoMime(blob.type, p.uri);
    const problem = photoProblem({ size: blob.size, mime });
    if (problem || !mime) throw new Error(problem || TEXT.photoBadType);
    const r = await fetch(`${apiUrl}/api/kirat/photos`, { method: 'POST', headers: { 'Content-Type': mime }, body: blob, signal: ctl.signal });
    const j = await r.json().catch(() => ({}));
    if (r.ok && typeof j.id === 'string' && /^[0-9a-f]{12}$/.test(j.id)) return j.id;
    throw new Error(photoFailText(r.status, j?.error));
  } catch (e) {
    if (e instanceof Error && e.message && e.message !== 'Aborted' && !/network|fetch|abort/i.test(e.message)) throw e;
    throw new Error(TEXT.photoFailed);
  } finally { clearTimeout(timer); }
}

// On the website a picture cannot send the owner key by itself, so the author's own waiting photo is fetched with it and shown
// from memory. Null on the phone (its pictures send the key, app/kirat/post.tsx) and when it could not be read.
export async function ownPhoto(apiUrl: string, id: string, key: string): Promise<string | null> {
  if (Platform.OS !== 'web') return null;
  try { const r = await fetch(photoUrl(apiUrl, id), { headers: { 'X-Kirat-Key': key } }); return r.ok ? URL.createObjectURL(await r.blob()) : null; } catch { return null; }
}
