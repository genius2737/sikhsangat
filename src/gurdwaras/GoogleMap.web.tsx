// Google's own map on the website, in a frame (the phone version, with the same rules, is GoogleMap.tsx). Only the exact
// addresses of backend/mediaresolve.js (isGoogleMapEmbed) are framed. The shared sandbox has no popups and no top
// navigation, so "View larger map" and every other link inside it can open nothing.
import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { FRAME_REFERRER, FRAME_SANDBOX, isGoogleMapEmbed } from '@/links/embed';
import { radius } from '@/theme';
import { useTheme } from '@/ui';
import { GOOGLE_LOAD_MS, GOOGLE_REACH } from './googleFrame';

export default function GoogleMap({ url, title, height, onFailed, onLoaded }: { url: string; title: string; height: number; onFailed: () => void; onLoaded?: () => void }) {
  const t = useTheme();
  const allowed = isGoogleMapEmbed(url);
  const failed = useRef(onFailed); failed.current = onFailed;
  const loaded = useRef(false);
  useEffect(() => {
    if (!allowed) { failed.current(); return; }
    let live = true;
    loaded.current = false;
    const fail = () => { if (live) { live = false; failed.current(); } };
    const timer = setTimeout(() => { if (!loaded.current) fail(); }, GOOGLE_LOAD_MS);
    // A browser says "loaded" for its own error page too, so Google is also asked for one empty answer: no answer means
    // that the network, or a blocker in the browser, does not let the map through.
    fetch(GOOGLE_REACH, { mode: 'no-cors', cache: 'no-store', credentials: 'omit' }).catch(fail);
    const refused = (e: SecurityPolicyViolationEvent) => { if (/^frame-src/.test(e.effectiveDirective) && /google/i.test(e.blockedURI)) fail(); };
    document.addEventListener('securitypolicyviolation', refused);
    return () => { live = false; clearTimeout(timer); document.removeEventListener('securitypolicyviolation', refused); };
  }, [url, allowed]);
  if (!allowed) return null;
  return (
    <View testID="google-map" style={{ width: '100%', height, borderRadius: radius.card, overflow: 'hidden', backgroundColor: t.card }}>
      {React.createElement('iframe', {
        src: url, title, sandbox: FRAME_SANDBOX, referrerPolicy: FRAME_REFERRER, allow: 'fullscreen',
        onLoad: () => { loaded.current = true; onLoaded?.(); },
        style: { border: 0, width: '100%', height: '100%', display: 'block' },
      })}
    </View>
  );
}
