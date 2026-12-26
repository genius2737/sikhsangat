import React, { useEffect, useRef, useState } from 'react';
import * as Clipboard from 'expo-clipboard';
import { AccessibilityInfo, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { MIN_TOUCH, type, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { LANGAR_SERVED, Place, type Tr, aboutKm, directionsUrl, formatKm, hoursIn, mapName, shownName } from './logic';
import { openMap, sharePlace } from './hooks';
import { HISTORIC_ID, cardNames } from './checked';
import { confirmAction } from '@/ask';
import { placeIn } from '@/review/names';
import { openLink } from '@/links/open';
import { useContent } from '@/content';
import { isDeadHere } from '@/links/useWebDead';
import { useChrome, useChromeLang, useSaid, dateLocale } from '@/chrome/useChrome';
import { Action } from './Action';
import { useMyGurdwaras } from './mineHooks';
import { isFollowed, visitDay, visitText } from './mine';

// One Gurdwara. What people come for stands on the card: the name, how far, the address, the timings in plain words, langar and
// the phone number (feat_gurdwara_details), each only when the map has it (langar is never assumed). Directions is the main
// button and Map is beside it; both open our Gurdwara map screen (app/gurdwara-map.tsx), inside the app (owner rule 30 Nov 2026:
// nothing sends the person to another app). On the website, with the Google map switched off, there are no directions to show and
// that button is left out. The rest (history, share, follow, visited, the website) is under More. The phone number is text to
// read and copy: the app never opens the dialler. No photo: no licensed picture source is approved.
function Facts({ p }: { p: Place }) {
  const t = useTheme();
  const ct = useChrome();
  const hours = p.hours ? hoursIn(p.hours, ct) : '';
  const say = useSaid();
  const langar = p.langar === LANGAR_SERVED ? ct(LANGAR_SERVED) : say(p.langar ?? '');
  if (!hours && !p.langar) return null;
  return (
    <View style={{ marginTop: 8, gap: 4 }}>
      {hours ? (
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }} accessible accessibilityLabel={`${ct('Timings')}: ${hours}`}>
          <Icon name="time-outline" size={18} color={t.icon} />
          <Text style={[typo('body', hours), { color: t.ink, flex: 1 }]}>{hours}</Text>
        </View>
      ) : null}
      {p.langar ? (
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
          <Icon name="people-outline" size={18} color={t.icon} />
          <Text style={[typo('body', langar), { color: t.ink, flex: 1 }]}>{langar}</Text>
        </View>
      ) : null}
      {hours ? <Text style={[typo('small', ct('Please check the timings with the Gurdwara.')), { color: t.sub }]}>{ct('Please check the timings with the Gurdwara.')}</Text> : null}
    </View>
  );
}

// The phone number: text that can be selected, and a Copy button. Copying works the
// same on the phone and the website (expo-clipboard); if a browser refuses, the person is told to select the number.
function PhoneNumber({ p }: { p: Place }) {
  const t = useTheme();
  const ct = useChrome();
  const [copied, setCopied] = useState<'' | 'ok' | 'failed'>('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const copy = async () => {
    let ok = false;
    try { ok = (await Clipboard.setStringAsync(p.phone ?? '')) !== false; } catch { ok = false; }
    setCopied(ok ? 'ok' : 'failed');
    if (ok) AccessibilityInfo.announceForAccessibility?.(ct('Number copied'));
    if (timer.current) clearTimeout(timer.current);
    if (ok) timer.current = setTimeout(() => setCopied(''), 2000);
  };
  const row = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8, minHeight: MIN_TOUCH };
  return (
    <View style={{ marginTop: 6 }}>
      <View style={[row, { flexWrap: 'wrap' }]}>
        <View style={[row, { flexShrink: 1 }]} accessible accessibilityLabel={`${ct('Phone')} ${p.phone}`}>
          <Icon name="call-outline" size={18} color={t.icon} />
          <Text selectable style={[type.body, { color: t.ink }]}>{p.phone}</Text>
        </View>
        <Action icon={copied === 'ok' ? 'checkmark' : 'copy-outline'} label={copied === 'ok' ? ct('Number copied') : ct('Copy number')}
          a11y={`${ct('Copy number')} ${p.phone}`} onPress={copy} />
      </View>
      {copied === 'failed' ? (
        <Text accessibilityLiveRegion="polite" style={[typo('small', ct('Could not copy. Select the number to copy it.')), { color: t.sub }]}>{ct('Could not copy. Select the number to copy it.')}</Text>
      ) : null}
    </View>
  );
}

