import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Button, Card, P, Pill, Row, column, typo, useTheme } from '@/ui';
import { EmptySearch } from '@/art';
import { StateNote, SearchField } from '@/page/parts';
import { FeatureGate } from '@/page/WayOn';
import { useContent } from '@/content';
import { useChrome, useHeaderTitle } from '@/chrome/useChrome';
import { FLAG } from '@/review/logic';
import { openLink } from '@/links/open';
import { isDeadHere } from '@/links/useWebDead';
import OfficialEmbed from '@/listen/OfficialEmbed';
import GoogleMap from '@/gurdwaras/GoogleMap';
import { OsmCredit } from '@/gurdwaras/PlaceCard';
import { directionsUrl, noLocationNote, type Origin } from '@/gurdwaras/logic';
import { locate, locationPermission, useGoogleNote } from '@/gurdwaras/hooks';
import { googleFor, googleWay, mapKinds, osmFor, takeWayPress, targetOf, type By, type MapKind, type Target } from '@/gurdwaras/maps';

// The map of a Gurdwara, or of the Gurdwaras of an area (owner, 25 Dec 2026): Google's own map and OpenStreetMap's, one tap
// apart, and directions, all inside the app. Google's map is Google's own keyless frame (backend/mediaresolve.js): nothing
// is read from it, and it is asked for only after the person has read once what Google receives.
export default function GurdwaraMapGated() {
  const { on } = useContent();
  return on(FLAG.historic) ? <GurdwaraMap /> : <FeatureGate flag="gurdwaras" title="Gurdwara map"><GurdwaraMap /></FeatureGate>;
}

const NAME: Record<MapKind, string> = { google: 'Google map', openstreetmap: 'OpenStreetMap' };
const WAYS: [By, string][] = [['d', 'By car'], ['w', 'On foot'], ['r', 'Bus and train']];

function GurdwaraMap() {
  const t = useTheme();
  const ct = useChrome();
  const tr = useHeaderTitle();
  const params = useLocalSearchParams();
  // Read once: the person's own area is in memory only, and a new search must not move a map that is already open.
  const [target] = useState<Target | null>(() => targetOf(params));
  if (!target) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20 }]}>
        <Stack.Screen options={{ title: tr('Gurdwara map') }} />
        <StateNote art={EmptySearch} body={ct('No place was given for the map. Choose a Gurdwara first.')}>
          <Button title={ct('Find a Gurdwara')} icon="location" onPress={() => router.replace('/gurdwaras')} />
        </StateNote>
      </ScrollView>
    );
  }
  return <Maps target={target} way={params.do === 'way'} />;
}

