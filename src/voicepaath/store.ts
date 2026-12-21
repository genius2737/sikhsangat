// Where the person stopped reading aloud, one line per reader id, kept on the phone only.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cleanSaved, type Saved } from './match';

const key = (id: string) => 'sangat-saathi:voicepaath:' + id;

export async function loadVoicePlace(id: string, lineCount: number): Promise<Saved | null> {
  try { return cleanSaved(await AsyncStorage.getItem(key(id)), lineCount); } catch { return null; }
}
export async function saveVoicePlace(id: string, line: number): Promise<void> {
  try { await AsyncStorage.setItem(key(id), JSON.stringify({ line, at: Date.now() })); } catch {}
}
export async function clearVoicePlace(id: string): Promise<void> {
  try { await AsyncStorage.removeItem(key(id)); } catch {}
}
