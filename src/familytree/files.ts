// Backup files, the printable page and photos. All of it stays on this phone: a file is only shared when the person
// picks where it goes in the phone's own share sheet. On the web the file downloads and printing opens the print dialog.
import { Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Directory, File, Paths } from 'expo-file-system';
import { backupFileName, exportTree, localDate, parseImport, PHOTO_FOLDER, photoName, printHtml, Tree, type ImportResult } from './logic';
import { S as EN, printWords, type Words } from './strings';

const WEB = Platform.OS === 'web';
const WEB_PHOTO_MAX = 400_000; // characters of data: URI; saved trees on the web live in browser storage (about 5 MB)

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

// Throws with a message from S (the words in the app language, English when not given) when it can't be done.
export const saveBackup = (t: Tree, S: Words = EN) => saveFile(backupFileName(t), JSON.stringify(exportTree(t), null, 1), S);
// A damaged copy, exactly as it was found, so nobody has to trust the app with the only one.
export const saveDamaged = (text: string, at: number, S: Words = EN) => saveFile(`family-tree-damaged-${localDate(new Date(at))}.json`, text, S);

async function saveFile(name: string, text: string, S: Words) {
  if (WEB) return download(name, text, 'application/json');
  try {
    const f = new File(Paths.cache, name);
    if (f.exists) f.delete();
    f.create();
    f.write(text);
    if (!(await Sharing.isAvailableAsync())) throw new Error();
    await Sharing.shareAsync(f.uri, { mimeType: 'application/json', UTI: 'public.json', dialogTitle: S.exportJson });
  } catch {
    throw new Error(S.shareError);
  }
}

// null when the person cancels.
export async function openBackup(S: Words = EN): Promise<ImportResult | null> {
  let res: DocumentPicker.DocumentPickerResult;
  try {
    res = await DocumentPicker.getDocumentAsync({ type: WEB ? ['application/json', '.json'] : ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true });
  } catch {
    throw new Error(S.fileError);
  }
  if (res.canceled || !res.assets?.[0]) return null;
  const a = res.assets[0];
  let text: string;
  try {
    text = WEB ? await (a.file ? a.file.text() : fetch(a.uri).then((r) => r.text())) : await new File(a.uri).text();
  } catch {
    throw new Error(S.fileError);
  }
  return parseImport(text);
}

export async function printTree(t: Tree, phones: boolean, S: Words = EN, lang = 'en') {
  const html = printHtml(t, { phones, unknown: S.unknownName, words: printWords(S), lang });
  if (WEB) {
    // A hidden frame inside this page holds only the tree, so only the tree is printed (not the app around it), and
    // no new tab or window is opened (owner, 30 Nov 2026).
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
    document.body.appendChild(frame);
    const w = frame.contentWindow;
    if (!w) { frame.remove(); throw new Error(S.shareError); }
    w.document.open(); w.document.write(html); w.document.close();
    setTimeout(() => { try { w.focus(); w.print(); } finally { setTimeout(() => frame.remove(), 60000); } }, 300);
    return;
  }
  try {
    const { uri } = await Print.printToFileAsync({ html });
    if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: S.printPdf });
    else await Print.printAsync({ uri });
  } catch {
    throw new Error(S.shareError);
  }
}

// ---------- photos: picked from the gallery, kept in the app's own folder ----------
const photoFolder = () => new Directory(Paths.document, PHOTO_FOLDER);
// Where a saved photo is today: on an iPhone the app's folder changes with every update, and the photo has moved with it.
export function photoUri(saved: string): string {
  const name = WEB ? '' : photoName(saved);
  try { return name ? new File(photoFolder(), name).uri : saved; } catch { return saved; }
}
// The new photo's uri, or null when cancelled. No camera and no upload.
export async function pickPhoto(personId: string, S: Words = EN): Promise<string | null> {
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: WEB ? 0.4 : 0.7, base64: WEB });
  if (r.canceled || !r.assets?.[0]) return null;
  const a = r.assets[0];
  if (WEB) {
    const uri = a.uri.startsWith('data:image/') ? a.uri : a.base64 ? `data:image/jpeg;base64,${a.base64}` : '';
    if (!uri || uri.length > WEB_PHOTO_MAX) throw new Error(S.photoTooBig);
    return uri;
  }
  const dir = photoFolder();
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  const ext = /\.(png|webp)$/i.exec(a.uri)?.[1]?.toLowerCase() ?? 'jpg';
  const dest = new File(dir, `${personId.replace(/[^\w-]/g, '')}-${Date.now()}.${ext}`);
  await new File(a.uri).copy(dest);
  return dest.uri;
}
export function deletePhoto(uri: string) {
  if (WEB || !uri.startsWith('file:')) return;
  try { const f = new File(photoUri(uri)); if (f.exists) f.delete(); } catch {}
}
