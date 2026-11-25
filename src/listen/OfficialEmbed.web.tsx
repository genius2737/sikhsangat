// A station's official embed player on the web, in an iframe (the phone version, with the same rules, is
// OfficialEmbed.tsx). No autoplay permission is given to the frame, so nothing plays until the person presses the
// station's own play button. If the frame has not loaded after LOAD_MS it counts as failed.
import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';

export const EMBED_HEIGHT = 170;
const LOAD_MS = 20000;

export default function OfficialEmbed({ url, title, onFailed }: { url: string; title: string; onFailed: () => void }) {
  const loaded = useRef(false);
  const failed = useRef(onFailed);
  failed.current = onFailed;
  useEffect(() => {
    loaded.current = false;
    const id = setTimeout(() => { if (!loaded.current) failed.current(); }, LOAD_MS);
    return () => clearTimeout(id);
  }, [url]);
  return (
    <View style={{ width: '100%', height: EMBED_HEIGHT, borderRadius: 16, overflow: 'hidden', backgroundColor: '#fff' }}>
      {React.createElement('iframe', {
        src: url,
        title: `${title}: the station's own player`,
        onLoad: () => { loaded.current = true; },
        referrerPolicy: 'strict-origin-when-cross-origin',
        sandbox: 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox',
        style: { border: 0, width: '100%', height: '100%', display: 'block' },
      })}
    </View>
  );
}
