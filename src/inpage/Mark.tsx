// Job 209: the 48 px Play mark at the end of a row whose player opens on this page. Drawing only: the row is the button
// and carries the name "Play <title>". Filled while that row's player is the one open.
import React from 'react';
import { View } from 'react-native';
import { PlayMark } from '@/listen/page';

export function InPageMark({ current }: { current?: boolean }) {
  return (
    // 48 px, and in line with the 40 px marks of the rows around it.
    <View testID="inpage-play" style={{ width: 48, height: 48, marginHorizontal: -4, alignItems: 'center', justifyContent: 'center' }}>
      <PlayMark icon="play" current={current} />
    </View>
  );
}
