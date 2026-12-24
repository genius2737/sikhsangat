import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, ScrollView, Text, View } from 'react-native';
import { Button, Card, H, ListGroup, ListItem, P, Pill, Row, column, type, typo, useTheme } from '@/ui';
import { EmptySearch } from '@/art';
import { StateNote, SearchField } from '@/page/parts';
import { DEFAULT_RADIUS, FinderError, LOCATION_NOTICE, Origin, Place, RADII, SEARCH_LIMIT_MS, errorText, findGurdwaras, geocodeCity, mapName, noLocationNote, savedLabel, shownName, waitText } from '@/gurdwaras/logic';
import { checkedNear, toChecked, withoutChecked } from '@/gurdwaras/checked';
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
  const [shownFor, setShownFor] = useState<{ km: number; label: string } | null>(null);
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
    setChecked(checkedNear(toChecked(content.city_gurdwaras), s.origin, km, s.label === 'your location' ? '' : s.label));
    try {
      const list = await findGurdwaras(s.origin, km, { onStatus: setBusy, signal: ctl.signal, deadline });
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
    if (r.ok) return run({ origin: r.origin, label: 'your location' }, radiusKm, ctl, deadline);
    setBusy('');
    if (r.reason === 'denied') setBlocked((await locationPermission()) === 'blocked');
    openCity(noLocationNote(r.reason));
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
  const list = places ? withoutChecked(places, checked) : saved?.places ?? null;
  const find = useScoped('gurdwaras-near', list ?? NO_PLACES, placeText);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20, paddingBottom: 48 }]} keyboardShouldPersistTaps="handled">
      <H>{ct('Gurdwaras near you')}</H>
      <P muted style={{ marginBottom: 16 }}>{ct('Find a Gurdwara nearby, see it on the map or share it with family.')}</P>
      {/* Historical Gurdwaras of India and Pakistan (feat_historic_gurdwaras, waiting for review: backend/review.js). */}
      {on(FLAG.historic) ? (
        <ListGroup>
          <ListItem icon="business-outline" label={ct('Historical Gurdwaras')} detail={ct('India and Pakistan: their history, search and map')} href={'/historic-gurdwaras' as never} />
        </ListGroup>
      ) : null}

      {on('gurdwara_follow') ? (
        <ListGroup>
          <ListItem icon="bookmark" label={ct('My Gurdwaras')} detail={ct('Followed and visited, kept on this phone')} href={'/my-gurdwaras' as never} />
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
          <Text style={[typo('heading', ct('Use your location?')), { color: t.ink }]}>{ct('Use your location?')}</Text>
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
          <View style={{ gap: 8, marginTop: 10 }}>
            <Button title={ct('Search')} onPress={searchCity} disabled={!!busy} />
            {/* Written steps, not a button: the app never opens another app, Settings included (30 Nov 2026). */}
            {blocked ? <Text style={[typo('small', ct('To allow location later: open your phone\'s Settings, find Sangat Saathi, tap Location (or Permissions) and allow it.')), { color: t.sub }]}>{ct('To allow location later: open your phone\'s Settings, find Sangat Saathi, tap Location (or Permissions) and allow it.')}</Text> : null}
          </View>
        </View>
      ) : null}

      {busy ? (
        <View style={{ paddingVertical: 12, gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <ActivityIndicator color={t.icon} />
            <View style={{ flex: 1 }}>
              <View accessibilityLiveRegion="polite"><P muted>{ct(busy)}</P></View>
              <Text style={[typo('small', waitText(secs, ct)), { color: t.sub }]}>{waitText(secs, ct)}</Text>
            </View>
          </View>
          {secs >= 5 ? <Button title={ct('Cancel search')} tone="ghost" icon="close" onPress={cancel} /> : null}
        </View>
      ) : null}

      {error ? (
        <Card tone="sand" accessibilityLabel={ct(error)}>
          <P>{ct(error)}</P>
          {saved && places === null ? <P muted style={{ marginTop: 6 }}>{ct('Your saved results are shown below.')}</P> : null}
          {/* The same search again (the place or city and radius last asked for), right where the message is. */}
          {again.current && !busy ? <Button title={ct('Try again')} tone="ghost" icon="refresh" onPress={() => { again.current?.(); }} style={{ marginTop: 10 }} /> : null}
        </Card>
      ) : null}

      {checked.length ? (
        <View style={{ marginTop: 8 }}>
          <Text accessibilityRole="header" style={[typo('label', ct('Checked by us')), { color: t.sub }]}>{ct('Checked by us')}</Text>
          {checked.map((p) => <PlaceCard key={p.id} p={p} />)}
        </View>
      ) : null}

      {list && (list.length || !checked.length) ? (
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
          {find.shown.map((p) => <PlaceCard key={p.id} p={p} />)}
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
