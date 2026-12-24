// feat_web_offline, website only. Does three things while the switch is on:
//   1. a 5 s limit on every BaniDB request (setFastFail in src/api/retry.ts), so a blocked network says so at once;
//   2. registers public/app-sw.js, which keeps the app shell so the page opens with no network;
//   3. shows a banner while the browser is offline. Pages the app already saves on this device still open under it.
// While the switch is off it removes the worker's copies again, so turning it off is the whole undo.
import React, { useEffect, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { useContent } from '@/content';
import { setFastFail } from '@/api/retry';
import { useAppLang } from '@/onboarding/store';
import { useTheme, type, typo } from '@/ui';
import { OFFLINE_TEXT } from './logic';

const WEB = Platform.OS === 'web' && typeof navigator !== 'undefined';

async function syncWorker(on: boolean) {
  if (!WEB || !('serviceWorker' in navigator)) return;
  try {
    if (on) {
      const reg = await navigator.serviceWorker.register('/app-sw.js', { updateViaCache: 'none' });
      const w = (await navigator.serviceWorker.ready).active ?? reg.active;
      w?.postMessage({ type: 'enable' });
      reg.update().catch(() => {}); // a new app-sw.js replaces the old one at the next visit
    } else {
      const reg = await navigator.serviceWorker.getRegistration('/');
      if (!reg?.active?.scriptURL.endsWith('/app-sw.js')) return;
      reg.active.postMessage({ type: 'disable' });
      // News alerts keep the registration while a push subscription exists; otherwise the worker is not needed.
      if (!(await reg.pushManager?.getSubscription())) await reg.unregister();
    }
  } catch {}
}

export function useOffline(): boolean {
  const [off, setOff] = useState(() => WEB && navigator.onLine === false);
  useEffect(() => {
    if (!WEB) return;
    const up = () => setOff(false), down = () => setOff(true);
    window.addEventListener('online', up); window.addEventListener('offline', down);
    setOff(navigator.onLine === false);
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down); };
  }, []);
  return off;
}

export function OfflineHost() {
  const { on } = useContent();
  const enabled = WEB && on('web_offline');
  const offline = useOffline();
  const t = useTheme();
  const lang = useAppLang();
  useEffect(() => { setFastFail(enabled); return () => setFastFail(false); }, [enabled]);
  useEffect(() => { if (WEB) syncWorker(enabled); }, [enabled]);
  if (!enabled || !offline) return null;
  return (
    <View accessibilityLiveRegion="polite" style={{ backgroundColor: t.card, borderBottomWidth: 1, borderBottomColor: t.line, paddingHorizontal: 16, paddingVertical: 10, minHeight: 44, justifyContent: 'center' }}>
      <Text style={[typo('small', OFFLINE_TEXT[lang].banner), { color: t.ink, textAlign: 'center' }]}>{OFFLINE_TEXT[lang].banner}</Text>
    </View>
  );
}
