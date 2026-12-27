// Above the text of every reading page, in the same place: the official recordings of what is on it, folded, and one plain
// line when there is no recording at all. The recordings that play in the app itself (the Library's and Sehaj Paath) are in
// the reader's player at the foot of the page. Which are which: src/readaudio/logic.ts.
import React from 'react';
import { Text, View } from 'react-native';
import { ListGroup, ListItem, typo, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { openLink } from '@/links/open';
import { isDeadHere } from '@/links/useWebDead';
import { useOfficialLinks } from '@/officiallinks/hooks';
import { usePaathItems } from '@/paath/hooks';
import { ListenRow } from '@/paath/components';
import { tr } from '@/paath/logic';
import { Fold } from '@/reader/Fold';
import { linksFor, type Place } from './logic';
import { rat } from './text';

export function Recordings({ place, plays, known }: { place: Place; plays: number; known: boolean }) {
  const t = useTheme();
  const lang = useAppLang();
  const { on } = useContent();
  // Paath audio rows the owner approved for this bani, then the rows of our Paath list that name it.
  const { items: approved } = usePaathItems(place.baniId || -1);
  const { rows, state } = useOfficialLinks('paath_links');
  const { ids, whole } = linksFor(place);
  const links = whole && (plays || approved.length) ? [] : ids.flatMap((id) => rows.find((r) => r.id === id && !isDeadHere(r.url)) ?? []);
  // Said once, and only when every place has answered and none has a recording of this very text.
  const none = (on('paath_audio') || on('bani_audio_fix')) && known && state !== 'loading' && !plays && !approved.length && (!links.length || whole);
  if (!none && !approved.length && !links.length) return null;
  const note = place.baniId ? tr('baniNoAudioYet', lang) : rat('none', lang);
  const small = (s: string) => <Text style={[typo('small', s), { color: t.sub }]}>{s}</Text>;
  return (
    <View>
      {none ? <View style={{ paddingVertical: 8 }}>{small(note)}</View> : null}
      {approved.length || links.length ? (
        // With a recording in the player at the foot, these are the others: called so, or the page has two "Listen".
        <Fold label={whole ? rat('wholeFold', lang) : `${plays ? rat('more', lang) : tr('listenTitle', lang)} (${approved.length + links.length})`}>
          <View style={{ gap: 8, marginBottom: 16 }}>
            {approved.map((x) => <ListenRow key={x.id} item={x} lang={lang} />)}
            {links.length ? (
              <>
                {small(rat(whole ? 'whole' : 'pages', lang))}
                <ListGroup>
                  {links.map((r) => <ListItem key={r.id} label={r.title} detail={r.group} icon="musical-notes" onPress={() => openLink(r.url, { title: r.title, source: r.credit })} />)}
                </ListGroup>
              </>
            ) : null}
            {small(tr('linksOnly', lang))}
          </View>
        </Fold>
      ) : null}
    </View>
  );
}
