// An official embed player on the web, in an iframe (the phone version, with the same rules, is OfficialEmbed.tsx).
// Only addresses on the allowlist (backend/mediaresolve.js) and OpenStreetMap's map are framed; anything else is not
// loaded. A player starts by itself only with playNow (a video the person has just pressed; YouTube only, playNow in
// backend/mediaresolve.js); any other waits for the provider's own play button. A video YouTube says it cannot show
// counts as failed (youtubeCannotPlay). Nothing is drawn over the player or cut from it. If the frame has not loaded after LOAD_MS it counts as failed. The sandbox has no allow-popups and no
// allow-top-navigation: nothing inside can open a tab, a window or move our page (owner v5, part 1.3).
import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { FRAME_REFERRER, FRAME_SANDBOX, isAllowedEmbed, isMapEmbed, isYoutubeEmbed, playNow as playing, YT_LISTEN, youtubeCannotPlay } from '@/links/embed';
import { youtubeListenMessage, youtubeVolumeMessage } from '@/radio/logic';

import { radius } from '@/theme';
import { useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
export const EMBED_HEIGHT = 170;
const LOAD_MS = 20000;

export default function OfficialEmbed({ url, title, onFailed, height, label, youtubeVolume, onPressed, playNow }: { url: string; title: string; onFailed: () => void; height?: number; label?: string; youtubeVolume?: number; onPressed?: () => void; playNow?: boolean }) {
  const ct = useChrome();
  const named = label || ct('{title}: official player', { title });
  const allowed = isAllowedEmbed(url) || isMapEmbed(url);
  const video = isYoutubeEmbed(url), src = playNow ? playing(url) : url;
  const th = useTheme(); // the frame behind the player while it loads: the card colour, so dark mode has no white flash
  const loaded = useRef(false);
  const failed = useRef(onFailed);
  const frame = useRef<HTMLIFrameElement | null>(null);
  // Radio volume (feat_radio_volume): YouTube's own player API, 0-100. Sent on load and whenever the level changes.
  const sendVolume = () => {
    const w = frame.current?.contentWindow;
    if (!w || youtubeVolume == null) return;
    w.postMessage(youtubeListenMessage(), '*'); w.postMessage(youtubeVolumeMessage(youtubeVolume), '*');
  };
  useEffect(() => { sendVolume(); }, [youtubeVolume]); // eslint-disable-line react-hooks/exhaustive-deps
  failed.current = onFailed;
  // Asked with the player's own API switched on in its address, YouTube says when a video cannot be shown here.
  const talks = video && /[?&]enablejsapi=1(&|$)/.test(src);
  const ask = () => { const w = frame.current?.contentWindow; if (w && talks) YT_LISTEN.forEach((m) => w.postMessage(m, '*')); };
  useEffect(() => {
    if (!talks) return;
    const hear = (e: MessageEvent) => { if (frame.current && e.source === frame.current.contentWindow && youtubeCannotPlay(e.data)) failed.current(); };
    window.addEventListener('message', hear);
    return () => window.removeEventListener('message', hear);
  }, [talks]);
  // The provider's page tells us nothing; that the frame now has the keys tells that the person pressed something in it.
  const press = useRef(onPressed);
  press.current = onPressed;
  useEffect(() => {
    const look = () => setTimeout(() => { if (frame.current && document.activeElement === frame.current) press.current?.(); }, 0);
    window.addEventListener('blur', look);
    return () => window.removeEventListener('blur', look);
  }, []);
  useEffect(() => {
    if (!allowed) { failed.current(); return; }
    loaded.current = false;
    const id = setTimeout(() => { if (!loaded.current) failed.current(); }, LOAD_MS);
    return () => clearTimeout(id);
  }, [url, allowed]);
  if (!allowed) return null;
  return (
    // A video keeps its corners (nothing of YouTube's player is cut) and, without a height of its own, the whole width at 16:9.
    <View style={video ? { width: '100%', minHeight: 200, ...(height ? { height } : { aspectRatio: 16 / 9 }), backgroundColor: '#000' } : { width: '100%', height: height ?? EMBED_HEIGHT, borderRadius: radius.card, overflow: 'hidden', backgroundColor: th.card }}>
      {React.createElement('iframe', {
        src,
        title: named,
        ref: frame,
        onLoad: () => { loaded.current = true; ask(); sendVolume(); setTimeout(() => { ask(); sendVolume(); }, 1500); },
        referrerPolicy: FRAME_REFERRER,
        sandbox: FRAME_SANDBOX,
        allow: `${playNow && video ? 'autoplay; ' : ''}encrypted-media; fullscreen; picture-in-picture`,
        allowFullScreen: true,
        style: { border: 0, position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'block' },
      })}
    </View>
  );
}
