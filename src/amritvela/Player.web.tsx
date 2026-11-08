// The Amritvela player on the web: our small player page (playerHtml) in an iframe. That page holds
// YouTube's official embedded player and tells us whether it shows the live stream or recent videos.
// Nothing is fetched, stored or proxied here. The phone version is src/amritvela/Player.tsx.
import React, { useEffect, useMemo, useRef } from 'react';
import { View } from 'react-native';
import { playerHtml, readMessage, TEXT, type PlayerReport } from './logic';

export default function AmritvelaPlayer({ onReport }: { onReport: (r: PlayerReport) => void }) {
  const ref = useRef<HTMLIFrameElement | null>(null);
  const html = useMemo(playerHtml, []);
  const report = useRef(onReport);
  report.current = onReport;

  useEffect(() => {
    const listen = (e: MessageEvent) => {
      // Only our own player frame counts.
      if (!ref.current || e.source !== ref.current.contentWindow) return;
      const r = readMessage(e.data);
      if (r) report.current(r);
    };
    window.addEventListener('message', listen);
    return () => window.removeEventListener('message', listen);
  }, []);

  return (
    <View style={{ width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000', borderRadius: 16, overflow: 'hidden' }}>
      {React.createElement('iframe', {
        ref,
        srcDoc: html,
        title: `${TEXT.title}: YouTube video player`,
        allow: 'encrypted-media; picture-in-picture; fullscreen',
        allowFullScreen: true,
        referrerPolicy: 'strict-origin-when-cross-origin',
        style: { border: 0, width: '100%', height: '100%', display: 'block' },
      })}
    </View>
  );
}
