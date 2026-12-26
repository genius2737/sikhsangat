import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Cols, Button, H, P, Row, gridColumn, radius, MIN_TOUCH, type, typo, useTheme } from '@/ui';
import { EmptySearch } from '@/art';
import { Icon } from '@/art/Icon';
import { StateNote } from '@/page/parts';
import { HomeButton } from '@/page/WayOn';
import { useContent } from '@/content';
import { useChrome, useChromeLang, dateLocale } from '@/chrome/useChrome';
import { Mine, asPlace, followedList, visitText, visitedList } from '@/gurdwaras/mine';
import { mapName, shownName } from '@/gurdwaras/logic';
import { useMyGurdwaras } from '@/gurdwaras/mineHooks';
import { openMap, sharePlace } from '@/gurdwaras/hooks';
import { mapKinds } from '@/gurdwaras/maps';
import { OsmCredit } from '@/gurdwaras/PlaceCard';

// My Gurdwaras (feat_gurdwara_follow): the places followed and the places visited, with the visit date. Kept on this
// phone only, so it opens and works with no connection (the map link is the one thing that needs it).
function Btn({ icon, label, a11y, onPress }: { icon: React.ComponentProps<typeof Icon>['name']; label: string; a11y: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y}
      style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 16, borderRadius: radius.control, borderWidth: 1, borderColor: t.line, flexDirection: 'row', alignItems: 'center', gap: 6 }, pressed && { opacity: 0.7 }]}>
      <Icon name={icon} size={18} color={t.icon} />
      <Text style={[typo('label', label), { color: t.ink }]}>{label}</Text>
    </Pressable>
  );
}

function Item({ m, kind }: { m: Mine; kind: 'followed' | 'visited' }) {
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  const mine = useMyGurdwaras();
  const { on, content } = useContent();
  const googleFirst = mapKinds(on('gurdwara_google_map'), content.config.gurdwara_map_first)[0] === 'google';
  const p = asPlace(m);
  const name = shownName(m.name), onMap = mapName(m.name), alt = shownName(m.altName);
  const visit = m.visitedOn ? ct('Visited on {date}', { date: visitText(m.visitedOn, dateLocale(lang)) }) : '';
  return (
    <View style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: t.line }}>
      <Text style={[typo('heading', name), { color: t.ink }]}>{name}</Text>
      {alt && alt !== name ? <Text style={[typo('small', alt), { color: t.sub }]}>{alt}</Text> : null}
      {onMap ? <Text style={[typo('small', ct('Name on the map: {name}', { name: onMap })), { color: t.sub }]}>{ct('Name on the map: {name}', { name: onMap })}</Text> : null}
      {m.address ? (
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start', marginTop: 6 }}>
          <Icon name="location-outline" size={18} color={t.icon} />
          <Text selectable style={[typo('body', m.address), { color: t.sub, flex: 1 }]}>{m.address}</Text>
        </View>
      ) : null}
      {visit ? <Text style={[typo('body', visit), { color: t.ink, marginTop: 6 }]}>{visit}</Text> : null}
      <Row style={{ flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        <Btn icon="map-outline" label={ct(googleFirst ? 'Google map' : 'Map')} a11y={ct('{name} on the map, inside the app', { name })} onPress={() => openMap(p)} />
        <Btn icon="share-outline" label={ct('Share')} a11y={ct('Share {name}', { name })} onPress={() => sharePlace(p, ct)} />
        {kind === 'followed'
          ? <Btn icon="bookmark-filled" label={ct('Unfollow')} a11y={ct('Unfollow {name}', { name })} onPress={() => mine.unfollow(m.id)} />
          : <Btn icon="close" label={ct('Unmark visited')} a11y={ct('Unmark {name} as visited', { name })} onPress={() => mine.unmarkVisited(m.id)} />}
      </Row>
    </View>
  );
}

export default function MyGurdwaras() {
  const t = useTheme();
  const ct = useChrome();
  const { on } = useContent();
  const { list, ready } = useMyGurdwaras();
  const followed = followedList(list), visited = visitedList(list);
  // The way to add one (critique M53): the Gurdwara finder, while it is switched on.
  const find = on('gurdwaras') ? <Button title={ct('Find a Gurdwara')} icon="location" onPress={() => router.push('/gurdwaras')} /> : null;
  const head = (text: string, n: number) => <Text accessibilityRole="header" style={[typo('label', text), { color: t.sub, marginTop: 16, marginBottom: 2 }]}>{`${text} (${n})`}</Text>;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[gridColumn, { padding: 20, paddingBottom: 48 }]}>
      <H>{ct('My Gurdwaras')}</H>
      <P muted style={{ marginBottom: 8 }}>{ct('Gurdwaras you follow or have visited. Kept on this phone only, so they work with no connection.')}</P>
      {!on('gurdwara_follow') ? (
        <StateNote art={EmptySearch} body={ct('My Gurdwaras is not switched on.')}><HomeButton /></StateNote>
      ) : !ready ? null : !list.length ? (
        <StateNote art={EmptySearch} body={ct('Nothing here yet. In Gurdwaras near you, tap Follow or Mark visited on a Gurdwara.')}>{find}</StateNote>
      ) : (
        <>
          {head(ct('Following'), followed.length)}
          {followed.length ? <Cols>{followed.map((m) => <Item key={m.id} m={m} kind="followed" />)}</Cols> : <P muted>{ct('You are not following any Gurdwara yet.')}</P>}
          {head(ct('Visited'), visited.length)}
          {visited.length ? <Cols>{visited.map((m) => <Item key={m.id} m={m} kind="visited" />)}</Cols> : <P muted>{ct('You have not marked any Gurdwara as visited yet.')}</P>}
          <View style={{ marginTop: 20 }}>{find}</View>
          <OsmCredit />
        </>
      )}
    </ScrollView>
  );
}
