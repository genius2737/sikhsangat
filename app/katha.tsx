import React from 'react';
import { View } from 'react-native';
import { LinksFolder } from '@/officiallinks/LinksFolder';
import { TEXT } from '@/officiallinks/logic';
import { ListGroup, ListItem } from '@/ui';
import { useContent } from '@/content';
import { OwnRecordings } from '@/ownrecordings/OwnRecordings';
import { useChrome } from '@/chrome/useChrome';

// Katha (feat_katha, on by default): its own folder. Katha collections, Browse by orator (every katha vaachak of the
// official artist indexes, each opening that orator's own page) and Kirtan with katha, from SikhNet Play and
// SikhLive.com, with credit (the dashboard list Katha: official links). Nothing is downloaded or stored here.
// The owner's own katha recordings (src/ownrecordings) stand above the links, by orator and series.
// First, while it is on (feat_vyakhya), Vyakhya: the same katha arranged by bani and Ang. More has one tile for the two
// (JOINED in src/more/sections.ts).
export default function Katha() {
  const { on } = useContent();
  const ct = useChrome();
  const vyakhya = on('vyakhya') ? (
    <View style={{ marginBottom: 16 }}>
      <ListGroup>
        <ListItem icon="headset-outline" label={ct('Vyakhya')} detail={ct('Katha of each bani and Ang')} href="/vyakhya" />
      </ListGroup>
    </View>
  ) : null;
  return <LinksFolder list="katha_links" title={TEXT.kathaTitle} intro={TEXT.kathaIntro} off={TEXT.kathaOff} top={<>{vyakhya}<OwnRecordings kind="katha" title="Our own katha recordings" /></>} />;
}
