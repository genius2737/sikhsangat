// "Continue from here" (feat_path_side_pane): the verse a person marked as where they stopped, one per reader key.
// Kept on the phone only. Reading position itself is saved by src/readerState.ts as before; this is the person's own mark.
import AsyncStorage from '@react-native-async-storage/async-storage';

const key = (id: string) => 'sangat-saathi:pathmark:' + id;
const SCRIPT_KEY = 'sangat-saathi:pathpane-script';

export async function loadPlace(id: string): Promise<string | null> {
  try { return (await AsyncStorage.getItem(key(id))) || null; } catch { return null; }
}
export async function savePlace(id: string, verseId: string): Promise<void> {
  try { await AsyncStorage.setItem(key(id), verseId.slice(0, 40)); } catch {}
}
export async function loadScript(): Promise<string | null> {
  try { return await AsyncStorage.getItem(SCRIPT_KEY); } catch { return null; }
}
export async function saveScript(s: string): Promise<void> {
  try { await AsyncStorage.setItem(SCRIPT_KEY, s); } catch {}
}
