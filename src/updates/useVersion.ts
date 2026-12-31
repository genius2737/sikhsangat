// The phone app's own update, asked for by hand in Settings, About the app (./AppUpdate.tsx fetches it by itself).
import { useState } from 'react';
import * as Updates from 'expo-updates';
import { useUpdateReady } from './ready';
import { versionRow, type Asked, type UpdateState } from './state';

export function useVersion(): { row: UpdateState | null; press: () => void } {
  const u = Updates.useUpdates(), ready = useUpdateReady();
  const [asked, setAsked] = useState<Asked>('no');
  const [busy, setBusy] = useState(false);
  if (!Updates.isEnabled || __DEV__) return { row: null, press: () => {} };
  const row = versionRow({ ready, checking: busy || u.isChecking, getting: u.isDownloading, asked });
  const check = async () => {
    setBusy(true); setAsked('no');
    try {
      const r = await Updates.checkForUpdateAsync();
      if (r.isAvailable) await Updates.fetchUpdateAsync(); else setAsked('newest');
    } catch { setAsked('failed'); } finally { setBusy(false); }
  };
  return { row, press: () => { if (row.press === 'use') Updates.reloadAsync().catch(() => setAsked('failed')); else if (row.press === 'check') void check(); } };
}
