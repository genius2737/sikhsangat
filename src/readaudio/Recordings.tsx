// Above the text of every reading page, in the same place: the official recordings of what is on it, folded, and one plain
// line when there is no recording at all. The recordings that play in the app itself (the Library's and Sehaj Paath) are in
// the reader's player at the foot of the page. Which are which: src/readaudio/logic.ts.
import React from 'react';
import { Text, View } from 'react-native';
import { ListGroup, ListItem, typo, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { useSaid } from '@/chrome/useChrome';
import { openLink } from '@/links/open';
import { isDeadHere } from '@/links/useWebDead';
import { useOfficialLinks } from '@/officiallinks/hooks';
import { usePaathItems } from '@/paath/hooks';
import { ListenRow } from '@/paath/components';
import { tr } from '@/paath/logic';
import { Fold } from '@/reader/Fold';
import { asksGranth, granthFor, readsMore } from './granth';
import { useGranthAudio } from './granthHooks';
import { GranthRow } from './GranthRow';
import { linksFor, type Place } from './logic';
import { WithSave } from '@/favourites/FavSheet';
import { useRowName } from '@/officiallinks/useRowName';
import { saveLink } from '@/favourites/recordings';
import { rat } from './text';

export function Recordings({ place, plays, known }: { place: Place; plays: number; known: boolean }) {
  const t = useTheme();
  const lang = useAppLang();
  const named = useRowName(), say = useSaid();
  const { on } = useContent();
  // Paath audio rows the owner approved for this bani, then the rows of our Paath list that name it.
  const { items: ofBani } = usePaathItems(place.baniId || -1);
  // Then the approved recordings of this very Vaar, page or work (./granth.ts).
  const granth = useGranthAudio(asksGranth(place));
  const ofPage = granthFor(granth.items, place);
  const approved = [...ofBani, ...ofPage];
  const { rows, state } = useOfficialLinks('paath_links');
  const { ids, whole } = linksFor(place);
  const links = whole && (plays || approved.length) ? [] : ids.flatMap((id) => rows.find((r) => r.id === id && !isDeadHere(r.url)) ?? []);
  // Said once, and only when every place has answered and none has a recording of this very text.
  const none = (on('paath_audio') || on('bani_audio_fix')) && known && state !== 'loading' && !plays && !approved.length && (!links.length || whole) && granth.state === 'ready';
  if (!none && !approved.length && !links.length) return null;
  const note = place.baniId ? tr('baniNoAudioYet', lang) : rat('none', lang);
  const small = (s: string) => <Text style={[typo('small', s), { color: t.sub }]}>{s}</Text>;
  return (
    <View>
      {none ? <View style={{ paddingVertical: 8 }}>{small(note)}</View> : null}
      {approved.length || links.length ? (
        // With a recording in the player at the foot, these are the others: called so, or the page has two "Listen".
        <Fold label={whole && links.length ? rat('wholeFold', lang) : `${plays ? rat('more', lang) : tr('listenTitle', lang)} (${approved.length + links.length})`}>
          <View style={{ gap: 8, marginBottom: 16 }}>
            {ofBani.map((x) => <ListenRow key={x.id} item={x} lang={lang} />)}
            {ofPage.map((x) => <GranthRow key={x.id} item={x} lang={lang} />)}
            {ofPage.some((x) => readsMore(x, place)) ? small(rat('readsMore', lang)) : null}
            {links.length ? (
              <>
                {small(rat(whole ? 'whole' : 'pages', lang))}
                <ListGroup>
                  {links.map((r) => <WithSave key={r.id} name={named(r.title)} item={saveLink(r.url, r.title, r.group || r.site)}><ListItem label={named(r.title)} detail={say(r.group)} icon="musical-notes" onPress={() => openLink(r.url, { title: named(r.title), kept: r.title, source: r.credit })} /></WithSave>)}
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
