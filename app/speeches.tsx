import React from 'react';
import { LinksFolder } from '@/officiallinks/LinksFolder';
import { TEXT } from '@/officiallinks/logic';

// Speeches (feat_speeches, off by default): its own folder, SikhLive.com audio and video speeches by speaker, as links to
// the official pages with credit (the dashboard list Speeches: official links). Nothing is downloaded or hosted here.
export default function Speeches() {
  return <LinksFolder list="speeches_links" title={TEXT.speechesTitle} intro={TEXT.speechesIntro} off={TEXT.speechesOff} />;
}