function Website({ p }: { p: Place }) {
  const t = useTheme();
  const ct = useChrome();
  const shown = p.website!.replace(/^https?:\/\/(www\.)?/i, '');
  return (
    <Pressable onPress={() => openLink(p.website!, { title: shownName(p.name), source: ct('Gurdwara website') })} accessibilityRole="link" accessibilityLabel={`${ct('Website')}: ${shownName(p.name)}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: MIN_TOUCH }}>
      <Icon name="globe-outline" size={18} color={t.icon} />
      <Text numberOfLines={1} style={[typo('body', shown), { color: t.ink, textDecorationLine: 'underline', flexShrink: 1 }]}>{shown}</Text>
    </Pressable>
  );
}

// `about`: measured from the person's own approximate place, so the distance says about.
export function PlaceCard({ p, about }: { p: Place; about?: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  const [name, alt] = cardNames(p, lang, ct);
  const onMap = mapName(p.name);
  const { on } = useContent();
  const google = on('gurdwara_google_map');
  const history = p.id.startsWith(HISTORIC_ID) ? p.id.slice(HISTORIC_ID.length) : '';
  const address = history ? placeIn(ct, p.address) : p.address;
  const details = on('gurdwara_details');
  const [open, setOpen] = useState(false);
  const website = p.website && !isDeadHere(p.website) ? p.website : '';
  const contact = details && (!!p.phone || !!website);
  const route = details && (google || !isDeadHere(directionsUrl(p)));
  // Follow and Mark visited (feat_gurdwara_follow): kept on this phone only; see My Gurdwaras.
  const mine = useMyGurdwaras();
  const keep = on('gurdwara_follow');
  const followed = isFollowed(mine.list, p.id);
  const visited = visitDay(mine.list, p.id);
  const said = useSaid();
  const near = aboutKm(p.km);
  const far = about ? ct(near.say, { km: near.km }) : said(formatKm(p.km));
  const visitedLine = visited ? ct('Visited on {date}', { date: visitText(visited, dateLocale(lang)) }) : '';
  const keptLine = [visitedLine, followed || visited ? ct('Kept in My Gurdwaras') : ''].filter(Boolean).join(' · ');
  return (
    <View style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: t.line }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Text style={[typo('heading', name), { color: t.ink }]}>{name}</Text>
          {alt ? <Text style={[typo('small', alt), { color: t.sub }]}>{alt}</Text> : null}
        </View>
        <Text style={[typo('bodyStrong', far), { color: t.ink }]} accessibilityLabel={ct('{distance} away', { distance: far })}>{far}</Text>
      </View>
      {address ? (
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start', marginTop: 6 }} accessible accessibilityLabel={`${ct('Address')}: ${address}`}>
          <Icon name="location-outline" size={18} color={t.icon} />
          <Text selectable style={[typo('body', address), { color: t.sub, flex: 1 }]}>{address}</Text>
        </View>
      ) : null}
      {details ? <Facts p={p} /> : null}
      {contact && p.phone ? <PhoneNumber p={p} /> : null}
      {keep && keptLine ? (
        <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 8 }}>
          <Icon name="checkmark-circle" size={18} color={t.icon} />
          <Text style={[typo('body', keptLine), { color: t.ink, flex: 1 }]}>{keptLine}</Text>
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        {route ? <Action main icon="navigate-outline" label={ct('Directions')} a11y={ct('Directions to {name}, inside the app', { name })} onPress={() => openMap(p, true)} /> : null}
        <Action icon="map-outline" label={ct('Map')} a11y={ct('{name} on the map, inside the app', { name })} onPress={() => openMap(p)} />
        <Action icon={open ? 'chevron-up' : 'chevron-down'} open={open} label={open ? ct('Less') : ct('More')} a11y={open ? ct('Show less about {name}', { name }) : ct('Show more about {name}', { name })} onPress={() => setOpen(!open)} />
      </View>
      {open ? (
        <View style={{ marginTop: 12, gap: 8 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {history ? <Action icon="book-outline" label={ct('History')} a11y={ct('The history of {name}', { name })} onPress={() => router.push({ pathname: '/historic-gurdwaras', params: { open: history } } as never)} /> : null}
            {keep ? <Action icon={followed ? 'bookmark-filled' : 'bookmark'} label={followed ? ct('Unfollow') : ct('Follow')} a11y={followed ? ct('Unfollow {name}', { name }) : ct('Follow {name}, kept on this phone', { name })} onPress={() => (followed ? mine.unfollow(p.id) : mine.follow(p))} /> : null}
            {keep ? <Action icon={visited ? 'close' : 'checkmark-circle'} label={visited ? ct('Unmark visited') : ct('Mark visited')} a11y={visited ? ct('Unmark {name} as visited', { name }) : ct('Mark {name} as visited today, kept on this phone', { name })} onPress={() => (visited ? askUnmark(name, visitText(visited, dateLocale(lang)), ct, () => mine.unmarkVisited(p.id)) : mine.markVisited(p))} /> : null}
            <Action icon="share-outline" label={ct('Share')} a11y={ct('Share {name}', { name })} onPress={() => sharePlace(p, ct)} />
          </View>
          {contact && website ? <Website p={{ ...p, website }} /> : null}
          {onMap ? <Text style={[typo('small', ct('Name on the map: {name}', { name: onMap })), { color: t.sub }]}>{ct('Name on the map: {name}', { name: onMap })}</Text> : null}
          {!/^(node|way|relation)\//.test(p.id) ? null : <Text style={[typo('small', ct('Details come from OpenStreetMap.')), { color: t.sub }]}>{ct('Details come from OpenStreetMap.')}</Text>}
        </View>
      ) : null}
    </View>
  );
}

// The day of a visit cannot be brought back by marking it again, so taking it off asks first.
export const askUnmark = (name: string, day: string, ct: Tr, onYes: () => void) =>
  confirmAction(ct('Unmark visited'), ct('Take away the visit to {name} on {date}?', { name, date: day }), ct('Unmark visited'), onYes, { destructive: true, cancelText: ct('Cancel') });

const OSM_COPYRIGHT = 'https://www.openstreetmap.org/copyright';
export function OsmCredit() {
  const t = useTheme();
  const ct = useChrome();
  const credit = ct('Map data ©');
  // On the website OpenStreetMap's copyright page cannot be shown inside the app: the credit stays, without the link.
  if (isDeadHere(OSM_COPYRIGHT)) return <Text style={[typo('small', credit), { color: t.sub, textAlign: 'center', paddingVertical: 12 }]}>{credit} OpenStreetMap contributors</Text>;
  return (
    <Pressable
      onPress={() => openLink(OSM_COPYRIGHT, { source: 'OpenStreetMap' })}
      accessibilityRole="link"
      style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}
    >
      <Text style={[typo('small', credit), { color: t.sub, textAlign: 'center' }]}>
        {credit} <Text style={{ textDecorationLine: 'underline' }}>OpenStreetMap contributors</Text>
      </Text>
    </Pressable>
  );
}
