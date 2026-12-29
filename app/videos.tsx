import React from 'react';
import { LinksFolder } from '@/officiallinks/LinksFolder';
import { TEXT } from '@/officiallinks/logic';

// Videos (feat_videos): its own folder. Every row is a YouTube video with its channel named, and plays inside the app in
// YouTube's own player (the dashboard list Videos: official links). Never downloaded or hosted here.
export default function Videos() {
  return <LinksFolder list="videos_links" title={TEXT.videosTitle} intro={TEXT.videosIntro} off={TEXT.videosOff} />;
}
