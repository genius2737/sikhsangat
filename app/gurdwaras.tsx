import React, { useState } from 'react';
import { Linking, Text } from 'react-native';
import * as Location from 'expo-location';
import { Button, Card, H, P, Screen, type, useTheme } from '@/ui';

type Place = { id: number; name: string; lat: number; lon: number; km: number };
const dist = (a: number, b: number, c: number, d: number) => {
  const r = Math.PI / 180, x = (c - a) * r, y = (d - b) * r;
  const h = Math.sin(x / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(y / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};

export default function Gurdwaras() {
  const t = useTheme();
  const [places, setPlaces] = useState<Place[] | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const find = async () => {
    setBusy(true); setMsg('');
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (!perm.granted) { setMsg('Location permission is needed to find nearby Gurdwaras.'); return; }
      const { coords } = await Location.getCurrentPositionAsync({});
      const q = `[out:json][timeout:25];nwr(around:15000,${coords.latitude},${coords.longitude})["amenity"="place_of_worship"]["religion"="sikh"];out center 40;`;
      const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
      const j = await r.json();
      const list: Place[] = (j.elements || []).map((e: any) => {
        const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
        return { id: e.id, name: e.tags?.name || 'Gurdwara', lat, lon, km: dist(coords.latitude, coords.longitude, lat, lon) };
      }).filter((p: Place) => p.lat != null).sort((a: Place, b: Place) => a.km - b.km);
      setPlaces(list);
      if (!list.length) setMsg('None found within 15 km (map data comes from OpenStreetMap contributors).');
    } catch { setMsg('Could not search right now. Please try again.'); } finally { setBusy(false); }
  };

  return (
    <Screen>
      <H>Gurdwaras near you</H>
      <Button title={busy ? 'Searching…' : 'Find nearby'} onPress={find} />
      {msg ? <P muted style={{ marginTop: 12 }}>{msg}</P> : null}
      <P style={{ height: 12 }}>{''}</P>
      {places?.map((p) => (
        <Card key={p.id} onPress={() => Linking.openURL(`https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=17/${p.lat}/${p.lon}`)}>
          <Text style={[type.heading, { color: t.ink }]}>{p.name}</Text>
          <P muted>{p.km.toFixed(1)} km away · tap to open map</P>
        </Card>
      ))}
      {places?.length ? <P muted style={{ fontSize: 12 }}>© OpenStreetMap contributors</P> : null}
    </Screen>
  );
}