function Maps({ target, way }: { target: Target; way: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  const tr = useHeaderTitle();
  const { on, content } = useContent();
  const { height, width } = useWindowDimensions();
  const kinds = mapKinds(on('gurdwara_google_map'), content.config.gurdwara_map_first);
  // Directions are drawn by Google's map; OpenStreetMap has them on its own page, which the phone app can show.
  const osmWay = target.kind === 'place' && !isDeadHere(directionsUrl(target));
  const canWay = target.kind === 'place' && (kinds.includes('google') || osmWay);
  const [doWay, setDoWay] = useState(way && canWay);
  const [picked, setPicked] = useState<MapKind | null>(null);
  const kind: MapKind = picked && kinds.includes(picked) ? picked : doWay && kinds.includes('google') ? 'google' : kinds[0];
  const [read, setRead] = useGoogleNote();

  const [from, setFrom] = useState('');
  const [by, setBy] = useState<By>('d');
  const [route, setRoute] = useState<{ url: string; from: string; mine: boolean } | null>(null);
  const [choosing, setChoosing] = useState(false); // the start is being changed while a way is shown
  const start = useRef<string | Origin | null>(null);
  const [note, setNote] = useState('');
  const [finding, setFinding] = useState(false);
  const draw = (o: string | Origin | null, how: By) => {
    if (o === null || target.kind !== 'place') return;
    start.current = o;
    const url = googleWay(o, target, how);
    if (failed || url !== route?.url) { setFailed(false); setLoading(true); } // the same map again does not say "loaded" twice
    setNote(url ? '' : ct('Type where you start, or choose From where I am.'));
    setRoute(url ? { url, from: typeof o === 'string' ? o : '', mine: typeof o !== 'string' } : null);
    if (url) setChoosing(false);
  };
  const typed = () => { Keyboard.dismiss(); if (from.trim()) draw(from.trim(), by); else setNote(ct('Type where you start, or choose From where I am.')); };
  const here = async () => {
    setFinding(true); setNote('');
    const r = await locate();
    setFinding(false);
    if (r.ok) draw(r.origin, by); else setNote(ct(r.reason === 'denied' ? 'No problem. Type where you start instead.' : noLocationNote(r.reason)));
  };

  // Location allowed earlier: the way from there shows by itself, once, after a press on Directions (here, or on the page before).
  // Opened from an address or after a reload nobody has asked, so nothing is read: the person says where they start.
  const [pressed] = useState(takeWayPress);
  const asked = useRef(way && pressed);
  const began = useRef(false);
  useEffect(() => {
    if (!asked.current || began.current || !doWay || !read || !kinds.includes('google')) return;
    began.current = true;
    locationPermission().then((p) => { if (p === 'granted' && start.current === null) here(); });
  }, [doWay, read]); // eslint-disable-line react-hooks/exhaustive-deps

  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);
  const [loading, setLoading] = useState(true);
  // A press on the map that is already open changes nothing: it would not load again, and the "loading" sign would stay on it.
  const pick = (k: MapKind) => { if (k === kind && !failed) return; setPicked(k); setFailed(false); setLoading(true); };
  const turn = (w: boolean) => { if (w === doWay) return; setDoWay(w); if (w) { asked.current = true; setPicked(null); } setFailed(false); setLoading(true); };
  const mapHeight = Math.round(Math.max(300, Math.min(640, height - (doWay ? 360 : 300))));

  const place = target.kind === 'place' ? (target.name && ct(target.name)) || ct('Gurdwara map') : target.kind === 'near' ? ct('Gurdwaras near {place}', { place: target.label }) : ct('Gurdwaras near you');
  const title = doWay ? ct('Directions to {name}', { name: place }) : place;
  const googleUrl = doWay ? route?.url ?? '' : googleFor(target);

  const osm = (
    <View testID="osm-map">
      <OfficialEmbed key={`osm#${tries}`} url={osmFor(target)} title={title} height={mapHeight} label={ct('{site} map: {title}', { site: 'OpenStreetMap', title })} onFailed={() => { if (kind === 'openstreetmap') setFailed(true); }} />
    </View>
  );
  // Which map, under the map itself: most people never need the other one.
  const which = kinds.length > 1 && read !== false ? (
    <View style={{ gap: 8 }}>
      <Text style={[typo('label', ct('Which map')), { color: t.sub }]}>{ct('Which map')}</Text>
      <Row>
        {kinds.map((k) => <Pill key={k} label={k === 'google' ? ct(NAME.google) : NAME.openstreetmap} active={kind === k} onPress={() => pick(k)} accessibilityLabel={ct('Show {what}', { what: k === 'google' ? ct(NAME.google) : NAME.openstreetmap })} />)}
      </Row>
    </View>
  ) : null;
  const small = (text: string) => <Text style={[typo('small', text), { color: t.sub }]}>{text}</Text>;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 16, paddingBottom: 48, gap: 12 }, width >= 1024 && { maxWidth: 960 }]} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: tr('Gurdwara map') }} />
      <Text accessibilityRole="header" style={[typo('heading', title), { color: t.ink }]}>{title}</Text>

      {canWay ? (
        <Row>
          <Pill label={ct('Map')} active={!doWay} onPress={() => turn(false)} />
          <Pill label={ct('Directions')} active={doWay} onPress={() => turn(true)} />
        </Row>
      ) : null}
      {kind === 'google' && read === false ? (
        <Card tone="sand">
          <P>{ct("This is Google's own map. To show it, Google receives this place, your internet (IP) address and, for directions, where you start: near where you are if you have allowed location, or what you type.")}</P>
          <View style={{ gap: 8, marginTop: 12 }}>
            <Button title={ct('Show the Google map')} icon="map-outline" onPress={setRead} />
            {!doWay ? <Button title={ct('Use OpenStreetMap')} tone="ghost" onPress={() => pick('openstreetmap')} /> : null}
          </View>
        </Card>
      ) : null}

      {kind === 'google' && read && doWay ? (
        <View style={{ gap: 10 }}>
          {route ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
              <Text accessibilityLiveRegion="polite" style={[typo('bodyStrong', title), { color: t.ink, flexGrow: 1, flexShrink: 1 }]}>{ct('From: {place}', { place: route.mine ? ct('your location') : route.from })}</Text>
              {choosing ? null : <Button title={ct('Change the start')} tone="ghost" onPress={() => setChoosing(true)} />}
            </View>
          ) : null}
          {(!route && !finding) || choosing ? (
            <>
              <Text style={[typo('label', ct('Where do you start?')), { color: t.ink }]}>{ct('Where do you start?')}</Text>
              <Button title={ct('From where I am')} icon="location" tone={from.trim() ? 'ghost' : 'primary'} onPress={here} disabled={finding} />
              <SearchField value={from} onChangeText={setFrom} onSubmitEditing={typed} maxLength={100} placeholder={ct('Or type a town, street or station')} accessibilityLabel={ct('Where do you start?')} />
              {from.trim() ? <Button title={ct('Show the way')} icon="navigate-outline" onPress={typed} disabled={finding} /> : null}
            </>
          ) : null}
          {finding ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><ActivityIndicator color={t.icon} /><P muted>{ct('Finding your location…')}</P></View> : null}
          {note ? <View accessibilityLiveRegion="polite"><P>{note}</P></View> : null}
          {route ? (
            <Row>
              {WAYS.map(([k, label]) => <Pill key={k} label={ct(label)} active={by === k} onPress={() => { setBy(k); draw(start.current, k); }} />)}
            </Row>
          ) : null}
        </View>
      ) : null}

      {kind === 'google' && read && googleUrl ? (
        failed ? (
          <View style={{ gap: 10 }} accessibilityLiveRegion="polite">
            <P>{ct(doWay ? "Google's map did not load here, so the way cannot be shown just now. The place is on the OpenStreetMap map below." : "Google's map did not load here. The OpenStreetMap map is shown below.")}</P>
            <Button title={ct('Try again')} icon="refresh" tone="ghost" onPress={() => { setFailed(false); setLoading(true); setTries((n) => n + 1); }} />
            {osm}
          </View>
        ) : (
          <View>
            <GoogleMap key={`${googleUrl}#${tries}`} url={googleUrl} title={ct('{site} map: {title}', { site: 'Google', title })} height={mapHeight} onLoaded={() => setLoading(false)} onFailed={() => setFailed(true)} />
            {loading ? <ActivityIndicator pointerEvents="none" color={t.icon} accessibilityLabel={ct('Loading')} style={{ position: 'absolute', top: 24, alignSelf: 'center' }} /> : null}
          </View>
        )
      ) : null}

      {kind === 'openstreetmap' ? (
        failed ? (
          <View style={{ gap: 10 }} accessibilityLiveRegion="polite">
            <P>{ct("{site}'s map did not load here. Check the connection and try again.", { site: 'OpenStreetMap' })}</P>
            <Button title={ct('Try again')} icon="refresh" tone="ghost" onPress={() => { setFailed(false); setTries((n) => n + 1); }} />
          </View>
        ) : osm
      ) : null}
      {kind === 'openstreetmap' && target.kind !== 'place' ? small(ct('This map shows the area. The Gurdwaras found there are in the list on the page before.')) : null}
      {kind === 'openstreetmap' && doWay && target.kind === 'place' ? (
        osmWay ? <Button title={ct('Directions on OpenStreetMap')} icon="navigate-outline" tone="ghost" onPress={() => openLink(directionsUrl(target), { title, source: 'OpenStreetMap' })} />
          : small(ct('Directions are on the Google map: choose it below.'))
      ) : null}

      {which}
      {kind === 'google' && read && googleUrl && !failed ? small(ct("Google's own map, inside Sangat Saathi. If it stays empty, choose OpenStreetMap.")) : null}
      {kind === 'google' && read && doWay ? small(ct('From where I am starts near you, within about 1 to 2 km. For the way from your door, type your street or town. Google receives the start and the Gurdwara. We do not keep it.')) : null}
      {kind === 'openstreetmap' || failed ? <OsmCredit /> : null}
    </ScrollView>
  );
}
