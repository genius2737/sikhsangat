import React from 'react';
import { LinksFolder } from '@/officiallinks/LinksFolder';
import { Platform } from 'react-native';
import { TEXT, videosIntroFor } from '@/officiallinks/logic';

// Videos (feat_videos, off by default): its own folder, SikhLive.com videos as links to the official pages with credit
// (the dashboard list Videos: official links). Videos play on the official page: never downloaded or hosted here.
export default function Videos() {
  return <LinksFolder list="videos_links" title={TEXT.videosTitle} intro={videosIntroFor(Platform.OS)} off={TEXT.videosOff} />;
}
