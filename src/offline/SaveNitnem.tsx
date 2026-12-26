// Saves the Nitnem banis on the phone before they are ever opened (H4): the seven, Ardas while it is in the list, and the
// banis the person added. On Wi-Fi only (freeToSave), one at a time, a little after the app opens, when it comes back to
// the front and when the connection changes. Draws nothing. The texts are BaniDB's, saved as the readers save them.
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import * as Network from 'expo-network';
import { getBani, renewOldBanis, savedBanis } from '@/api/banidb';
import { ARDAS, NITNEM } from '@/data/nitnem';
import { useContent } from '@/content';
import { useExtraNitnem } from '@/gutkas/store';
import { getBani as getListedBani, savedListedBanis } from '@/sources/api';
import { freeToSave, type Net } from './load';

const START_MS = 12_000;
const GAP_MS = 2_000;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function net(): Promise<Net> {
  const s = await Network.getNetworkStateAsync();
  const connected = s.isConnected !== false && s.isInternetReachable !== false;
  if (Platform.OS !== 'web') return { connected, type: s.type };
  const c = (navigator as { connection?: { type?: string; effectiveType?: string; saveData?: boolean } }).connection;
  return { connected, web: c ? { type: c.type, effectiveType: c.effectiveType, saveData: c.saveData } : null };
}

let running = false;
async function run(listed: number[], alive: () => boolean) {
  if (running) return;
  running = true;
  try {
    const have = await savedBanis();
    const haveListed = await savedListedBanis();
    const todo: (() => Promise<unknown>)[] = [
      ...NITNEM.filter((b) => !have.has(b.id)).map((b) => () => getBani(b.id)),
      ...listed.filter((id) => !haveListed.has(id)).map((id) => () => getListedBani(id)),
    ];
    for (const save of todo) {
      if (!alive() || !freeToSave(await net())) return;
      await save();
      await wait(GAP_MS);
    }
    await renewOldBanis(async () => alive() && freeToSave(await net())); // the saved banis nobody has opened for long
  } catch {} finally { running = false; } // a failed one is tried again at the next chance
}

export function SaveNitnem() {
  const { on } = useContent();
  const extra = useExtraNitnem();
  const nitnem = on('nitnem');
  const listed = on('sources') ? [...(on('nitnem_ardas') ? [ARDAS.id] : []), ...(on('gutkas_pothi') ? extra : [])] : [];
  const key = listed.join(',');
  useEffect(() => {
    if (!nitnem) return;
    let live = true;
    const go = () => { if (live) run(key ? key.split(',').map(Number) : [], () => live); };
    const first = setTimeout(go, START_MS);
    const app = AppState.addEventListener('change', (a) => { if (a === 'active') go(); });
    const line = Network.addNetworkStateListener(go);
    return () => { live = false; clearTimeout(first); app.remove(); line.remove(); };
  }, [nitnem, key]);
  return null;
}
