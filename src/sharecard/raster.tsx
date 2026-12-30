// Phones: turns a share card (SVG) into a PNG with the WebView the app already has. RasterHost sits once at the root
// and draws nothing until a card is asked for.
import React, { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { CARD_H, CARD_W, pngBase64, rasterHtml } from './logic';
import { withFonts } from './fonts';
import { useNoWayOut } from '@/links/noWayOut';

type Job = { html: string; done: (message: string) => void };
let show: ((job: Job | null) => void) | null = null;

export async function renderPng(card: string, w = CARD_W, h = CARD_H): Promise<string> {
  const svg = await withFonts(card);
  return new Promise((ok, bad) => {
    if (!show) { bad(new Error('card')); return; }
    const timer = setTimeout(() => done('error'), 10000);
    const done = (message: string) => {
      clearTimeout(timer);
      show?.(null);
      const png = pngBase64(message);
      if (png) ok(png); else bad(new Error('card'));
    };
    show({ html: rasterHtml(svg, w, h), done });
  });
}

export function RasterHost() {
  const noWayOut = useNoWayOut();
  const [job, setJob] = useState<Job | null>(null);
  useEffect(() => { show = setJob; return () => { show = null; }; }, []);
  if (!job || Platform.OS === 'web') return null;
  return (
    <View style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} pointerEvents="none">
      <WebView {...noWayOut} originWhitelist={['*']} source={{ html: job.html }}
        // The page is the card and nothing else: no other address may load.
        onShouldStartLoadWithRequest={(r) => r.url === 'about:blank'}
        onMessage={(e) => job.done(e.nativeEvent.data)} onError={() => job.done('error')} />
    </View>
  );
}
