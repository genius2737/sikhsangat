// The owner's own recordings of one kind on the page they belong to: choose who speaks or reads, then the series, then press a row to play it.
// The rest of the series follows by itself. Nothing shows while the server has none (or feat_kirtan_local is off).
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, ListGroup, SectionTitle, typo, useTheme } from '@/ui';
import { API_URL, useContent } from '@/content';
import { CONTENT_TIMEOUT_MS, fetchJsonWithin } from '@/offline/load';
import { useChrome } from '@/chrome/useChrome';
import { Dropdown } from '@/dropdown/Dropdown';
import { PlayMark } from '@/listen/page';
import { WithSave } from '@/favourites/FavSheet';
import { saveListen } from '@/favourites/recordings';
import { useListen } from '@/listen/PlayerProvider';
import { COLLECTION, STEP, cleanOwn, keyOf, toItems, type OwnKind, type OwnPerson } from './logic';

const asked = new Map<string, Promise<OwnPerson[]>>(); // one request a kind and content version, shared by every page
const NONE: OwnPerson[] = [];
function ask(kind: OwnKind, version: number) {
  const key = `${kind}:${version}`;
  let p = asked.get(key);
  if (!p) { p = fetchJsonWithin(`${API_URL}/api/own-recordings/${kind}`, { timeoutMs: CONTENT_TIMEOUT_MS }).then(cleanOwn); asked.set(key, p); p.catch(() => asked.delete(key)); }
  return p;
}

// Whose recordings there are, asked once for every place that shows them; none while the switch is off or the server does not answer.
export function useOwnPeople(kind: OwnKind, use = true): OwnPerson[] {
  const { content, on } = useContent();
  const [people, setPeople] = useState<OwnPerson[]>([]);
  const wanted = use && !!API_URL && on('kirtan_local');
  useEffect(() => {
    if (!wanted) return;
    let live = true;
    ask(kind, content.version).then((p) => { if (live) setPeople(p); }).catch(() => {}); // no answer: the rest of the page stands without it
    return () => { live = false; };
  }, [kind, wanted, content.version]);
  return wanted ? people : NONE;
}

export function OwnRecordings({ kind, title }: { kind: OwnKind; title: string }) {
  const t = useTheme();
  const ct = useChrome();
  const { item, phase, playList, toggle } = useListen();
  const people = useOwnPeople(kind);
  const [who, setWho] = useState(0);
  const [which, setWhich] = useState(0);
  const [shown, setShown] = useState(STEP);
  const person = people[who] ?? people[0], series = person?.series[which] ?? person?.series[0];
  const notNamed = ct('Name not known');
  const items = useMemo(() => (person && series ? toItems(kind, person.name, series, API_URL, notNamed) : []), [kind, person, series, notNamed]);
  if (!person || !series) return null;
  return (
    <View style={{ marginBottom: 16 }}>
      <SectionTitle title={ct(title)} />
      {people.length > 1 ? (
        <Dropdown style={{ marginBottom: 8 }} label={ct(kind === 'katha' ? 'Orator' : 'By')} value={people.indexOf(person)}
          choices={people.map((p, i) => ({ value: i, label: p.name || notNamed, detail: p.count.toLocaleString() }))} onChange={(i) => { setWho(i); setWhich(0); setShown(STEP); }} />
      ) : null}
      {person.series.length > 1 ? (
        <Dropdown style={{ marginBottom: 8 }} label={ct('Series')} value={person.series.indexOf(series)}
          choices={person.series.map((s, i) => ({ value: i, label: s.name, detail: s.items.length.toLocaleString() }))} onChange={(i) => { setWhich(i); setShown(STEP); }} />
      ) : <Text style={[typo('small', series.name), { color: t.sub, marginBottom: 4 }]}>{people.length > 1 ? series.name : [person.name || notNamed, series.name].join(' · ')}</Text>}
      <ListGroup>
        {series.items.slice(0, shown).map((x, i) => {
          const mine = item?.key === keyOf(x.id), playing = mine && phase !== 'paused' && phase !== 'error';
          return (
            <WithSave key={x.id} item={items[i] ? saveListen(items[i], API_URL) : null}>
            <Pressable onPress={() => { if (mine && phase !== 'error') toggle(); else playList(items, i, { collection: COLLECTION[kind] }); }} accessibilityRole="button"
              accessibilityLabel={`${ct(playing ? 'Pause' : 'Play')}: ${series.name}, ${x.title}`}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 52, paddingHorizontal: 6, paddingVertical: 4, backgroundColor: pressed ? t.sand : 'transparent' })}>
              <Text style={[typo('body', x.title), { color: t.ink, flex: 1 }]}>{x.title}</Text>
              <PlayMark playing={playing} current={mine} />
            </Pressable>
            </WithSave>
          );
        })}
      </ListGroup>
      {series.items.length > shown ? <Button title={ct('Show more')} tone="ghost" onPress={() => setShown((n) => n + STEP)} style={{ marginTop: 8 }} /> : null}
    </View>
  );
}
