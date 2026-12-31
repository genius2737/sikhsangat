import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { Stack, router, useFocusEffect } from 'expo-router';
import { Cols, Button, Card, GText, P, Row, Screen, radius, type, typo, useTheme } from '@/ui';
import { useAcross } from '@/display/across';
import { useLines } from '@/display/lines';
import { EmptyOffline, EmptySaved, EmptySearch } from '@/art';
import { StateNote, SearchField } from '@/page/parts';
import { API_URL, useContent } from '@/content';
import { ownWord } from '@/words/own';
import { NAME_GURMUKHI, NO_SAVED, TABS, TEXT as EN, categoriesOfTab, customFilter, CUSTOM_PREFIX, filterFromCategory, kindLabel, listPath, namesFor, parseListing, parseSaved, photoUrl, typesOf, whenText, whoText, type Listing, type OwnName, type Post, type SavedNames, type TabId, emptyKind } from '@/kirat/logic';
import { loadOwnNames, mineChanges } from '@/kirat/mine';
import { Picker } from '@/kirat/Picker';
import { Fold } from '@/reader/Fold';
import { HomeButton } from '@/page/WayOn';
import { useChromeLang, useHeaderTitle, useSaid, useWords } from '@/chrome/useChrome';

// Kirat (feat_kirat): jobs, businesses and services, and requests, posted by the sangat. The server shows only posts an
// admin has approved, so a new list starts empty and says so. Opened from More. src/kirat/logic.ts has the words and rules.
const EMPTY: Listing = { items: [], total: 0, cities: [], next: 0 };

function PostCard({ post }: { post: Post }) {
  const t = useTheme();
  const lines = useLines();
  const TEXT = useWords(EN);
  const say = useSaid();
  const w = { lang: useChromeLang(), say };
  const kind = kindLabel(post, say);
  const who = whoText(post, w);
  const meta = [kind, who].filter(Boolean).join(' · ');
  const when = whenText(post, undefined, w);
  return (
    <Card onPress={() => router.push({ pathname: '/kirat/[id]', params: { id: post.id } } as never)} accessibilityLabel={`${post.title}. ${meta}. ${when}`} style={{ marginTop: 12 }}>
      <Text style={[typo('overline', kind), { color: t.icon }]}>{kind.toUpperCase()}</Text>
      <Text style={[typo('bodyStrong', post.title), { color: t.ink, marginTop: 4 }]}>{post.title}</Text>
      <Text style={[typo('small', post.type === 'ardas-request' ? `${TEXT.ardasShownAs}: ${who}` : who), { color: t.sub, marginTop: 4 }]}>{post.type === 'ardas-request' ? `${TEXT.ardasShownAs}: ${who}` : who}</Text>
      <Text numberOfLines={lines(2)} style={[typo('body', post.description), { color: t.ink, marginTop: 8 }]}>{post.description}</Text>
      {post.photos.length ? (
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
          {post.photos.slice(0, 3).map((id, i) => <Image key={id} source={{ uri: photoUrl(API_URL, id) }} accessibilityLabel={TEXT.photoN(i + 1)} style={{ width: 64, height: 64, borderRadius: radius.chip, backgroundColor: t.sunk }} />)}
          {post.photos.length > 3 ? <Text style={[type.small, { color: t.sub, alignSelf: 'center' }]}>{`+${post.photos.length - 3}`}</Text> : null}
        </View>
      ) : null}
      {when ? <Text style={[typo('small', when), { color: t.sub, marginTop: 8 }]}>{when}</Text> : null}
    </Card>
  );
}

