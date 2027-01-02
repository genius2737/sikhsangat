// SikhNet Play (feat_sikhnet_links, always on): SikhNet's browse categories, artists and track titles, searchable. A row
// opens the track as our Recordings screen (openLink, app/view.tsx, src/pageaudio), where it plays in the app's own
// player. Nothing is downloaded or stored here, and nothing starts by itself. The category or artist chosen is in the address, so Back works.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams, useNavigation } from 'expo-router';
import { ArchGrid, ArchTile, Button, ListGroup, Pill, Screen, radius, type, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { EmptyListen, EmptyOffline, EmptySearch } from '@/art';
import { SearchField, StateNote } from '@/page/parts';
import { Tabs } from '@/listen/page';
import { API_URL, useContent } from '@/content';
import { WithSave } from '@/favourites/FavSheet';
import { saveLink } from '@/favourites/recordings';
import { openLink } from '@/links/open';
import { useRowName } from '@/officiallinks/useRowName';
import { useRowPlay } from '@/inpage/hooks';
import { searchAny } from '@/keyboard/logic';
import { useKirtanLang } from '@/kirtanlibrary/hooks';
import { recordingCount } from '@/kirtanlibrary/logic';
import { PageLanguage } from '@/listen/PageLanguage';
import { LABELS, PAGE, TITLE, filterTracks, groups, readableTitle, trackUrl, type Catalogue, type TrackRow } from '@/sikhnetplay/logic';
import { HomeButton } from '@/page/WayOn';
import { useChrome } from '@/chrome/useChrome';

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const index = (v: string | undefined, size: number) => (v != null && /^\d+$/.test(v) && Number(v) < size ? Number(v) : undefined);

export default function SikhnetPlay() {
  const t = useTheme();
  const ct = useChrome(); // the name in the top bar follows the app language, as on More and Listen
  const { on, online } = useContent();
  const [lang, setLang] = useKirtanLang();
  const L = LABELS[lang];
  const p = useLocalSearchParams<{ cat?: string; artist?: string; by?: string; q?: string }>();
  const [data, setData] = useState<Catalogue | null>(null);
  const [failed, setFailed] = useState(false);
  // by=artist: opened from SikhNet Play's own artist directory link (src/links/plan.ts appScreen).
  const [by, setBy] = useState<'category' | 'artist'>(one(p.by) === 'artist' ? 'artist' : 'category');
  const [query, setQuery] = useState(one(p.q) ?? ''); // q: what was typed in the Kirtan library
  const place = `${one(p.cat)}/${one(p.artist)}/${by}`, was = useRef(place);
  const [shown, setShown] = useState(PAGE);
  const under = useNavigation().getState();
  const fromList = !!under && under.routes[under.index - 1]?.name === 'sikhnet-play';
  const enabled = on('sikhnet_links');
  const rowPlayOf = useRowPlay(lang); // feat_inpage_play: each row says it plays in the app's player (src/pageaudio)

  // The list is large, so it is read only when this screen is opened.
  const load = useCallback(() => {
    setFailed(false);
    import('@/data/seed/sikhnet_play_links.json').then((m) => setData((m.default ?? m) as unknown as Catalogue)).catch(() => setFailed(true));
  }, []);
  useEffect(() => { if (enabled) load(); }, [enabled, load]);

  const category = data ? index(one(p.cat), data.categories.length) : undefined;
  const artist = data ? index(one(p.artist), data.artists.length) : undefined;
  const picked = category != null || artist != null;
  useEffect(() => { if (was.current === place) return; was.current = place; setQuery(''); setShown(PAGE); }, [place]);

  const named = useRowName(lang); // "Live Recordings", "Sleep": SikhNet's folders are plain words, said in the app language
  const three = on('keypads');
  const list = useMemo(
    () => (data && (picked || query.trim()) ? searchAny(three, query, (q) => filterTracks(data, { category, artist, query: q })) : []),
    [data, picked, query, category, artist, three]);
  const found = useMemo(
    () => (data && !picked ? (by === 'artist' ? searchAny(three, query, (q) => groups(data, 'artist', q)) : groups(data, 'category')) : []),
    [data, picked, by, query, three]);

  const title = <Stack.Screen options={{ title: ct(TITLE) }} />;
  if (!enabled) return <Screen grid>{title}<StateNote art={EmptyListen} body={L.off}><HomeButton /></StateNote></Screen>;

  const typed = (v: string) => { setQuery(v); setShown(PAGE); };
  const more = (total: number) => (total > shown ? <Button title={L.more} tone="ghost" onPress={() => setShown(shown + PAGE)} style={{ marginTop: 12 }} /> : null);

  const track = (r: TrackRow) => {
    const detail = [data!.artists[r[1]], r[2]].filter(Boolean).join(' · ');
    const here = rowPlayOf?.(trackUrl(r), r[0]);
    return (
      <WithSave key={r[3]} item={saveLink(trackUrl(r), readableTitle(r[0]), data!.artists[r[1]])}>
      <Pressable onPress={() => openLink(trackUrl(r), { title: readableTitle(r[0]), source: TITLE })} accessibilityRole="button"
        accessibilityLabel={`${readableTitle(r[0])}. ${detail}. ${here ? here.words : L.open}`}
        style={({ pressed }) => ({ minHeight: 64, paddingHorizontal: 6, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: pressed ? t.sand : 'transparent' })}>
        <View style={{ flex: 1 }}>
          <Text style={[typo('bodyStrong', readableTitle(r[0])), { color: t.ink }]}>{readableTitle(r[0])}</Text>
          {detail ? <Text style={[typo('small', detail), { color: t.sub }]}>{detail}</Text> : null}
        </View>
        <Icon name="chevron-forward" size={18} color={t.sub} />
      </Pressable>
      </WithSave>
    );
  };

  const heading = category != null ? named(data!.categories[category]) : artist != null ? data!.artists[artist] : '';
  const searchingTracks = picked || by === 'category';

  return (
    <Screen grid>
      {title}
      {picked ? null : <Text style={[typo('body', L.intro), { color: t.sub, marginBottom: 12 }]}>{L.intro}</Text>}
      {API_URL && !online ? <Text accessibilityLiveRegion="polite" style={[typo('small', L.offline), { color: t.ink, backgroundColor: t.sand, borderRadius: radius.card, padding: 12, marginBottom: 12 }]}>{L.offline}</Text> : null}

      {failed ? <StateNote art={EmptyOffline} kind="error" body={L.failed} action={L.retry} onAction={load} />
        : !data ? <StateNote kind="loading" body={L.loading} />
        : !data.tracks.length ? <StateNote art={EmptyListen} body={L.empty} />
        : (
          <>
            {picked ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                <Text accessibilityRole="header" style={[typo('heading', heading), { color: t.ink, flex: 1 }]}>{heading}</Text>
                {/* Opened by its address or from another page, Back does not lead to the whole list: this does. */}
                {fromList ? null : <Pill label={artist != null ? L.artists : L.categories} icon="list" onPress={() => router.replace((artist != null ? '/sikhnet-play?by=artist' : '/sikhnet-play') as never)} />}
              </View>
            ) : (
              <Tabs<'category' | 'artist'> role="button" value={by} onChange={setBy} items={[{ key: 'category', label: L.categories }, { key: 'artist', label: L.artists }]} />
            )}
            <SearchField value={query} onChangeText={typed} placeholder={searchingTracks ? L.searchTracks : L.searchArtists}
              accessibilityLabel={searchingTracks ? L.searchTracks : L.searchArtists} style={{ marginVertical: 12 }} />

            {picked || (by === 'category' && query.trim()) ? (
              list.length ? (
                <>
                  <Text accessibilityLiveRegion="polite" style={[typo('label', recordingCount(list.length, lang)), { color: t.sub, marginBottom: 8 }]}>{recordingCount(list.length, lang)}</Text>
                  <ListGroup>{list.slice(0, shown).map(track)}</ListGroup>
                  {more(list.length)}
                </>
              ) : <StateNote art={EmptySearch} body={L.noResults} />
            ) : !found.length ? <StateNote art={EmptySearch} body={L.noResults} />
              : by === 'category' ? (
                <ArchGrid scale={1.1}>
                  {found.map(([i, name, n]) => <ArchTile key={i} icon="musical-notes" label={named(name).replace(/(\S)\/(\S)/g, '$1 / $2') /* a line can break there, not inside a word */} detail={recordingCount(n, lang)} mark={n.toLocaleString()} onPress={() => router.push({ pathname: '/sikhnet-play', params: { cat: String(i) } } as never)} />)}
                </ArchGrid>
              ) : (
                <>
                  <ListGroup>
                    {found.slice(0, shown).map(([i, name, n]) => (
                      <Pressable key={i} onPress={() => router.push({ pathname: '/sikhnet-play', params: { artist: String(i) } } as never)} accessibilityRole="button"
                        accessibilityLabel={`${name}. ${recordingCount(n, lang)}`}
                        style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 6, paddingVertical: 10, backgroundColor: pressed ? t.sand : 'transparent' })}>
                        <Text style={[typo('bodyStrong', name), { color: t.ink, flex: 1 }]}>{name}</Text>
                        <Text style={[type.small, { color: t.sub }]}>{n.toLocaleString()}</Text>
                        <Icon name="chevron-forward" size={18} color={t.sub} />
                      </Pressable>
                    ))}
                  </ListGroup>
                  {more(found.length)}
                </>
              )}
          </>
        )}
      <PageLanguage lang={lang} setLang={setLang} />
    </Screen>
  );
}
