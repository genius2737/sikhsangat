// Paath audio: the approved recordings of the Vaaran and the Granths, one folded list for each (nothing shows while there are none).
import React from 'react';
import { View } from 'react-native';
import { ListGroup, SectionTitle } from '@/ui';
import { useContent } from '@/content';
import { Fold } from '@/reader/Fold';
import { SOURCES } from '@/sources/logic';
import type { Lang } from '@/paath/logic';
import { granthGroups, type GranthItem } from './granth';
import { GranthRow } from './GranthRow';
import { rat } from './text';

export function GranthList({ items, lang }: { items: readonly GranthItem[]; lang: Lang }) {
  const { on } = useContent();
  if (!items.length) return null;
  return (
    <View>
      <SectionTitle title={rat('granthsTitle', lang)} mark="paath-audio" />
      {granthGroups(items).map((g) => (
        <Fold key={g.group} label={`${g.group === 'bani' ? rat('otherBanis', lang) : SOURCES[g.group][lang]} (${g.items.length})`}>
          <ListGroup>{g.items.map((x) => <GranthRow key={x.id} item={x} lang={lang} read={g.group === 'bani' || on('sources')} />)}</ListGroup>
        </Fold>
      ))}
    </View>
  );
}
