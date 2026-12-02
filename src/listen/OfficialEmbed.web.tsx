// An official embed player on the web, in an iframe (the phone version, with the same rules, is OfficialEmbed.tsx).
// Only addresses on the allowlist (backend/mediaresolve.js) and OpenStreetMap's map are framed; anything else is not
// loaded. No autoplay permission is given, so nothing plays until the person presses the provider's own play button.
// If the frame has not loaded after LOAD_MS it counts as failed. The sandbox has no allow-popups and no
// allow-top-navigation: nothing inside can open a tab, a window or move our page (owner v5, part 1.3).
import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { FRAME_REFERRER, FRAME_SANDBOX, isAllowedEmbed, isMapEmbed } from '@/links/embed';

export const EMBED_HEIGHT = 170;
const LOAD_MS = 20000;

export default function OfficialEmbed({ url, title, onFailed, height = EMBED_HEIGHT, label }: { url: string; title: string; onFailed: () => void; height?: number; label?: string }) {
  const allowed = isAllowedEmbed(url) || isMapEmbed(url);
  const loaded = useRef(false);
  const failed = useRef(onFailed);
  failed.current = onFailed;
  useEffect(() => {
    if (!allowed) { failed.current(); return; }
    loaded.current = false;
    const id = setTimeout(() => { if (!loaded.current) failed.current(); }, LOAD_MS);
    return () => clearTimeout(id);
  }, [url, allowed]);
  if (!allowed) return null;
  return (
    <View style={{ width: '100%', height, borderRadius: 16, overflow: 'hidden', backgroundColor: '#fff' }}>
      {React.createElement('iframe', {
        src: url,
        title: label || `${title}: official player`,
        onLoad: () => { loaded.current = true; },
        referrerPolicy: FRAME_REFERRER,
        sandbox: FRAME_SANDBOX,
        allow: 'encrypted-media; fullscreen; picture-in-picture',
        allowFullScreen: true,
        style: { border: 0, width: '100%', height: '100%', display: 'block' },
      })}
    </View>
  );
}
