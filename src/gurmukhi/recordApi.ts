// Record the letters (feat_gurmukhi_record): the recorder code kept on this phone or browser, and the calls to the server
// (backend/gurmukhisound.js, Authorization: Recorder <code>). The code is never sent anywhere else.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@/content';
import { toRecorder, type RecorderInfo, type RecordStatus } from './recorder';

const KEY = 'sangat-saathi:gurmukhi:recorder-code:v1';
export const savedCode = () => AsyncStorage.getItem(KEY).catch(() => null);
export const saveCode = (code: string) => AsyncStorage.setItem(KEY, code).catch(() => {});
export const forgetCode = () => AsyncStorage.removeItem(KEY).catch(() => {});

export class RecordError extends Error { constructor(message: string, public code: number) { super(message); } }
async function call(code: string, method: string, path: string, body?: unknown): Promise<any> {
  if (!API_URL) throw new RecordError('Recording needs the app\'s server, and this copy of the app has none.', 0);
  let r: Response;
  try {
    r = await fetch(`${API_URL}/api/gurmukhi-sound/recorder${path}`, {
      method, headers: { Authorization: `Recorder ${code}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined,
    });
  } catch { throw new RecordError('The server cannot be reached. Check the internet and try again.', 0); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new RecordError(typeof j.error === 'string' ? j.error : `The server said no (${r.status}).`, r.status);
  return j;
}
export async function loadRecorder(code: string): Promise<RecorderInfo> {
  const info = toRecorder(await call(code, 'GET', ''));
  if (!info) throw new RecordError('The server sent something the app cannot read. Try again later.', 0);
  return info;
}
export async function sendTake(code: string, key: string, audio: string): Promise<RecordStatus> {
  const j = await call(code, 'PUT', `/${encodeURIComponent(key)}`, { audio, consent: true });
  return j.status === 'approved' ? 'approved' : 'pending';
}
export const removeTake = (code: string, key: string) => call(code, 'DELETE', `/${encodeURIComponent(key)}`);
