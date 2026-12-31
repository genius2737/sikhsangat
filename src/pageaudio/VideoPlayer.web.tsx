// A video file from a SikhLive.com page, played on the Recordings screen (website): the browser's own <video>, with
// its controls. It is drawn on the person's press on the video's row, and that press starts it (owner, 31 Dec 2026). The phone version is VideoPlayer.tsx.
import React from 'react';
import { View } from 'react-native';
import { radius, useTheme } from '@/ui';

export default function VideoPlayer({ url, label, onFailed }: { url: string; label: string; onFailed: () => void }) {
  // The frame behind the picture takes the ink colour (the darkest in the palette), never a colour of its own.
  const t = useTheme();
  return (
    <View style={{ width: '100%', aspectRatio: 16 / 9, borderRadius: radius.card, overflow: 'hidden', backgroundColor: t.ink }}>
      {React.createElement('video', {
        src: url, controls: true, autoPlay: true, playsInline: true, preload: 'metadata', 'aria-label': label, onError: onFailed,
        controlsList: 'nodownload', style: { width: '100%', height: '100%', display: 'block', background: t.ink },
      })}
    </View>
  );
}
