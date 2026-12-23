import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, ScrollView, Text, View } from 'react-native';
import { Button, Card, H, ListGroup, ListItem, P, Pill, Row, type, useTheme } from '@/ui';
import { EmptySearch } from '@/art';
import { StateNote, SearchField } from '@/page/parts';
import { DEFAULT_RADIUS, FinderError, LOCATION_NOTICE, Origin, Place, RADII, SEARCH_LIMIT_MS, errorText, findGurdwaras, geocodeCity, savedLabel, waitText } from '@/gurdwaras/logic';
import { locate, locationPermission, useSavedResults } from '@/gurdwaras/hooks';
import { OsmCredit, PlaceCard } from '@/gurdwaras/PlaceCard';
import { useContent } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { FLAG } from '@/review/logic';
import { ScopedBox, useScoped } from '@/search/Scoped';
import { TEXT_OF } from '@/search/scopes';
import { FeatureGate } from '@/page/WayOn';

type Search = { origin: Origin; label: string };
const NO_PLACES: Place[] = [];

// Behind feat_gurdwaras, like its tiles: an address, a saved item or a reminder cannot open it while it is off.
export default function GurdwarasGated() {
  return <FeatureGate flag="gurdwaras" title="Gurdwaras"><Gurdwaras /></FeatureGate>;
}

