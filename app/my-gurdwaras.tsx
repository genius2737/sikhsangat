import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Cols, Button, P, Row, gridColumn, typo, useTheme } from '@/ui';
import { EmptySearch } from '@/art';
import { Icon } from '@/art/Icon';
import { StateNote } from '@/page/parts';
import { HomeButton } from '@/page/WayOn';
import { useContent } from '@/content';
import { useChrome, useChromeLang, dateLocale } from '@/chrome/useChrome';
import { Mine, asPlace, followedList, visitText, visitedList } from '@/gurdwaras/mine';
import { HISTORIC_ID, cardNames } from '@/gurdwaras/checked';
import { placeIn } from '@/review/names';
import { directionsUrl, mapName } from '@/gurdwaras/logic';
import { useMyGurdwaras } from '@/gurdwaras/mineHooks';
import { openMap, sharePlace } from '@/gurdwaras/hooks';
import { confirmAction } from '@/ask';
import { isDeadHere } from '@/links/useWebDead';
import { Action } from '@/gurdwaras/Action';
import { askUnmark } from '@/gurdwaras/PlaceCard';

// My Gurdwaras (feat_gurdwara_follow): the places followed and the places visited, with the visit date. Kept on this
// phone only, so it opens and works with no connection (the map link is the one thing that needs it).
function Item({ m, kind }: { m: Mine; kind: 'followed' | 'visited' }) {
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  const mine = useMyGurdwaras();
  const { on } = useContent();
  const route = on('gurdwara_details') && (on('gurdwara_google_map') || !isDeadHere(directionsUrl(m)));
  const p = asPlace(m);
  const [name, alt] = cardNames(m, lang, ct), onMap = mapName(m.name);
  const address = m.id.startsWith(HISTORIC_ID) ? placeIn(ct, m.address) : m.address; // as on the card it was followed from
  const visit = m.visitedOn ? ct('Visited on {date}', { date: visitText(m.visitedOn, dateLocale(lang)) }) : '';
  return (
    <View style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: t.line }}>
      <Text style={[typo('heading', name), { color: t.ink }]}>{name}</Text>
      {alt ? <Text style={[typo('small', alt), { color: t.sub }]}>{alt}</Text> : null}
      {onMap ? <Text style={[typo('small', ct('Name on the map: {name}', { name: onMap })), { color: t.sub }]}>{ct('Name on the map: {name}', { name: onMap })}</Text> : null}
      {address ? (
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start', marginTop: 6 }}>
          <Icon name="location-outline" size={18} color={t.icon} />
          <Text selectable style={[typo('body', address), { color: t.sub, flex: 1 }]}>{address}</Text>
        </View>
      ) : null}
      {visit ? <Text style={[typo('body', visit), { color: t.ink, marginTop: 6 }]}>{visit}</Text> : null}
      <Row style={{ flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        {route ? <Action main icon="navigate-outline" label={ct('Directions')} a11y={ct('Directions to {name}, inside the app', { name })} onPress={() => openMap(p, true)} /> : null}
        <Action icon="map-outline" label={ct('Map')} a11y={ct('{name} on the map, inside the app', { name })} onPress={() => openMap(p)} />
        <Action icon="share-outline" label={ct('Share')} a11y={ct('Share {name}', { name })} onPress={() => sharePlace(p, ct)} />
        {kind === 'followed'
          ? <Action icon="bookmark-filled" label={ct('Unfollow')} a11y={ct('Unfollow {name}', { name })} onPress={() => confirmAction(ct('Unfollow'), ct('Take {name} off this list?', { name }), ct('Unfollow'), () => mine.unfollow(m.id), { destructive: true, cancelText: ct('Cancel') })} />
          : <Action icon="close" label={ct('Unmark visited')} a11y={ct('Unmark {name} as visited', { name })} onPress={() => askUnmark(name, visitText(m.visitedOn, dateLocale(lang)), ct, () => mine.unmarkVisited(m.id))} />}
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
      <P muted style={{ marginBottom: 8 }}>{ct('The Gurdwaras you follow or have visited. The list is kept on this phone and opens without the internet too.')}</P>
      {!on('gurdwara_follow') ? (
        <StateNote art={EmptySearch} body={ct('My Gurdwaras is not switched on.')}><HomeButton /></StateNote>
      ) : !ready ? null : !list.length ? (
        <StateNote art={EmptySearch} body={ct('Nothing here yet. Find a Gurdwara, press More on it, then Follow or Mark visited.')}>{find}</StateNote>
      ) : (
        <>
          {head(ct('Following'), followed.length)}
          {followed.length ? <Cols>{followed.map((m) => <Item key={m.id} m={m} kind="followed" />)}</Cols> : <P muted>{ct('You are not following any Gurdwara yet.')}</P>}
          {head(ct('Visited'), visited.length)}
          {visited.length ? <Cols>{visited.map((m) => <Item key={m.id} m={m} kind="visited" />)}</Cols> : <P muted>{ct('You have not marked any Gurdwara as visited yet.')}</P>}
          <View style={{ marginTop: 20 }}>{find}</View>
        </>
      )}
    </ScrollView>
  );
}
