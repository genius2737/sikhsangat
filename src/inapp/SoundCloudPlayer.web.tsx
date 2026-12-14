// SoundCloud's official widget as its own cross-origin frame on the web, driven by the documented widget messages.
// The app only listens (ready, play, pause, finish, error) and sends play, pause, next, prev; nothing is fetched or stored.
import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { View } from 'react-native';
import { radius } from '@/theme';
import { FRAME_REFERRER, FRAME_SANDBOX } from '@/links/embed';
import { LISTEN_EVENTS, readWidget, SC_ORIGIN, WAIT_MS, widgetAskTitle, widgetCommand, widgetListen, type Command, type Heard } from './logic';

export type PlayerHandle = { send: (c: Command) => void };
type Props = { widgetUrl: string; label: string; onHeard: (h: Heard | 'timeout') => void };

const SoundCloudPlayer = forwardRef<PlayerHandle, Props>(function SoundCloudPlayer({ widgetUrl, label, onHeard }, handle) {
  const ref = useRef<HTMLIFrameElement | null>(null);
  const cb = useRef(onHeard);
  cb.current = onHeard;
  const playing = useRef(false);
  const post = (s: string) => ref.current?.contentWindow?.postMessage(s, SC_ORIGIN);
  useImperativeHandle(handle, () => ({
    send: (c) => {
      if (c === 'playpause') { post(widgetCommand(playing.current ? 'pause' : 'play')); return; }
      post(widgetCommand(c));
      if (c === 'next' || c === 'prev') setTimeout(() => post(widgetAskTitle()), 800);
    },
  }));
  useEffect(() => {
    const listen = (e: MessageEvent) => {
      if (!ref.current || e.source !== ref.current.contentWindow) return;
      const h = readWidget(e.data, e.origin);
      if (!h) return;
      if ('event' in h) { if (h.event === 'play') playing.current = true; if (h.event === 'pause' || h.event === 'finish') playing.current = false; if (h.event === 'ready') post(widgetAskTitle()); if (h.event === 'play') post(widgetAskTitle()); }
      cb.current(h);
    };
    window.addEventListener('message', listen);
    const timer = setTimeout(() => cb.current('timeout'), WAIT_MS);
    return () => { window.removeEventListener('message', listen); clearTimeout(timer); };
  }, [widgetUrl]);
  const onLoad = () => LISTEN_EVENTS.forEach((e) => post(widgetListen(e)));
  return (
    <View style={{ width: '100%', height: 400, borderRadius: radius.card, overflow: 'hidden' }}>
      {React.createElement('iframe', {
        ref, src: widgetUrl, onLoad, title: label, allow: 'encrypted-media',
        sandbox: FRAME_SANDBOX, referrerPolicy: FRAME_REFERRER, scrolling: 'no',
        style: { border: 0, width: '100%', height: '100%', display: 'block' },
        onError: () => cb.current({ event: 'error' }),
      })}
    </View>
  );
});
export default SoundCloudPlayer;