function Gurdwaras() {
  const t = useTheme();
  const { on } = useContent();
  const ct = useChrome();
  const [saved, save] = useSavedResults();
  const [radiusKm, setRadiusKm] = useState(DEFAULT_RADIUS);
  // Where the last search was centred. Kept in memory for this visit only, never saved.
  const search = useRef<Search | null>(null);
  // The last search asked for (a place and radius, or a city), so a failed or cancelled one has its own Try again.
  const again = useRef<(() => void) | null>(null);
  const [places, setPlaces] = useState<Place[] | null>(null);
  const [shownFor, setShownFor] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [explain, setExplain] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const [cityNote, setCityNote] = useState('');
  const [blocked, setBlocked] = useState(false);
  const [city, setCity] = useState('');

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
  const newJob = () => { job.current?.abort(); return (job.current = new AbortController()); };
  const cancel = () => { job.current?.abort(); setBusy(''); setError(errorText('cancelled')); };

  // `deadline`: when the whole search must be over, counted from the tap (finding the location or the city
  // included), so "up to a minute" on the screen holds.
  const run = async (s: Search, km: number, ctl = newJob(), deadline = startClock()) => {
    search.current = s;
    again.current = () => run(s, km);
    setBusy('Searching OpenStreetMap…'); setError('');
    try {
      const list = await findGurdwaras(s.origin, km, { onStatus: setBusy, signal: ctl.signal, deadline });
      if (ctl.signal.aborted) return;
      setPlaces(list); setShownFor(`within ${km} km of ${s.label}`);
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
    if (perm === 'blocked') { setBlocked(true); openCity('Location is turned off for Sangat Saathi. You can type a city instead, or allow location in Settings.'); return; }
    setExplain(true);
  };

  const askAndLocate = async () => {
    setExplain(false); setBusy('Finding your location…'); setError('');
    const ctl = newJob();
    // The clock starts at the tap and again once location is allowed: the system prompt's time does not count.
    let deadline = startClock();
    const r = await locate(() => { deadline = startClock(); });
    if (ctl.signal.aborted) return;
    if (r.ok) return run({ origin: r.origin, label: 'your location' }, radiusKm, ctl, deadline);
    setBusy('');
    if (r.reason === 'denied') { setBlocked((await locationPermission()) === 'blocked'); openCity('No problem. Type a city or town and we will search there.'); }
    else if (r.reason === 'off') openCity('Location services are switched off on this phone. Turn them on, or type a city instead.');
    else openCity("We couldn't get your location just now. Try again outside or near a window, or type a city instead.");
  };

  const openCity = (note = '') => { setExplain(false); setCityOpen(true); setCityNote(note); };

  const searchCity = async () => {
    Keyboard.dismiss();
    if (busy) return;
    if (!city.trim()) { setCityNote('Type the name of a city or town first, for example Southall or Amritsar.'); return; }
    setBusy('Looking up the place…'); setError('');
    again.current = searchCity;
    const ctl = newJob();
    const deadline = startClock();
    try {
      const g = await geocodeCity(city, { signal: ctl.signal });
      if (ctl.signal.aborted) return;
      await run({ origin: { lat: g.lat, lon: g.lon }, label: g.label }, radiusKm, ctl, deadline);
    } catch (e) {
      if (ctl.signal.aborted) return;
      setBusy('');
      setError(errorText(e instanceof FinderError ? e.kind : 'bad'));
    }
  };

  const pickRadius = (km: number) => {
    setRadiusKm(km);
    if (search.current && !busy) run(search.current, km);
  };

  // Fresh results from this visit, otherwise the saved ones from last time.
  const showingSaved = places === null && !!saved;
  const list = places ?? saved?.places ?? null;
  const find = useScoped('gurdwaras-near', list ?? NO_PLACES, TEXT_OF.place);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
      <H>Gurdwaras near you</H>
      <P muted style={{ marginBottom: 16 }}>Find a Gurdwara nearby, see it on the map or share it with family.</P>
      {/* Historical Gurdwaras of India and Pakistan (feat_historic_gurdwaras, waiting for review: backend/review.js). */}
      {on(FLAG.historic) ? (
        <ListGroup>
          <ListItem icon="business-outline" label="Historical Gurdwaras" detail="India and Pakistan: their history, search and map" href={'/historic-gurdwaras' as never} />
        </ListGroup>
      ) : null}

      {on('gurdwara_follow') ? (
        <ListGroup>
          <ListItem icon="bookmark" label={ct('My Gurdwaras')} detail={ct('Followed and visited, kept on this phone')} href={'/my-gurdwaras' as never} />
        </ListGroup>
      ) : null}

      <Text style={[type.label, { color: t.ink, marginBottom: 8 }]}>Search within</Text>
      <Row style={{ marginBottom: 16 }}>
        {RADII.map((km) => (
          <Pill key={km} label={`${km} km`} active={radiusKm === km} onPress={() => pickRadius(km)} accessibilityLabel={`Search within ${km} kilometres`} />
        ))}
      </Row>

      {explain ? (
        <Card tone="sand">
          <Text style={[type.heading, { color: t.ink }]}>Use your location?</Text>
          <P style={{ marginTop: 6 }}>{LOCATION_NOTICE}</P>
          <View style={{ gap: 8, marginTop: 12 }}>
            <Button title="Continue" tone="accent" icon="location" onPress={askAndLocate} />
            <Button title="Type a city instead" tone="ghost" onPress={() => openCity()} />
          </View>
        </Card>
      ) : (
        <View style={{ gap: 8, marginBottom: 12 }}>
          <Button title="Find nearby" icon="location" onPress={findNearby} disabled={!!busy} />
          {!cityOpen ? <Button title="Search by city" tone="ghost" icon="search" onPress={() => openCity()} /> : null}
        </View>
      )}

      {cityOpen ? (
        <View style={{ marginBottom: 12 }}>
          {cityNote ? <P style={{ marginBottom: 10 }}>{cityNote}</P> : null}
          <SearchField value={city} onChangeText={setCity} onSubmitEditing={searchCity} placeholder="City or town, e.g. Southall" accessibilityLabel="City or town" autoFocus={!!cityNote} />
          <View style={{ gap: 8, marginTop: 10 }}>
            <Button title="Search" onPress={searchCity} disabled={!!busy} />
            {/* Written steps, not a button: the app never opens another app, Settings included (30 Nov 2026). */}
            {blocked ? <Text style={[type.small, { color: t.sub }]}>To allow location later: open your phone's Settings, find Sangat Saathi, tap Location (or Permissions) and allow it.</Text> : null}
          </View>
        </View>
      ) : null}

      {busy ? (
        <View style={{ paddingVertical: 12, gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <ActivityIndicator color={t.icon} />
            <View style={{ flex: 1 }}>
              <View accessibilityLiveRegion="polite"><P muted>{busy}</P></View>
              <Text style={[type.small, { color: t.sub }]}>{waitText(secs)}</Text>
            </View>
          </View>
          {secs >= 5 ? <Button title="Cancel search" tone="ghost" icon="close" onPress={cancel} /> : null}
        </View>
      ) : null}

      {error ? (
        <Card tone="sand" accessibilityLabel={error}>
          <P>{error}</P>
          {saved && places === null ? <P muted style={{ marginTop: 6 }}>Your saved results are shown below.</P> : null}
          {/* The same search again (the place or city and radius last asked for), right where the message is. */}
          {again.current && !busy ? <Button title="Try again" tone="ghost" icon="refresh" onPress={() => { again.current?.(); }} style={{ marginTop: 10 }} /> : null}
        </Card>
      ) : null}

      {list ? (
        <View style={{ marginTop: 8 }}>
          {showingSaved && saved ? (
            <Card tone="mint">
              <Text style={[type.label, { color: t.ink }]}>{savedLabel(saved)}</Text>
              <P muted style={{ marginTop: 2 }}>Distances are from where you searched then. Search again for up-to-date results.</P>
            </Card>
          ) : (
            <Text style={[type.label, { color: t.sub, marginBottom: 10 }]}>
              {list.length === 1 ? '1 Gurdwara' : `${list.length} Gurdwaras`} {shownFor}
            </Text>
          )}
          {find.on && list.length ? <ScopedBox scope="gurdwaras" query={find.query} setQuery={find.setQuery} count={find.active ? find.shown.length : null} /> : null}
          {find.shown.map((p) => <PlaceCard key={p.id} p={p} />)}
          {!list.length ? (
            <StateNote art={EmptySearch} body={`No Gurdwaras found ${showingSaved ? 'in your last search' : shownFor} on OpenStreetMap.`}>
              {radiusKm < 30 && !showingSaved ? <Button title="Search within 30 km" tone="ghost" onPress={() => pickRadius(30)} /> : null}
            </StateNote>
          ) : null}
          <P muted style={{ marginTop: 4, fontSize: 13 }}>Missing a Gurdwara? Anyone can add it on openstreetmap.org.</P>
        </View>
      ) : null}

      <OsmCredit />
    </ScrollView>
  );
}
