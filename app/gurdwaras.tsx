import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, ScrollView, Text, View } from 'react-native';
import { Cols, Button, Card, H, ListGroup, ListItem, P, Pill, Row, gridColumn, type, typo, useTheme } from '@/ui';
import { EmptySearch } from '@/art';
import { StateNote, SearchField } from '@/page/parts';
import { DEFAULT_RADIUS, FinderError, LOCATION_NOTICE, MINE, Origin, Place, RADII, SEARCH_LIMIT_MS, errorText, mapName, noLocationNote, savedLabel, shownName, waitText } from '@/gurdwaras/logic';
import { checkedNear, historicNear, sameTown, toChecked, townOf, withoutChecked } from '@/gurdwaras/checked';
import { SAY, findNear, findTown } from '@/gurdwaras/find';
import { cityOf, didYouMean, suggest } from '../backend/gurdwaracities.js';
import { locate, locationPermission, openAreaMap, useSavedResults } from '@/gurdwaras/hooks';
import { mapKinds } from '@/gurdwaras/maps';
import { OsmCredit, PlaceCard } from '@/gurdwaras/PlaceCard';
import { API_URL, useContent } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { FLAG, toHistoric } from '@/review/logic';
import { ScopedBox, useScoped } from '@/search/Scoped';
import { TEXT_OF } from '@/search/scopes';
import { FeatureGate } from '@/page/WayOn';

// town: the ways the searched town is written, for the lists that name a town; empty for the person's own area.
type Search = { origin: Origin; label: string; town: string[] };
const NO_PLACES: Place[] = [];
// Searching the results finds a Gurdwara by the name shown and by the name on the map.
const placeText = (p: Place) => TEXT_OF.place({ ...p, name: `${shownName(p.name)} ${mapName(p.name)}` });

// Behind feat_gurdwaras, like its tiles: an address, a saved item or a reminder cannot open it while it is off.
export default function GurdwarasGated() {
  return <FeatureGate flag="gurdwaras" title="Gurdwaras"><Gurdwaras /></FeatureGate>;
}

