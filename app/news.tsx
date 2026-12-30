// News (feat_news, off by default): headlines from Punjabi and Sikh papers, read by the server from each paper's feed.
// Headlines only; a tap shows the paper's own page inside the app (src/links/open.ts), or our own story card when it
// cannot be shown. The owner's own items open our card with their text. Photo Gallery: app/news-gallery.tsx.
// The person's choices (topics, sources, the calm view) are kept on this phone; with news alerts on (src/alerts/NewsAlerts.tsx)
// the server has them too, so an alert never brings what the page leaves out.
// Opening the screen shows the list saved on this phone at once and loads the new one behind it (stale-while-revalidate;
// 14 Dec review: "loads after about 10 seconds"). The calm view (on by default) leaves out party-political headlines.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useLines } from '@/display/lines';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button, GURMUKHI_LINE, ListGroup, MIN_TOUCH, Pill, Row, Screen, SwitchRow, fonts, latinText, type, typo, useTheme } from '@/ui';
import { EmptyOffline, EmptySearch } from '@/art';
import { Credit, Tabs } from '@/listen/page';
import { StateNote } from '@/page/parts';
import { API_URL, useContent } from '@/content';
import { CACHE_KEY, DEFAULT_PREFS, PREFS_KEY, TEXT, calmList, cleanPrefs, readCache, savedFirst, hasGurmukhi, parseNews, shownHeadline, shownTopic, timeAgo, toggle, visibleItems, type Item, type News, type Prefs } from '@/news/logic';
import { loadNews } from '@/news/feed';
import { NewsAlerts } from '@/alerts/NewsAlerts';
import { syncAlerts } from '@/alerts/store';
import { openLink } from '@/links/open';
import { SearchBox } from '@/library/components';
import { LIST_SEARCH_FLAG, listMatches } from '@/search/listFilter';
import { ScopedBox, useScopeQuery, useScopesOn } from '@/search/Scoped';
import { TEXT_OF } from '@/search/scopes';
import { filterRows } from '@/search/logic';
import { HomeButton } from '@/page/WayOn';
import { dateLocale, useChrome, useChromeLang, useHeaderTitle, useSaid, useWords } from '@/chrome/useChrome';

// The search box names this page (M22), and still offers to search everywhere.
const NAME = { en: 'News', pa: 'ਖ਼ਬਰਾਂ', hi: 'समाचार' };

// A Hindi headline at 18 px keeps typo()'s Devanagari room (1.7) for its vowel signs, as a Gurmukhi one keeps GURMUKHI_LINE.
const HINDI_LINE_18 = Math.round(18 * 1.7);

