// The Amritvela player on the web: our small player page (playerHtml) in an iframe. That page holds
// YouTube's official embedded player and tells us whether it shows the live stream or recent videos.
// Nothing is fetched, stored or proxied here. The phone version is src/amritvela/Player.tsx.
import React, { useEffect, useMemo, useRef } from 'react';
import { View } from 'react-native';
import { playerHtml, readMessage, TEXT, type LiveReport } from './logic';
import { FRAME_REFERRER, FRAME_SANDBOX } from '@/links/embed';

import { radius } from '@/theme';
import { useChrome } from '@/chrome/useChrome';
export default function AmritvelaPlayer({ onReport, volume = 100, live, label }: { volume?: number; onReport: (r: LiveReport) => void; live?: string; label?: string }) {
  const ct = useChrome();
  const named = label || ct('{title}: YouTube video player', { title: ct(TEXT.title) });
  const ref = useRef<HTMLIFrameElement | null>(null);
  const html = useMemo(() => playerHtml(live), [live]);
  const report = useRef(onReport);
  report.current = onReport;
  // The app's Volume (0-100), passed to YouTube's own setVolume by our page.
  const vol = useRef(volume);
  vol.current = volume;
  const sendVol = () => { try { ref.current?.contentWindow?.postMessage({ ssVolume: vol.current }, '*'); } catch {} };
  useEffect(sendVol, [volume]);

  useEffect(() => {
    const listen = (e: MessageEvent) => {
      // Only our own player frame counts.
      if (!ref.current || e.source !== ref.current.contentWindow) return;
      const r = readMessage(e.data);
      if (r) { sendVol(); report.current(r); }
    };
    window.addEventListener('message', listen);
    return () => window.removeEventListener('message', listen);
  }, []);

  return (
    <View style={{ width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000', borderRadius: radius.card, overflow: 'hidden' }}>
      {React.createElement('iframe', {
        ref,
        srcDoc: html,
        onLoad: sendVol,
        title: named,
        allow: 'encrypted-media; picture-in-picture; fullscreen',
        allowFullScreen: true,
        referrerPolicy: FRAME_REFERRER,
        // No allow-popups, no allow-top-navigation (owner v5, part 1.3; FRAME_SANDBOX in backend/mediaresolve.js).
        sandbox: FRAME_SANDBOX,
        style: { border: 0, width: '100%', height: '100%', display: 'block' },
      })}
    </View>
  );
}
