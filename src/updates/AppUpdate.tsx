// The phone app keeps itself new (backend/appupdates.js, docs/APP-UPDATES.md). When it asks is in asking.ts. An update is used the next
// time the app starts; or at once, when the person presses the button here. Never by itself in the middle of something: a paath or a
// reading is not interrupted, and while something plays in the small player the line waits. The website is always new.
// Under it, the same line for a new app file (APK), which the phone cannot take in by itself (appFile.ts).
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useGlobalSearchParams, usePathname } from 'expo-router';
import * as Updates from 'expo-updates';
import { Button, P, radius, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { useListen } from '@/listen/PlayerProvider';
import { MINI_PLAYER_GAP, MINI_PLAYER_HEIGHT, useMiniPlayerPlacement } from '@/listen/placement';
import { GetAppFile } from './AppFileCard';
import { useAppFile, useAppFileLater } from './appFile';
import { startAsking } from './asker';
import { useUpdateReady } from './ready';
import { UPDATE } from './words';

const DAY = 86400000;

export function AppUpdate() {
  const t = useTheme(), ct = useChrome();
  const { phase } = useListen();
  const { visible: small, bottom } = useMiniPlayerPlacement();
  const ready = useUpdateReady(), file = useAppFile(), fileLater = useAppFileLater(file);
  const [later, setLater] = useState({ id: '', at: 0 }), [stuck, setStuck] = useState(''); // an app that is not closed for days hears of it again the next day
  const path = usePathname(), { page } = useGlobalSearchParams(), about = path === '/settings' && page === 'about'; // that page says and offers it itself
  useEffect(startAsking, []);
  const update = !!ready && !(later.id === ready && Math.abs(Date.now() - later.at) < DAY);
  if (about || (small && (phase === 'playing' || phase === 'loading')) || (!update && (!file || fileLater.later))) return null;
  return (
    <View accessibilityLiveRegion="polite" style={{ position: 'absolute', left: 12, right: 12, bottom: bottom + (small ? MINI_PLAYER_HEIGHT + MINI_PLAYER_GAP : 0), padding: 12, gap: 8, borderWidth: 1, borderRadius: radius.card, borderColor: t.line, backgroundColor: t.card }}>
      {update ? (
        <>
          <P>{ct(stuck === ready ? UPDATE.stuck : UPDATE.ready)}</P>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            <Button title={ct(UPDATE.now)} onPress={() => { Updates.reloadAsync().catch(() => setStuck(ready)); }} />
            <Button title={ct(UPDATE.later)} tone="ghost" onPress={() => setLater({ id: ready, at: Date.now() })} />
          </View>
        </>
      ) : (
        <>
          <P>{ct(UPDATE.file, { v: file })}</P>
          <P muted style={{ marginTop: 0 }}>{ct(UPDATE.fileWhy)}</P>
          <GetAppFile><Button title={ct(UPDATE.later)} tone="ghost" onPress={fileLater.put} /></GetAppFile>
        </>
      )}
    </View>
  );
}

// For Settings, About: when the update in use was made; null for the app as it was installed.
export const updateNow = (): Date | null => (Updates.isEnabled && !Updates.isEmbeddedLaunch ? Updates.createdAt : null);
