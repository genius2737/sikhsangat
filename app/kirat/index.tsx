import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { Button, Card, GText, P, Pill, Row, Screen, type, typo, useTheme } from '@/ui';
import { EmptyOffline, EmptySaved, EmptySearch } from '@/art';
import { StateNote, SearchField } from '@/page/parts';
import { ScrollRow } from '@/ScrollRow';
import { Tabs } from '@/listen/page';
import { API_URL, useContent } from '@/content';
import { NAME_GURMUKHI, SUBTITLE, TABS, TEXT, categoriesOfTab, defaultType, listPath, parseListing, typeLabel, typesOf, whenText, whoText, type Listing, type Post, type TabId } from '@/kirat/logic';
import { HomeButton } from '@/page/WayOn';

// Kirat (feat_kirat): jobs, businesses and services, and requests, posted by the sangat. The server shows only posts an
// admin has approved, so a new list starts empty and says so. Opened from More. src/kirat/logic.ts has the words and rules.
const EMPTY: Listing = { items: [], total: 0, cities: [] };

function PostCard({ post }: { post: Post }) {
  const t = useTheme();
  const who = whoText(post);
  const meta = [typeLabel(post.type), who].filter(Boolean).join(' · ');
  const when = whenText(post);
  return (
    <Card onPress={() => router.push({ pathname: '/kirat/[id]', params: { id: post.id } } as never)} accessibilityLabel={`${post.title}. ${meta}. ${when}`} style={{ marginTop: 12 }}>
      <Text style={[type.overline, { color: t.icon }]}>{typeLabel(post.type).toUpperCase()}</Text>
      <Text style={[typo('bodyStrong', post.title), { color: t.ink, marginTop: 4 }]}>{post.title}</Text>
      <Text style={[type.small, { color: t.sub, marginTop: 4 }]}>{post.type === 'ardas-request' ? `${TEXT.ardasShownAs}: ${who}` : who}</Text>
      <Text numberOfLines={2} style={[typo('body', post.description), { color: t.ink, marginTop: 8 }]}>{post.description}</Text>
      {when ? <Text style={[type.small, { color: t.sub, marginTop: 8 }]}>{when}</Text> : null}
    </Card>
  );
}

