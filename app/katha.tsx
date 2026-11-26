import React from 'react';
import { LinksFolder } from '@/officiallinks/LinksFolder';
import { TEXT } from '@/officiallinks/logic';

// Katha (feat_katha, off by default): its own folder. Katha collections, Browse by orator (every katha vaachak of the
// official artist indexes, each opening that orator's own page) and Kirtan with katha, from SikhNet Play and
// SikhLive.com, with credit (the dashboard list Katha: official links). Nothing is downloaded or stored here.
export default function Katha() {
  return <LinksFolder list="katha_links" title={TEXT.kathaTitle} intro={TEXT.kathaIntro} off={TEXT.kathaOff} />;
}