export default function NewsScreen() {
  const t = useTheme();
  const T = useWords(TEXT), ct = useChrome(), say = useSaid();
  const locale = dateLocale(useChromeLang());
  const ago = (iso: string) => timeAgo(iso, Date.now(), locale);
  const tr = useHeaderTitle();
  const lines = useLines();
  const { on } = useContent();
  const [news, setNews] = useState<News | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [chosen, setTopic] = useState<string | null>(null);
  const [linkError, setLinkError] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null); // set while the list shown is the saved one (offline)
  const fresh = useRef(false); // a fresh list has arrived, so the saved one must not replace it
  const [typed, setQ] = useState('');
  const scopes = useScopesOn();
  const find = useScopeQuery('news');
  const enabled = on('news') && !!API_URL;
  const { alerts: showAlerts } = useLocalSearchParams<{ alerts?: string }>(); // from Settings, Reminders: the alerts open
  const [showChoices, setShowChoices] = useState(showAlerts === '1');

  const refresh = useCallback(async (force = false) => {
    setState('loading');
    const v = await loadNews(force); // the list a tile already asked for is used (src/news/feed.ts)
    if (v) {
      fresh.current = true;
      setNews(v); setState('ready'); setSavedAt(null);
      return;
    }
    // No answer: the last list that loaded is shown, with a note, so the screen is never blank offline.
    const old = readCache(await AsyncStorage.getItem(CACHE_KEY).catch(() => null));
    if (old) { setNews(old.news); setSavedAt(old.savedAt); setState('ready'); } else { setNews(null); setState('failed'); }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    AsyncStorage.getItem(PREFS_KEY).then((s) => { try { setPrefs(cleanPrefs(JSON.parse(s || 'null'))); } catch {} }).catch(() => {});
    // The saved list first, at once; the fresh one replaces it when it comes (refresh, just below).
    AsyncStorage.getItem(CACHE_KEY).then((text) => { const old = savedFirst(text, fresh.current); if (old) setNews((n) => n ?? old.news); }).catch(() => {});
    refresh();
  }, [enabled, refresh]);

  const save = (p: Prefs) => { setPrefs(p); AsyncStorage.setItem(PREFS_KEY, JSON.stringify(p)).then(() => syncAlerts()).catch(() => {}); };
  const title = <Stack.Screen options={{ title: tr(TEXT.title) }} />;

  if (!on('news')) return <Screen grid>{title}<StateNote art={EmptySearch} body={T.off}><HomeButton /></StateNote></Screen>;
  if (!API_URL) return <Screen grid>{title}<StateNote art={EmptyOffline} body={T.noServer}><HomeButton /></StateNote></Screen>;

  const open = (i: Item) => {
    setLinkError(false);
    if (i.own) { router.push({ pathname: '/news-item', params: { id: i.id } }); return; }
    if (!openLink(i.link, { title: shownHeadline(i.title, locale, say), source: i.sourceName, snippet: i.snippet, published: i.published })) setLinkError(true);
  };

  const search = scopes || on(LIST_SEARCH_FLAG);
  const q = scopes ? find.q : typed;
  const topics = news ? news.topics.filter((x) => !prefs.hiddenTopics.includes(x.id)) : [];
  // A topic picked before the server's topics changed (Sikh news switched on or off) falls back to All.
  const topic = shownTopic(chosen, topics);
  const calm = calmList(news ? visibleItems(news.items, prefs, topic) : [], prefs.calm, news?.items);
  const visible = calm.items;
  const items = !search || !q.trim() ? visible : scopes ? filterRows(visible, q, TEXT_OF.news) : visible.filter((i) => listMatches(q, i.title, i.snippet, i.sourceName));

  return (
    <Screen grid>
      {title}
      {news ? (
        <Tabs role="button" items={[{ key: '', label: T.all }, ...topics.map((x) => ({ key: x.id, label: ct(x.label) }))]} value={topic ?? ''} onChange={(k) => setTopic(!k || topic === k ? null : k)} />
      ) : null}

      {/* The headlines are what people come for: the alerts, the topics and papers to leave out, and the photos wait in one line. */}
      <Row style={{ marginTop: 12 }}>
        <Pill label={T.choices} icon="options-outline" active={showChoices} onPress={() => setShowChoices(!showChoices)} accessibilityLabel={T.choices} />
        {/* M40: the Photo Gallery shows once the owner has added a photo in the dashboard. */}
        {news && news.gallery > 0 ? (
          <Pill icon="images-outline" label={T.gallery} onPress={() => router.push('/news-gallery')} />
        ) : null}
      </Row>
      {showChoices ? (
        <View style={{ borderBottomWidth: 1, borderBottomColor: t.line, paddingBottom: 12, marginBottom: 8 }}>
          <NewsAlerts open={showAlerts === '1'} />
          {news ? <>
          <SwitchRow label={T.calmLabel} detail={T.calmDetail} value={prefs.calm} onChange={(v) => save({ ...prefs, calm: v })} />
          <Text accessibilityRole="header" style={[typo('bodyStrong', T.topics), { color: t.ink, marginTop: 12 }]}>{T.topics}</Text>
          {news.topics.map((x) => (
            <SwitchRow key={x.id} label={ct(x.label)} value={!prefs.hiddenTopics.includes(x.id)}
              onChange={() => { save({ ...prefs, hiddenTopics: toggle(prefs.hiddenTopics, x.id) }); if (topic === x.id) setTopic(null); }} />
          ))}
          <Text accessibilityRole="header" style={[typo('bodyStrong', T.sources), { color: t.ink, marginTop: 12 }]}>{T.sources}</Text>
          {news.sources.map((x) => (
            <SwitchRow key={x.id} label={ct(x.name)} detail={ct(x.lang)} value={!prefs.hiddenSources.includes(x.id)}
              onChange={() => save({ ...prefs, hiddenSources: toggle(prefs.hiddenSources, x.id) })} />
          ))}
          <View style={{ marginTop: 12, alignSelf: 'flex-start' }}><Button title={T.done} onPress={() => setShowChoices(false)} /></View>
          </> : null}
        </View>
      ) : null}

      {state === 'loading' && !news ? (
        <StateNote kind="loading" body={T.loading} />
      ) : null}
      {state === 'failed' ? (
        <StateNote art={EmptyOffline} body={T.failed} action={T.retry} onAction={() => refresh(true)} />
      ) : null}
      {linkError ? <Text accessibilityLiveRegion="polite" style={[typo('bodyStrong', T.linkFailed, type.small.fontSize, type.small.lineHeight), { color: t.ink }]}>{T.linkFailed}</Text> : null}
      {state === 'loading' && news && !savedAt ? <Text accessibilityLiveRegion="polite" style={[typo('small', T.refreshing), { color: t.sub }]}>{T.refreshing}</Text> : null}
      {savedAt ? <Text accessibilityLiveRegion="polite" style={[typo('bodyStrong', T.offlineNote(ago(new Date(savedAt).toISOString())), type.small.fontSize, type.small.lineHeight), { color: t.ink }]}>{T.offlineNote(ago(new Date(savedAt).toISOString()))}</Text> : null}

      {news ? (
        <>
          {state === 'loading' ? null : <Aside text={news.fetchedAt ? T.updated(ago(news.fetchedAt)) : T.latest} action={T.refresh} onPress={() => refresh(true)} />}
          {scopes ? <ScopedBox scope="other" name={NAME} query={find.query} setQuery={find.setQuery} placeholder={ct('Search headlines')} count={q ? items.length : null} />
            : search ? <SearchBox value={typed} onChange={setQ} placeholder={ct('Search headlines')} /> : null}
          {calm.hidden ? <Aside text={T.calmHidden(calm.hidden)} action={T.showAll} onPress={() => save({ ...prefs, calm: false })} /> : null}
          {!prefs.calm ? <Aside action={T.calmBack} onPress={() => save({ ...prefs, calm: true })} /> : null}
          {items.length === 0 ? scopes && q ? null : <StateNote art={EmptySearch} body={search && q.trim() && visible.length ? ct('Nothing matches.') : !news.sikh || (!topic && news.items.length && !calm.hidden) ? T.empty : topic ? T.sikhEmpty : T.sikhNone} /> : (
            <ListGroup top>
              {items.map((i) => {
                const headline = shownHeadline(i.title, locale, say);
                const g = hasGurmukhi(headline);
                const paper = ct(i.sourceName), when = say(ago(i.published));
                return (
                  <Pressable key={i.id} onPress={() => open(i)} accessibilityRole="link" accessibilityLabel={`${headline}. ${paper}. ${when}`} accessibilityHint={i.own ? T.opensOwn : news.sikh ? T.readFullHint(paper) : T.opensSite(paper)}
                    style={({ pressed }) => ({ minHeight: MIN_TOUCH, paddingHorizontal: 6, paddingVertical: 16, backgroundColor: pressed ? t.sand : 'transparent' })}>
                    <Text style={[typo('heading', headline), { color: t.ink, fontSize: 18, lineHeight: g ? GURMUKHI_LINE(18) : latinText(headline) ? 26 : HINDI_LINE_18 }]}>{headline}</Text>
                    {i.snippet ? <Text numberOfLines={lines(2)} style={[typo('small', i.snippet), { color: t.sub, marginTop: 4 }]}>{i.snippet}</Text> : null}
                    <Text style={[typo('label', [paper, when].filter(Boolean).join(' · '), type.small.fontSize, type.small.lineHeight), { color: t.icon, marginTop: 6 }]}>{[paper, when].filter(Boolean).join(' · ')}</Text>
                    {news.sikh ? <Text style={[typo('bodyStrong', T.readFull, type.small.fontSize, type.small.lineHeight), { color: t.ink, marginTop: 6 }]}>{T.readFull}</Text> : null}
                  </Pressable>
                );
              })}
            </ListGroup>
          )}
          <Credit>{T.intro}</Credit>
        </>
      ) : null}
    </Screen>
  );
}

// One quiet line over the list with its step: when it was updated, with Refresh; how many political headlines the calm view
// left out, with Show all; or, with all shown, the way back to the calm view.
function Aside({ text, action, onPress }: { text?: string; action: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 4 }}>
      {text ? <Text style={[typo('small', text), { color: t.sub, flexShrink: 1 }]}>{text}</Text> : null}
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={text ? `${action}. ${text}` : action} hitSlop={8}
        style={({ pressed }) => ({ minHeight: MIN_TOUCH, minWidth: MIN_TOUCH, justifyContent: 'center', opacity: pressed ? 0.85 : 1 })}>
        <Text style={[typo('bodyStrong', action, type.small.fontSize, type.small.lineHeight), { color: t.ink, textDecorationLine: 'underline' }]}>{action}</Text>
      </Pressable>
    </View>
  );
}
