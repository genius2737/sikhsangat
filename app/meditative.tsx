import React from 'react';
import { LinksFolder } from '@/officiallinks/LinksFolder';
import { TEXT } from '@/officiallinks/logic';

// Meditative Gurbani (feat_meditative; owner, 29 Dec 2026): calm simran and shabads in folders (the dashboard list Meditative Gurbani:
// recordings). A YouTube row plays on this page in YouTube's own player, which stays in sight: its sound alone is never taken.
// The folders "sound only" are the owner's own recordings, in the app's own player; the server sends only those it holds.
export default function Meditative() {
  return <LinksFolder list="meditative_links" title={TEXT.meditativeTitle} intro={TEXT.meditativeIntro} off={TEXT.meditativeOff} />;
}
