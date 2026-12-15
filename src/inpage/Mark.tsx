// Job 209: the 48 px Play mark at the end of a row whose player opens on this page. Drawing only: the row is the button
// and carries the name "Play <title>". Filled while that row's player is the one open.
import React from 'react';
import { View } from 'react-native';
import { PlayMark } from '@/listen/page';

export function InPageMark({ current }: { current?: boolean }) {
  return (
    <View testID="inpage-play" style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
      <PlayMark icon="play" current={current} />
    </View>
  );
}
