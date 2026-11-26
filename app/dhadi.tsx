import React from 'react';
import { LinksFolder } from '@/officiallinks/LinksFolder';
import { TEXT } from '@/officiallinks/logic';

// Dhadi Vaar and SikhSong (feat_dhadi, off by default): one folder with these two sections. Every dhadi jatha and
// kavishar with their vaar pages, and the SikhSong artists, as links to the official pages with credit (the dashboard
// list Dhadi Vaar and SikhSong: official links). Nothing is downloaded or hosted here.
export default function Dhadi() {
  return <LinksFolder list="dhadi_links" title={TEXT.dhadiTitle} intro={TEXT.dhadiIntro} off={TEXT.dhadiOff} />;
}
