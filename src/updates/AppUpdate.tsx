// The phone app keeps itself new (backend/appupdates.js, docs/APP-UPDATES.md). It looks for an update each time it is opened, and again when
// it comes back after an hour, and fetches it quietly. It is used the next time the app starts; or at once, when the person presses the
// button here. Never by itself in the middle of something: a paath or a reading is not interrupted, and while the small player is
// shown the line waits. The website is always new.
import React, { useEffect, useRef, useState } from 'react';
import { AppState, View } from 'react-native';
import * as Updates from 'expo-updates';
import { Button, P, radius, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { useMiniPlayerPlacement } from '@/listen/placement';
import { UPDATE } from './words';

const HOUR = 3600000;

export function AppUpdate() {
  const t = useTheme(), ct = useChrome();
  const { visible: playing, bottom } = useMiniPlayerPlacement();
  const { isUpdatePending } = Updates.useUpdates();
  const [later, setLater] = useState(false);
  const last = useRef(Date.now());
  useEffect(() => {
    if (!Updates.isEnabled || __DEV__) return;
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active' || Date.now() - last.current < HOUR) return;
      last.current = Date.now();
      Updates.checkForUpdateAsync().then((r) => (r.isAvailable ? Updates.fetchUpdateAsync() : null)).catch(() => {}); // no internet: the next time
    });
    return () => sub.remove();
  }, []);
  if (!isUpdatePending || later || playing) return null;
  return (
    <View accessibilityLiveRegion="polite" style={{ position: 'absolute', left: 12, right: 12, bottom, padding: 12, gap: 8, borderWidth: 1, borderRadius: radius.card, borderColor: t.line, backgroundColor: t.card }}>
      <P>{ct(UPDATE.ready)}</P>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button title={ct(UPDATE.now)} onPress={() => { Updates.reloadAsync().catch(() => setLater(true)); }} />
        <Button title={ct(UPDATE.later)} tone="ghost" onPress={() => setLater(true)} />
      </View>
    </View>
  );
}

// For Settings, About: which update this is; '' for the app as it was installed.
export const updateNow = (): string => (Updates.isEnabled && !Updates.isEmbeddedLaunch && Updates.createdAt ? `${Updates.createdAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}, ${(Updates.updateId || '').slice(0, 6)}` : '');