export default function Kirat() {
  const t = useTheme();
  const { on } = useContent();
  const [tab, setTab] = useState<TabId>('jobs');
  const [kind, setKind] = useState('');
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const [typed, setTyped] = useState('');
  const [q, setQ] = useState('');
  const [list, setList] = useState<Listing>(EMPTY);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [more, setMore] = useState(false);
  const [moreFailed, setMoreFailed] = useState(false);
  const seq = useRef(0);
  const enabled = on('kirat') && !!API_URL;

  // The search waits for a pause in typing.
  useEffect(() => { const id = setTimeout(() => setQ(typed.trim()), 350); return () => clearTimeout(id); }, [typed]);

  const load = useCallback(async (offset: number) => {
    const mine = ++seq.current;
    setMoreFailed(false);
    if (offset === 0) setState('loading'); else setMore(true);
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch(`${API_URL}${listPath({ tab, type: kind, category, city, q, offset })}`, { signal: ctl.signal });
      if (!r.ok) throw new Error(String(r.status));
      const next = parseListing(await r.json());
      if (mine !== seq.current) return;
      setList((old) => (offset === 0 ? next : { ...next, items: [...old.items, ...next.items.filter((p) => !old.items.some((o) => o.id === p.id))] }));
      setState('ready');
    } catch {
      // A first page that fails clears the old list, so posts from other filters are never shown under the error;
      // a later page that fails says so next to Show more and keeps what is already shown.
      if (mine === seq.current) { if (offset === 0) { setList(EMPTY); setState('failed'); } else setMoreFailed(true); }
    } finally { clearTimeout(timer); if (mine === seq.current) setMore(false); }
  }, [tab, kind, category, city, q]);

  useEffect(() => { if (enabled) load(0); }, [enabled, load]);

  const title = <Stack.Screen options={{ title: 'Kirat' }} />;
  if (!on('kirat')) return <Screen>{title}<StateNote art={EmptyOffline} body={TEXT.off}><HomeButton /></StateNote></Screen>;
  if (!API_URL) return <Screen>{title}<StateNote art={EmptyOffline} body={TEXT.noServer}><HomeButton /></StateNote></Screen>;

  const filtered = !!(kind || category || city || q);
  const clear = () => { setKind(''); setCategory(''); setCity(''); setTyped(''); setQ(''); };
  const changeTab = (k: TabId) => { if (k === tab) return; clear(); setList(EMPTY); setTab(k); };
  const kinds = typesOf(tab);
  const categories = categoriesOfTab(tab);
  const post = () => router.push({ pathname: '/kirat/post', params: { type: defaultType(tab) } } as never);

  return (
    <Screen>
      {title}
      <View style={{ marginBottom: 4 }}>
        <GText size={34} bold>{NAME_GURMUKHI}</GText>
        <Text accessibilityRole="header" style={[type.label, { color: t.sub }]}>{SUBTITLE}</Text>
      </View>
      <P muted>{TEXT.intro}</P>
      <Row style={{ marginTop: 14 }}>
        <Button title={TEXT.post} icon="add" onPress={post} />
        <Button title={TEXT.mine} tone="ghost" icon="list-outline" onPress={() => router.push('/kirat/mine' as never)} />
      </Row>

      <Tabs items={TABS.map((x) => ({ key: x.id, label: x.label }))} value={tab} onChange={changeTab} style={{ marginTop: 20 }} />

      <SearchField value={typed} onChangeText={setTyped} placeholder={TEXT.searchPlaceholder} accessibilityLabel={TEXT.searchPlaceholder} autoCapitalize="none" style={{ marginTop: 16 }} />

      {kinds.length > 1 ? (
        <ScrollRow contentContainerStyle={{ columnGap: 8, paddingVertical: 12 }}>
          <Pill label={TEXT.allKinds} active={!kind} onPress={() => setKind('')} />
          {kinds.map((k) => <Pill key={k.id} label={k.label} active={kind === k.id} onPress={() => setKind(kind === k.id ? '' : k.id)} />)}
        </ScrollRow>
      ) : null}
      {categories.length ? (
        <>
          <Text style={[type.overline, { color: t.sub, marginTop: 8 }]}>{TEXT.category.toUpperCase()}</Text>
          <ScrollRow contentContainerStyle={{ columnGap: 8, paddingVertical: 8 }}>
            <Pill label={TEXT.allCategories} active={!category} onPress={() => setCategory('')} />
            {categories.map((c) => <Pill key={c.id} label={c.label} active={category === c.id} onPress={() => setCategory(category === c.id ? '' : c.id)} />)}
          </ScrollRow>
        </>
      ) : null}
      {tab === 'seva' ? <Text style={[type.small, { color: t.sub, marginTop: 4 }]}>{TEXT.sevaNote}</Text> : null}
      {tab === 'satsang' ? <Text style={[type.small, { color: t.sub, marginTop: 4 }]}>{TEXT.satsangNote}</Text> : null}
      {tab === 'ardas' ? <Text style={[type.small, { color: t.sub, marginTop: 4 }]}>{TEXT.ardasNote}</Text> : null}
      {tab !== 'ardas' && (list.cities.length || city) ? (
        <>
          <Text style={[type.overline, { color: t.sub, marginTop: 8 }]}>{TEXT.city.toUpperCase()}</Text>
          <ScrollRow contentContainerStyle={{ columnGap: 8, paddingVertical: 8 }}>
            <Pill label={TEXT.allCities} active={!city} onPress={() => setCity('')} />
            {(list.cities.some((c) => c.name.toLowerCase() === city.toLowerCase()) || !city ? list.cities : [{ name: city, count: 0 }, ...list.cities]).map((c) => (
              <Pill key={c.name} label={c.name} active={city.toLowerCase() === c.name.toLowerCase()} onPress={() => setCity(city.toLowerCase() === c.name.toLowerCase() ? '' : c.name)} />
            ))}
          </ScrollRow>
        </>
      ) : null}

      {state === 'loading' && !list.items.length ? <StateNote kind="loading" body={TEXT.loading} /> : null}
      {state === 'failed' ? <StateNote kind="error" art={EmptyOffline} body={TEXT.failed} action={TEXT.retry} onAction={() => load(0)} /> : null}
      {state === 'ready' && !list.items.length ? (
        filtered
          ? <StateNote art={EmptySearch} title={TEXT.emptyTitle} body={TEXT.emptyFiltered} action={TEXT.clear} onAction={clear} />
          : <StateNote art={EmptySaved} title={TEXT.emptyTitle} body={TEXT.emptyFor(tab)} action={TEXT.post} onAction={post} />
      ) : null}
      {list.items.length ? (
        <>
          <Text accessibilityLiveRegion="polite" style={[type.small, { color: t.sub, marginTop: 12 }]}>{TEXT.count(list.total, list.items.length)}</Text>
          {list.items.map((p) => <PostCard key={p.id} post={p} />)}
          {moreFailed ? <Text accessibilityLiveRegion="polite" style={[type.small, { color: t.danger, marginTop: 12 }]}>{TEXT.moreFailed}</Text> : null}
          {list.items.length < list.total ? <View style={{ marginTop: 16 }}><Button title={more ? TEXT.loading : moreFailed ? TEXT.retry : TEXT.more} tone="ghost" disabled={more} onPress={() => load(list.items.length)} /></View> : null}
        </>
      ) : null}
    </Screen>
  );
}
