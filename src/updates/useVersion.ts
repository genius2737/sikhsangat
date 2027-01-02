// The phone app's own update, asked for by hand in Settings, About the app (asker.ts fetches it by itself).
import { useState } from 'react';
import * as Updates from 'expo-updates';
import { useAppFile } from './appFile';
import { askByHand, canUpdate, useAsker } from './asker';
import { useUpdateReady } from './ready';
import { versionRow, type UpdateState } from './state';

export type Version = { row: UpdateState | null; press: () => void; checkedAt: number; file: string };
export function useVersion(): Version {
  const look = useAsker(), ready = useUpdateReady(), file = useAppFile();
  const [stuck, setStuck] = useState('');
  if (!canUpdate) return { row: null, press: () => {}, checkedAt: 0, file };
  const row = versionRow({ ...look, ready: !!ready, file, stuck: !!ready && stuck === ready });
  return { row, file, checkedAt: row.press === 'check' ? look.at : 0, press: () => { if (row.press === 'use') Updates.reloadAsync().catch(() => setStuck(ready)); else if (row.press === 'check') askByHand(); } };
}