function Gurdwaras() {
  const t = useTheme();
  const { on, content } = useContent();
  const ct = useChrome();
  const [saved, save] = useSavedResults();
  const [radiusKm, setRadiusKm] = useState(DEFAULT_RADIUS);
  // Where the last search was centred. Kept in memory for this visit only, never saved.
  const search = useRef<Search | null>(null);
  // The last search asked for (a place and radius, or a city), so a failed or cancelled one has its own Try again.
  const again = useRef<(() => void) | null>(null);
  const [places, setPlaces] = useState<Place[] | null>(null);
  // The owner's own checked list (src/gurdwaras/checked.ts) for this search: shown even when the map does not answer.
  const [checked, setChecked] = useState<Place[]>(NO_PLACES);
  const [historic, setHistoric] = useState<Place[]>(NO_PLACES);
  const [shownFor, setShownFor] = useState<{ km: number; label: string } | null>(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [explain, setExplain] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const [cityNote, setCityNote] = useState('');
  const [blocked, setBlocked] = useState(false);
  const [city, setCity] = useState('');
  const [meant, setMeant] = useState<string[]>([]);
  const own = useMemo(() => toChecked(content.city_gurdwaras), [content.city_gurdwaras]);

  // While a search runs: the seconds so far, and after 5 seconds a way to stop it. `job` marks which search is current,
  // so an answer that arrives after Cancel is ignored.
  const job = useRef<AbortController | null>(null);
  const [secs, setSecs] = useState(0);
  // When the current search's clock started. `startClock` gives the moment it must be over by (SEARCH_LIMIT_MS on).
  const [since, setSince] = useState(0);
  const startClock = () => { const at = Date.now(); setSince(at); setSecs(0); return at + SEARCH_LIMIT_MS; };
  useEffect(() => {
    if (!busy) { setSecs(0); return; }
    const h = setInterval(() => setSecs(Math.max(0, Math.floor((Date.now() - since) / 1000))), 1000);
    return () => clearInterval(h);
  }, [!busy, since]);
  useEffect(() => () => job.current?.abort(), []);
  // What is being done, and then the answers, stand below the boxes: on a phone the page moves there by itself.
  const scroller = useRef<ScrollView>(null);
  const answersAt = useRef(0);
  const toAnswers = () => { setTimeout(() => scroller.current?.scrollTo({ y: Math.max(0, answersAt.current - 72), animated: true }), 60); };
  const newJob = () => { job.current?.abort(); return (job.current = new AbortController()); };
  const cancel = () => { job.current?.abort(); setBusy(''); setError(errorText('cancelled')); };

  // `deadline`: when the whole search must be over, counted from the tap (finding the location or the city
  // included), so "up to a minute" on the screen holds.
  const run = async (s: Search, km: number, ctl = newJob(), deadline = startClock()) => {
    if (search.current?.label !== s.label) setPlaces(null); // another place's results are not left standing under this one
    search.current = s;
    again.current = () => run(s, km);
    setBusy(SAY.search); setError(''); setMeant([]);
    toAnswers();
    // At once, before any map answers: the owner's own list and the Historical Gurdwaras of this place.
    setChecked(checkedNear(own, s.origin, km, s.town));
    setHistoric(on(FLAG.historic) ? historicNear(toHistoric(content.historic_gurdwaras), s.origin, km, s.town) : NO_PLACES);
    try {
      const list = await findNear(s.origin, km, { api: API_URL, onStatus: setBusy, signal: ctl.signal, deadline });
      if (ctl.signal.aborted) return;
      setPlaces(list); setShownFor({ km, label: s.label });
      // An empty answer never replaces useful saved results.
      if (list.length) save({ places: list, radiusKm: km, label: s.label, savedAt: Date.now() });
    } catch (e) {
      if (!ctl.signal.aborted) setError(errorText(e instanceof FinderError ? e.kind : 'bad'));
    } finally {
      if (!ctl.signal.aborted) setBusy('');
    }
  };

  const findNearby = async () => {
    if (busy) return; // one search at a time: a second tap while searching does nothing
    setError(''); setCityNote('');
    const perm = await locationPermission();
    if (perm === 'granted') return askAndLocate();
    if (perm === 'blocked') { setBlocked(true); openCity(noLocationNote('blocked')); return; }
    setExplain(true);
  };

  const askAndLocate = async () => {
    setExplain(false); setBusy('Finding your location…'); setError('');
    const ctl = newJob();
    // The clock starts at the tap and again once location is allowed: the system prompt's time does not count.
    let deadline = startClock();
    const r = await locate(() => { deadline = startClock(); });
    if (ctl.signal.aborted) return;
    if (r.ok) return run({ origin: r.origin, label: MINE, town: [] }, radiusKm, ctl, deadline);
    setBusy('');
    if (r.reason === 'denied') setBlocked((await locationPermission()) === 'blocked');
    openCity(noLocationNote(r.reason));
  };

  const openCity = (note = '') => { setExplain(false); setCityOpen(true); setCityNote(note); };

  const searchCity = () => searchTown(city);
  const searchTown = async (typedTown: string) => {
    Keyboard.dismiss();
    if (busy) return;
    const typed = typedTown.trim();
    if (!typed) { setCityNote('Type the name of a city or town first, for example Southall or Amritsar.'); return; }
    setBusy('Looking up the place…'); setError(''); setCityNote(''); setMeant([]);
    again.current = () => searchTown(typed);
    const ctl = newJob();
    const deadline = startClock();
    try {
      const g = await findTown(typed, { api: API_URL, own: townOf(own, typed), signal: ctl.signal });
      if (ctl.signal.aborted) return;
      await run({ origin: { lat: g.lat, lon: g.lon }, label: g.label, town: [typed, g.label, g.label.split(',')[0]] }, radiusKm, ctl, deadline);
    } catch (e) {
      if (ctl.signal.aborted) return;
      setBusy('');
      const kind = e instanceof FinderError ? e.kind : 'bad';
      // Nothing of the last place is left under a town that was not found.
      setPlaces(null); setChecked(NO_PLACES); setHistoric(NO_PLACES); search.current = null;
      setError(errorText(kind));
      if (kind === 'notfound') setMeant(didYouMean(typed).map((c) => c.label));
    }
  };

  const pickRadius = (km: number) => {
    setRadiusKm(km);
    if (search.current && !busy) run(search.current, km);
  };

  // Fresh results from this visit, otherwise the saved ones from last time (not while another place is being searched).
  const showingSaved = places === null && !!saved && !busy;
  const mapList = useMemo(() => (places ? withoutChecked(places, [...checked, ...historic]) : null), [places, checked, historic]);
  const list = mapList ?? (showingSaved ? saved!.places : null);
  const already = checked.length + historic.length;
  const googleFirst = mapKinds(on('gurdwara_google_map'), content.config.gurdwara_map_first)[0] === 'google';
  // While a town is typed: known cities and the owner's own towns that start with it (from the phone, nothing is asked).
  const hints = useMemo(() => {
    const typed = city.trim();
    if (typed.length < 2) return [];
    const mine = [...new Set(own.map((r) => r.city))].filter((c) => !cityOf(c) && c.toLowerCase().startsWith(typed.toLowerCase()));
    return [...mine, ...suggest(typed).map((c) => c.label)].slice(0, 5);
  }, [city, own]);
  const find = useScoped('gurdwaras-near', list ?? NO_PLACES, placeText);

  return (
    <ScrollView ref={scroller} style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[gridColumn, { padding: 20, paddingBottom: 48 }]} keyboardShouldPersistTaps="handled">
      <H>{ct('Gurdwaras near you')}</H>
      <P muted style={{ marginBottom: 16 }}>{ct('Find a Gurdwara nearby, see it on the map or share it with family.')}</P>
      {/* Historical Gurdwaras of India and Pakistan (feat_historic_gurdwaras, waiting for review: backend/review.js), and
          the followed and visited ones (feat_gurdwara_follow): two rows of one card, side by side on a computer. */}
      {on(FLAG.historic) || on('gurdwara_follow') ? (
        <ListGroup>
          {on(FLAG.historic) ? <ListItem icon="business-outline" label={ct('Historical Gurdwaras')} detail={ct('India and Pakistan: their history, search and map')} href={'/historic-gurdwaras' as never} /> : null}
          {on('gurdwara_follow') ? <ListItem icon="bookmark" label={ct('My Gurdwaras')} detail={ct('Followed and visited, kept on this phone')} href={'/my-gurdwaras' as never} /> : null}
        </ListGroup>
      ) : null}

      <Text style={[typo('label', ct('Search within')), { color: t.ink, marginBottom: 8 }]}>{ct('Search within')}</Text>
      <Row style={{ marginBottom: 16 }}>
        {RADII.map((km) => (
          <Pill key={km} label={ct('{km} km', { km })} active={radiusKm === km} onPress={() => pickRadius(km)} accessibilityLabel={ct('Search within {km} kilometres', { km })} />
        ))}
      </Row>

      {explain ? (
        <Card tone="sand">
          <Text style={[typo('heading', ct('Use your approximate location?')), { color: t.ink }]}>{ct('Use your approximate location?')}</Text>
          <P style={{ marginTop: 6 }}>{ct(LOCATION_NOTICE)}</P>
          <View style={{ gap: 8, marginTop: 12 }}>
            <Button title={ct('Continue')} tone="accent" icon="location" onPress={askAndLocate} />
            <Button title={ct('Type a city instead')} tone="ghost" onPress={() => openCity()} />
          </View>
        </Card>
      ) : (
        <View style={{ gap: 8, marginBottom: 12 }}>
          <Button title={ct('Find nearby')} icon="location" onPress={findNearby} disabled={!!busy} />
          {!cityOpen ? <Button title={ct('Search by city')} tone="ghost" icon="search" onPress={() => openCity()} /> : null}
        </View>
      )}

      {cityOpen ? (
        <View style={{ marginBottom: 12 }}>
          {cityNote ? <P style={{ marginBottom: 10 }}>{ct(cityNote)}</P> : null}
          <SearchField value={city} onChangeText={setCity} onSubmitEditing={searchCity} placeholder={ct('City or town, e.g. Southall')} accessibilityLabel={ct('City or town')} autoFocus={!!cityNote} />
          {hints.length && !busy && !(hints.length === 1 && sameTown(hints[0], city)) ? (
            <Row style={{ marginTop: 10 }}>
              {hints.map((h) => <Pill key={h} label={h} onPress={() => { setCity(h); searchTown(h); }} accessibilityLabel={ct('Search in {place}', { place: h })} />)}
            </Row>
          ) : null}
          <View style={{ gap: 8, marginTop: 10 }}>
            <Button title={ct('Search')} onPress={searchCity} disabled={!!busy} />
            {/* Written steps, not a button: the app never opens another app, Settings included (30 Nov 2026). */}
            {blocked ? <Text style={[typo('small', ct('To allow location later: open your phone\'s Settings, find Sangat Saathi, tap Location (or Permissions) and allow it.')), { color: t.sub }]}>{ct('To allow location later: open your phone\'s Settings, find Sangat Saathi, tap Location (or Permissions) and allow it.')}</Text> : null}
          </View>
        </View>
      ) : null}

      <View onLayout={(e) => { answersAt.current = e.nativeEvent.layout.y; }} />
      {busy ? (
        <View style={{ paddingVertical: 12, gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <ActivityIndicator color={t.icon} />
            <View style={{ flex: 1 }}>
              <View accessibilityLiveRegion="polite"><P muted>{ct(busy)}</P></View>
              <Text style={[typo('small', waitText(secs, ct)), { color: t.sub }]}>{waitText(secs, ct)}</Text>
              {already ? <P muted>{ct('What we already know is shown below meanwhile.')}</P> : null}
            </View>
          </View>
          {secs >= 5 ? <Button title={ct('Cancel search')} tone="ghost" icon="close" onPress={cancel} /> : null}
        </View>
      ) : null}

      {error ? (
        <Card tone="sand" accessibilityLabel={ct(error)}>
          <P>{ct(error)}</P>
          {meant.length ? (
            <View style={{ marginTop: 10, gap: 8 }}>
              <P>{ct('Did you mean:')}</P>
              <Row>{meant.map((m) => <Pill key={m} label={m} onPress={() => { setCity(m); searchTown(m); }} accessibilityLabel={ct('Search in {place}', { place: m })} />)}</Row>
            </View>
          ) : null}
          {showingSaved ? <P muted style={{ marginTop: 6 }}>{ct('Your saved results are shown below.')}</P> : null}
          {/* The same search again (the place or city and radius last asked for), right where the message is. */}
          {again.current && !busy ? <Button title={ct('Try again')} tone="ghost" icon="refresh" onPress={() => { again.current?.(); }} style={{ marginTop: 10 }} /> : null}
        </Card>
      ) : null}

      {/* The searched area on Google's or OpenStreetMap's own map (app/gurdwara-map.tsx). */}
      {!busy && search.current && (places || already) ? (
        <Button title={ct(googleFirst ? 'See this area on the Google map' : 'See this area on the map')} icon="map-outline" tone="ghost" style={{ marginBottom: 8 }}
          onPress={() => { const s = search.current; if (s) openAreaMap(s.origin, s.town.length ? s.label : ''); }} />
      ) : null}

      {checked.length ? (
        <View style={{ marginTop: 8 }}>
          <Text accessibilityRole="header" style={[typo('label', ct('Checked by us')), { color: t.sub }]}>{ct('Checked by us')}</Text>
          <Cols gap={12}>
          {checked.map((p) => <PlaceCard key={p.id} p={p} about={search.current?.label === MINE} />)}
          </Cols>
        </View>
      ) : null}

      {historic.length ? (
        <View style={{ marginTop: 8 }}>
          <Text accessibilityRole="header" style={[typo('label', ct('Historical Gurdwaras')), { color: t.sub }]}>{ct('Historical Gurdwaras')}</Text>
          <Cols gap={12}>
          {historic.map((p) => <PlaceCard key={p.id} p={p} about={search.current?.label === MINE} />)}
          </Cols>
        </View>
      ) : null}

      {list && (list.length || !already) ? (
        <View style={{ marginTop: 8 }}>
          {showingSaved && saved ? (
            <Card tone="mint">
              <Text style={[typo('label', savedLabel(saved, undefined, ct)), { color: t.ink }]}>{savedLabel(saved, undefined, ct)}</Text>
              <P muted style={{ marginTop: 2 }}>{ct('Distances are from where you searched then. Search again for up-to-date results.')}</P>
            </Card>
          ) : (
            <Text style={[typo('label', ct('Gurdwaras')), { color: t.sub, marginBottom: 10 }]}>
              {list.length === 1 ? ct('1 Gurdwara') : ct('{n} Gurdwaras', { n: list.length })} {shownFor ? ct('within {km} km of {label}', { km: shownFor.km, label: shownFor.label === 'your location' ? ct('your location') : shownFor.label }) : ''}
            </Text>
          )}
          {find.on && list.length ? <ScopedBox scope="gurdwaras" query={find.query} setQuery={find.setQuery} count={find.active ? find.shown.length : null} /> : null}
          <Cols gap={12}>
          {find.shown.map((p) => <PlaceCard key={p.id} p={p} about={(showingSaved ? saved?.label : shownFor?.label) === MINE} />)}
          </Cols>
          {!list.length ? (
            <StateNote art={EmptySearch} body={showingSaved ? ct('No Gurdwaras found in your last search on OpenStreetMap.') : ct('No Gurdwaras found within {km} km of {label} on OpenStreetMap.', { km: shownFor?.km ?? radiusKm, label: shownFor?.label === 'your location' ? ct('your location') : shownFor?.label ?? '' })}>
              {radiusKm < 30 && !showingSaved ? <Button title={ct('Search within 30 km')} tone="ghost" onPress={() => pickRadius(30)} /> : null}
            </StateNote>
          ) : null}
          <P muted style={{ marginTop: 4, fontSize: 13 }}>{ct('Missing a Gurdwara? Anyone can add it on openstreetmap.org.')}</P>
        </View>
      ) : null}

      <OsmCredit />
    </ScrollView>
  );
}
