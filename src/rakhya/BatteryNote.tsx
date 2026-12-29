// For a long or non-stop repeat on Android (owner, 29 Dec 2026): some phones stop an app in the background to save battery. The
// phone's own battery question, asked only when the person presses the button; where this build may not ask, where to find it.
import React, { useEffect, useState } from 'react';
import { AppState, Platform, Text } from 'react-native';
import { Button, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { ASK_BATTERY, native, openPermission, readPermissions } from '@/affirmations/bgvoiceNative';
import { TEXT } from './logic';

export function BatteryNote() {
  const t = useTheme(), ct = useChrome();
  const [free, setFree] = useState(() => readPermissions()?.battery ?? true);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') setFree(readPermissions()?.battery ?? true); });
    return () => sub.remove();
  }, []);
  if (Platform.OS !== 'android' || !native) return null;
  const words = ct(free ? TEXT.batteryFree : ASK_BATTERY ? TEXT.batteryAsk : TEXT.batteryHow);
  return (
    <>
      <Text style={[typo('small', words), { color: t.sub }]}>{words}</Text>
      {!free && ASK_BATTERY ? <Button title={ct(TEXT.batteryAllow)} tone="ghost" icon="flash" onPress={() => openPermission('battery')} /> : null}
    </>
  );
}