export default function Kirat() {
  const t = useTheme();
  const across = useAcross();
  const { on } = useContent();
  const TEXT = useWords(EN);
  const say = useSaid();
  const lang = useChromeLang();
  const tr = useHeaderTitle();
  const [tab, setTab] = useState<TabId>('jobs');
  const [kind, setKind] = useState('');
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const [typed, setTyped] = useState('');
  const [q, setQ] = useState('');
  const [list, setList] = useState<Listing>(EMPTY);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  // How many posts each tab held when it was last asked with no filter (a tab always opens that way): emptyKind.
  const [totals, setTotals] = useState<Partial<Record<TabId, number>>>({});
  const [more, setMore] = useState(false);
  const [moreFailed, setMoreFailed] = useState(false);
  const seq = useRef(0);
  const enabled = on('kirat') && !!API_URL;
  // Category names people typed under Other: approved ones from the server, and the ones typed on this device.
  const [saved, setSaved] = useState<SavedNames>(NO_SAVED);
  const [own, setOwn] = useState<OwnName[]>([]);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    loadOwnNames().then((x) => { if (live) setOwn(x); });
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    fetch(`${API_URL}/api/kirat`, { signal: ctl.signal }).then((r) => (r.ok ? r.json() : null)).then((j) => { if (live && j) setSaved(parseSaved(j)); }).catch(() => {}).finally(() => clearTimeout(timer));
    return () => { live = false; ctl.abort(); clearTimeout(timer); };
  }, [enabled]);

  // The search waits for a pause in typing.
  useEffect(() => { const id = setTimeout(() => setQ(typed.trim()), 350); return () => clearTimeout(id); }, [typed]);

  const load = useCallback(async (offset: number) => {
    const mine = ++seq.current;
    setMoreFailed(false);
    if (offset === 0) setState('loading'); else setMore(true);
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch(`${API_URL}${listPath({ tab, type: kind, ...filterFromCategory(category), city, q, offset })}`, { signal: ctl.signal });
      if (!r.ok) throw new Error(String(r.status));
      const next = parseListing(await r.json());
      if (mine !== seq.current) return;
      setList((old) => (offset === 0 ? next : { ...next, items: [...old.items, ...next.items.filter((p) => !old.items.some((o) => o.id === p.id))] }));
      setState('ready');
      if (offset === 0 && !(kind || category || city || q)) setTotals((old) => ({ ...old, [tab]: next.total }));
    } catch {
      // A first page that fails clears the old list, so posts from other filters are never shown under the error;
      // a later page that fails says so next to Show more and keeps what is already shown.
      if (mine === seq.current) { if (offset === 0) { setList(EMPTY); setState('failed'); } else setMoreFailed(true); }
    } finally { clearTimeout(timer); if (mine === seq.current) setMore(false); }
  }, [tab, kind, category, city, q]);

  useEffect(() => { if (enabled) load(0); }, [enabled, load]);
  // Back here after a post was sent, changed or deleted: the list, and the names typed under Other, are read again.
  const seen = useRef(mineChanges());
  useFocusEffect(useCallback(() => {
    if (!enabled || seen.current === mineChanges()) return;
    seen.current = mineChanges();
    load(0); loadOwnNames().then(setOwn);
  }, [enabled, load]));

  const title = <Stack.Screen options={{ title: tr('Kirat Kamai') }} />;
  if (!on('kirat')) return <Screen grid>{title}<StateNote art={EmptyOffline} body={TEXT.off}><HomeButton /></StateNote></Screen>;
  if (!API_URL) return <Screen grid>{title}<StateNote art={EmptyOffline} body={TEXT.noServer}><HomeButton /></StateNote></Screen>;

  const filtered = !!(kind || category || city || q);
  const clear = () => { setKind(''); setCategory(''); setCity(''); setTyped(''); setQ(''); };
  const changeTab = (k: TabId) => { if (k === tab) return; clear(); setList(EMPTY); setTab(k); };
  const kinds = typesOf(tab);
  const categories = categoriesOfTab(tab);
  const post = () => router.push({ pathname: '/kirat/post', params: { tab } } as never);

  return (
    <Screen grid>
      {title}
      <View style={{ marginBottom: 4 }}>
        {lang === 'en' ? <GText size={34} bold>{ownWord('pa', 'Kirat Kamai') ?? NAME_GURMUKHI}</GText> : null}
        <Text accessibilityRole="header" style={[typo('body', TEXT.intro), { color: t.sub }]}>{TEXT.intro}</Text>
      </View>
      <Row style={{ marginTop: 10 }}>
        <Button title={TEXT.post} icon="add" onPress={post} />
        <Button title={TEXT.mine} tone="ghost" icon="list-outline" onPress={() => router.push('/kirat/mine' as never)} />
      </Row>

      {/* One drop-down, not a row of tabs wider than the screen (owner, 31 Dec 2026). */}
      <View style={{ marginTop: 12, width: '100%', maxWidth: 560 }}><Picker label={TEXT.board} empty={TEXT.pickerChoose} value={say(TABS.find((x) => x.id === tab)?.label ?? '')} selected={tab}
        options={TABS.map((x) => ({ id: x.id, label: say(x.label) }))} onSelect={(id) => changeTab(id as TabId)} /></View>

      <SearchField value={typed} onChangeText={setTyped} placeholder={TEXT.searchPlaceholder} accessibilityLabel={TEXT.searchPlaceholder} autoCapitalize="none" style={{ marginTop: 16 }} />

      {/* Each filter is one line that opens a searchable list. They fold away: the posts come first. */}
      {kinds.length > 1 || categories.length || (tab !== 'ardas' && (list.cities.length || city)) ? (
      <View style={{ marginTop: 12 }}><Fold key={tab} label={kinds.length > 1 || categories.length ? TEXT.narrow : TEXT.narrowCity} startOpen={!!(kind || category || city)}>
      <View style={[{ marginTop: -8, paddingBottom: 12 }, across && { flexDirection: 'row', gap: 12 }]}>
        {kinds.length > 1 ? (
          <View style={across && { flex: 1 }}><Picker label={TEXT.kindShown} empty={TEXT.allKinds} value={say(kinds.find((k) => k.id === kind)?.label ?? '')} selected={kind}
            options={[{ id: '', label: TEXT.allKinds }, ...kinds.map((k) => ({ id: k.id, label: say(k.label) }))]} onSelect={setKind} /></View>
        ) : null}
        {categories.length ? (
          <View style={across && { flex: 1 }}><Picker label={TEXT.category} empty={TEXT.allCategories}
            value={category.startsWith(CUSTOM_PREFIX) ? category.slice(CUSTOM_PREFIX.length) : say(categories.find((c) => c.id === category)?.label ?? '')} selected={category}
            options={[{ id: '', label: TEXT.allCategories }, ...categories.map((c) => ({ id: c.id, label: say(c.label) })), ...namesFor('category', tab === 'seva' ? 'seva' : 'work', saved, own).map((n) => ({ id: customFilter(n), label: n }))]} onSelect={setCategory} /></View>
        ) : null}
        {tab !== 'ardas' && (list.cities.length || city) ? (
          <View style={across && { flex: 1 }}><Picker label={TEXT.city} empty={TEXT.allCities} value={city} selected={city.toLowerCase()}
            options={[{ id: '', label: TEXT.allCities }, ...(list.cities.some((c) => c.name.toLowerCase() === city.toLowerCase()) || !city ? list.cities : [{ name: city, count: 0 }, ...list.cities]).map((c) => ({ id: c.name.toLowerCase(), label: c.count ? `${c.name} (${c.count})` : c.name }))]}
            onSelect={(id) => setCity(id ? (list.cities.find((c) => c.name.toLowerCase() === id)?.name ?? city) : '')} /></View>
        ) : null}
      </View>
      </Fold></View>
      ) : null}
      {tab === 'seva' ? <Text style={[typo('small', TEXT.sevaNote), { color: t.sub, marginTop: 4 }]}>{TEXT.sevaNote}</Text> : null}
      {tab === 'satsang' ? <Text style={[typo('small', TEXT.satsangNote), { color: t.sub, marginTop: 4 }]}>{TEXT.satsangNote}</Text> : null}
      {tab === 'ardas' ? <Text style={[typo('small', TEXT.ardasNote), { color: t.sub, marginTop: 4 }]}>{TEXT.ardasNote}</Text> : null}

      {state === 'loading' && !list.items.length ? <StateNote kind="loading" body={TEXT.loading} /> : null}
      {state === 'failed' ? <StateNote kind="error" art={EmptyOffline} body={TEXT.failed} action={TEXT.retry} onAction={() => load(0)} /> : null}
      {state === 'ready' && !list.items.length ? (
        emptyKind(filtered, totals[tab]) === 'filtered'
          ? <StateNote art={EmptySearch} title={TEXT.noMatchTitle} body={TEXT.emptyFiltered} action={TEXT.clear} onAction={clear} />
          : <StateNote art={EmptySaved} title={TEXT.emptyTitle} body={TEXT.emptyFor(tab)} />
      ) : null}
      {list.items.length ? (
        <>
          <Text accessibilityLiveRegion="polite" style={[typo('small', TEXT.count(list.total, list.items.length)), { color: t.sub, marginTop: 12 }]}>{TEXT.count(list.total, list.items.length)}</Text>
          <Cols gap={12}>
          {list.items.map((p) => <PostCard key={p.id} post={p} />)}
          </Cols>
          {moreFailed ? <Text accessibilityLiveRegion="polite" style={[typo('small', TEXT.moreFailed), { color: t.danger, marginTop: 12 }]}>{TEXT.moreFailed}</Text> : null}
          {list.next < list.total ? <View style={{ marginTop: 16 }}><Button title={more ? TEXT.loading : moreFailed ? TEXT.retry : TEXT.more} tone="ghost" disabled={more} onPress={() => load(list.next)} /></View> : null}
        </>
      ) : null}
      <P muted style={{ marginTop: 24 }}>{TEXT.about}</P>
    </Screen>
  );
}
