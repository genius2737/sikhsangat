// The Amritvela SoundCloud player on the web: SoundCloud's official widget, embedded directly as its own cross-origin
// frame (no page of ours around it, so no SoundCloud script runs with the app's origin or sees its storage). The app
// asks the widget, by its message protocol, to say when it is ready or failed; it never calls play. Nothing is
// fetched, stored or proxied here. The phone version is src/amritvela/SoundPlayer.tsx.
import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { readWidgetMessage, SC_ORIGIN, SC_WAIT_MS, SOUNDCLOUD_WIDGET_URL, TEXT, widgetListen, widgetSetVolume, type SoundReport } from './logic';
import { FRAME_REFERRER, FRAME_SANDBOX } from '@/links/embed';

import { radius } from '@/theme';
import { useChrome } from '@/chrome/useChrome';
export default function SoundPlayer({ onReport, volume = 100 }: { volume?: number; onReport: (r: SoundReport) => void }) {
  const ct = useChrome();
  const named = ct('{title}: SoundCloud player', { title: ct(TEXT.title) });
  const ref = useRef<HTMLIFrameElement | null>(null);
  const report = useRef(onReport);
  report.current = onReport;
  const done = useRef(false);
  // The app's Volume (0-100), by SoundCloud's own widget API, once it is ready and on every change.
  const ready = useRef(false);
  const vol = useRef(volume);
  vol.current = volume;
  const sendVol = () => { if (ready.current) ref.current?.contentWindow?.postMessage(widgetSetVolume(vol.current), SC_ORIGIN); };
  useEffect(sendVol, [volume]);
  const send = (r: SoundReport) => { if (done.current) return; done.current = true; report.current(r); };

  useEffect(() => {
    const listen = (e: MessageEvent) => {
      if (!ref.current || e.source !== ref.current.contentWindow) return; // only our own player frame counts
      const r = readWidgetMessage(e.data, e.origin);
      if (r === 'ready') { ready.current = true; sendVol(); }
      if (r) send(r);
    };
    window.addEventListener('message', listen);
    const timer = setTimeout(() => send('failed'), SC_WAIT_MS);
    return () => { window.removeEventListener('message', listen); clearTimeout(timer); };
  }, []);

  const onLoad = () => {
    const w = ref.current?.contentWindow;
    if (!w) return;
    w.postMessage(widgetListen('ready'), SC_ORIGIN);
    w.postMessage(widgetListen('error'), SC_ORIGIN);
  };

  return (
    <View style={{ width: '100%', height: 400, borderRadius: radius.card, overflow: 'hidden' }}>
      {React.createElement('iframe', {
        ref,
        src: SOUNDCLOUD_WIDGET_URL,
        onLoad,
        onError: () => send('failed'),
        title: named,
        allow: 'encrypted-media',
        // No allow-popups, no allow-top-navigation (owner v5, part 1.3; FRAME_SANDBOX in backend/mediaresolve.js).
        sandbox: FRAME_SANDBOX,
        referrerPolicy: FRAME_REFERRER,
        scrolling: 'no',
        style: { border: 0, width: '100%', height: '100%', display: 'block' },
      })}
    </View>
  );
}
