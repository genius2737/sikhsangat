import React, { useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, H, MIN_TOUCH, P, Pill, Row, fonts, radius, type, useTheme } from '@/ui';
import { DEFAULT_RADIUS, FinderError, Origin, Place, RADII, errorText, findGurdwaras, geocodeCity, savedLabel } from '@/gurdwaras/logic';
import { locate, locationPermission, openAppSettings, useSavedResults } from '@/gurdwaras/hooks';
import { OsmCredit, PlaceCard } from '@/gurdwaras/PlaceCard';

type Search = { origin: Origin; label: string };

export default function Gurdwaras() {
  const t = useTheme();
  const [saved, save] = useSavedResults();
  const [radiusKm, setRadiusKm] = useState(DEFAULT_RADIUS);
  // Where the last search was centred. Kept in memory for this visit only, never saved.
  const search = useRef<Search | null>(null);
  const [places, setPlaces] = useState<Place[] | null>(null);
  const [shownFor, setShownFor] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [explain, setExplain] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const [cityNote, setCityNote] = useState('');
  const [blocked, setBlocked] = useState(false);
  const [city, setCity] = useState('');

  const run = async (s: Search, km: number) => {
    search.current = s;
    setBusy('Searching OpenStreetMap…'); setError('');
    try {
      const list = await findGurdwaras(s.origin, km, { onStatus: setBusy });
      setPlaces(list); setShownFor(`within ${km} km of ${s.label}`);
      // An empty answer never replaces useful saved results.
      if (list.length) save({ places: list, radiusKm: km, label: s.label, savedAt: Date.now() });
    } catch (e) {
      setError(errorText(e instanceof FinderError ? e.kind : 'bad'));
    } finally {
      setBusy('');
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
    const r = await locate();
    if (r.ok) return run({ origin: r.origin, label: 'your location' }, radiusKm);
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
    try {
      const g = await geocodeCity(city);
      await run({ origin: { lat: g.lat, lon: g.lon }, label: g.label }, radiusKm);
    } catch (e) {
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

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
      <H>Gurdwaras near you</H>
      <P muted style={{ marginBottom: 16 }}>Find a Gurdwara nearby, get directions or share it with family.</P>

      <Text style={[type.overline, { color: t.sub, marginBottom: 8 }]}>SEARCH WITHIN</Text>
      <Row style={{ marginBottom: 16 }}>
        {RADII.map((km) => (
          <Pill key={km} label={`${km} km`} active={radiusKm === km} onPress={() => pickRadius(km)} accessibilityLabel={`Search within ${km} kilometres`} />
        ))}
      </Row>

      {explain ? (
        <Card tone="sand">
          <Text style={[type.heading, { color: t.ink }]}>Use your location?</Text>
          <P style={{ marginTop: 6 }}>
            To find Gurdwaras near you, your phone will ask to share your location. It is used only for this search: a rounded area
            (about 100 m) is sent to OpenStreetMap's servers, and your location is not saved.
          </P>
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
        <Card>
          {cityNote ? <P style={{ marginBottom: 10 }}>{cityNote}</P> : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: MIN_TOUCH + 4, paddingLeft: 14, borderRadius: radius.chip, borderWidth: 1, borderColor: t.line, backgroundColor: t.bg }}>
            <Ionicons name="search" size={18} color={t.icon} />
            <TextInput
              value={city}
              onChangeText={setCity}
              onSubmitEditing={searchCity}
              placeholder="City or town, e.g. Southall"
              placeholderTextColor={t.sub}
              accessibilityLabel="City or town"
              returnKeyType="search"
              autoCorrect={false}
              autoFocus={!!cityNote}
              style={{ flex: 1, fontFamily: fonts.body, fontSize: 16, color: t.ink, paddingVertical: 10 }}
            />
          </View>
          <View style={{ gap: 8, marginTop: 10 }}>
            <Button title="Search" onPress={searchCity} disabled={!!busy} />
            {blocked ? <Button title="Open Settings" tone="ghost" icon="settings-outline" onPress={openAppSettings} /> : null}
          </View>
        </Card>
      ) : null}

      {busy ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 }} accessibilityLiveRegion="polite">
          <ActivityIndicator color={t.icon} />
          <P muted>{busy}</P>
        </View>
      ) : null}

      {error ? (
        <Card tone="sand" accessibilityLabel={error}>
          <P>{error}</P>
          {saved && places === null ? <P muted style={{ marginTop: 6 }}>Your saved results are shown below.</P> : null}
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
          {list.map((p) => <PlaceCard key={p.id} p={p} />)}
          {!list.length ? (
            <Card>
              <P>No Gurdwaras found {showingSaved ? 'in your last search' : shownFor} on OpenStreetMap.</P>
              {radiusKm < 30 && !showingSaved ? <Button title="Search within 30 km" tone="ghost" style={{ marginTop: 10 }} onPress={() => pickRadius(30)} /> : null}
            </Card>
          ) : null}
          <P muted style={{ marginTop: 4, fontSize: 13 }}>Missing a Gurdwara? Anyone can add it on openstreetmap.org.</P>
        </View>
      ) : null}

      <OsmCredit />
    </ScrollView>
  );
}
