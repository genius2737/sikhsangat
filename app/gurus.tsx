import React, { useMemo } from 'react';
import { AppLanguage } from '@/page/AppLanguage';
import { Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Cols, ListGroup, ListItem, P, Screen, type, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { useGurus } from '@/gurus/hooks';
import { guruNumber } from '@/gurus/logic';
import { ID, arrange, useMoreTree } from '@/structure/more';
import { LifeBar, TimelineStrip } from '@/gurus/Timeline';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { useContent } from '@/content';
import { TEXT as LINKS } from '@/officiallinks/logic';
import { EntryRow } from '@/page/parts';
import { ScopedBox, useScoped } from '@/search/Scoped';
import { TEXT_OF } from '@/search/scopes';
import { FeatureGate } from '@/page/WayOn';
import { GuruListCard, TimelineCard } from '@/gurus/GuruCards';
import { GURUS_LAYOUT_FLAG } from '@/gurus/cards';
import { GuruSeat, useGuruPictures } from '@/gurus/GuruPortrait';

// Behind feat_gurus, like its tiles: an address, a saved item or a reminder cannot open it while it is off.
export default function GurusGated() {
  return <FeatureGate flag="gurus" title="The Gurus"><Gurus /></FeatureGate>;
}

function Gurus() {
  const t = useTheme();
  const ct = useChrome();
  // feat_admin_tree_more: without the Gurus hidden in the App structure editor. Each keeps his own number (1 to 10).
  const every = useGurus();
  const more = useMoreTree();
  const gurus = useMemo(() => arrange(more, 's:gurus', every, (g) => ID.guru(g.id)), [more, every]);
  const { on } = useContent();
  const scoped = useScoped('gurus', gurus, TEXT_OF.guru);
  const cards = on(GURUS_LAYOUT_FLAG);
  // Each Guru's approved painting stands where his number stood, with the number under it (src/gurus/GuruPortrait.tsx).
  const pictureOf = useGuruPictures();
  const small = (n: number) => <Text style={[type.small, { color: t.sub, textAlign: 'center', marginTop: 2 }]}>{n}</Text>;
  return (
    <Screen grid>
      <Stack.Screen options={{ title: ct('The Ten Gurus') }} />
      <AppLanguage />
      <Text style={[typo('body', ct('Ten lives, one light, passed from Guru to Guru.')), { color: t.sub, textAlign: 'center', marginBottom: 12 }]}>{ct('Ten lives, one light, passed from Guru to Guru.')}</Text>
      {/* feat_gurus_layout (off by default): the Gurus in one raised card first, then the timeline in a card with its key. */}
      {!gurus.length ? null : cards ? (
        <View>
          {scoped.on ? <ScopedBox scope="gurus" query={scoped.query} setQuery={scoped.setQuery} count={scoped.active ? scoped.shown.length : null} /> : null}
          <GuruListCard gurus={scoped.shown} number={(g) => guruNumber(g, every)} seat={(g, n, seat) => <GuruSeat picture={pictureOf(g.id)} number={seat} under={small(n)} />} />
          <View style={{ height: 16 }} />
          <TimelineCard gurus={gurus} legend />
        </View>
      ) : (<>
      <TimelineStrip gurus={gurus} />
      <View style={{ marginTop: 16 }}>
        {scoped.on ? <ScopedBox scope="gurus" query={scoped.query} setQuery={scoped.setQuery} count={scoped.active ? scoped.shown.length : null} /> : null}
        <Cols gap={32}>{scoped.shown.map((g) => { const n = guruNumber(g, every); return (
          <EntryRow key={g.id} label={`${n}. ${ct(g.name)}, ${g.years}. ${g.essence}`} onPress={() => router.push({ pathname: '/guru/[id]', params: { id: g.id } })}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 14 }}>
              <GuruSeat picture={pictureOf(g.id)} under={small(n)} number={<Text style={[type.title, { color: t.icon, width: 32, textAlign: 'center' }]}>{n}</Text>} />
              <View style={{ flex: 1 }}>
                <Text style={[typo('heading', ct(g.name)), { color: t.ink }]}>{ct(g.name)}</Text>
                {g.years ? <Text style={[typo('small', g.years), { color: t.sub }]}>{g.years}</Text> : null}
                {g.essence ? <Text style={[typo('body', g.essence), { color: t.ink, marginTop: 6 }]}>{g.essence}</Text> : null}
                <LifeBar guru={g} />
              </View>
            </View>
          </EntryRow>
        ); })}</Cols>
      </View>
      </>)}
      {gurus.length === 0 ? <P muted style={{ textAlign: 'center', paddingVertical: 32 }}>{ct('No Gurus to show yet.')}</P> : null}
      {/* The rest of Sikh history (the Gurus' family, early Gursikhs, chronology, the Bhagats, Sikh life) is in the Sikh History folder
          (feat_history; app/history.tsx), which opens this screen for the Gurus: one Gurus history, not two. */}
      {on('history') ? (
        <View style={{ marginTop: 24 }}>
          <ListGroup>
            <ListItem icon="library-outline" label={ct(LINKS.historyTitle)} href="/history" />
          </ListGroup>
        </View>
      ) : null}
      <FeedbackLink screen="gurus" />
    </Screen>
  );
}
