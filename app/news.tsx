// News (feat_news, off by default): headlines from Punjabi and Sikh papers, read by the server from each paper's feed.
// Headlines only; a tap shows the paper's own page inside the app (src/links/open.ts), or our own story card when it
// cannot be shown. The owner's own items open our card with their text. Photo Gallery: app/news-gallery.tsx.
// The person's choices (topics, sources, alerts on or off, the calm view) are kept on this phone only.
// Opening the screen shows the list saved on this phone at once and loads the new one behind it (stale-while-revalidate;
// 14 Dec review: "loads after about 10 seconds"). The calm view (on by default) leaves out party-political headlines.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { useLines } from '@/display/lines';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GURMUKHI_LINE, ListGroup, ListItem, MIN_TOUCH, P, Screen, SectionTitle, SwitchRow, fonts, latinText, type, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { EmptyOffline, EmptySearch } from '@/art';
import { Credit, Tabs } from '@/listen/page';
import { StateNote } from '@/page/parts';
import { API_URL, useContent } from '@/content';
import { CACHE_KEY, DEFAULT_PREFS, PREFS_KEY, TEXT, calmList, cleanPrefs, readCache, savedFirst, hasGurmukhi, parseNews, shownTopic, timeAgo, toggle, visibleItems, type Item, type News, type Prefs } from '@/news/logic';
import { loadNews } from '@/news/feed';
import { canGetAlerts, turnOffAlerts, turnOnAlerts } from '@/news/push';
import { openLink } from '@/links/open';
import { SearchBox } from '@/library/components';
import { LIST_SEARCH_FLAG, listMatches } from '@/search/listFilter';
import { ScopedBox, useScopeQuery, useScopesOn } from '@/search/Scoped';
import { TEXT_OF } from '@/search/scopes';
import { filterRows } from '@/search/logic';
import { HomeButton } from '@/page/WayOn';
import { useChrome, useHeaderTitle, useSaid, useWords } from '@/chrome/useChrome';

// The search box names this page (M22), and still offers to search everywhere.
const NAME = { en: 'News', pa: 'ਖ਼ਬਰਾਂ', hi: 'समाचार' };

// A Hindi headline at 18 px keeps typo()'s Devanagari room (1.7) for its vowel signs, as a Gurmukhi one keeps GURMUKHI_LINE.
const HINDI_LINE_18 = Math.round(18 * 1.7);

export default function NewsScreen() {
  const t = useTheme();
  const T = useWords(TEXT), ct = useChrome(), say = useSaid();
  const tr = useHeaderTitle();
  const lines = useLines();
  const { on } = useContent();
  const [news, setNews] = useState<News | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [chosen, setTopic] = useState<string | null>(null);
  const [showChoices, setShowChoices] = useState(false);
  const [alertNote, setAlertNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [linkError, setLinkError] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null); // set while the list shown is the saved one (offline)
  const fresh = useRef(false); // a fresh list has arrived, so the saved one must not replace it
  const [typed, setQ] = useState('');
  const scopes = useScopesOn();
  const find = useScopeQuery('news');
  const enabled = on('news') && !!API_URL;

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

  const save = (p: Prefs) => { setPrefs(p); AsyncStorage.setItem(PREFS_KEY, JSON.stringify(p)).catch(() => {}); };
  const title = <Stack.Screen options={{ title: tr(TEXT.title) }} />;

  if (!on('news')) return <Screen>{title}<StateNote art={EmptySearch} body={T.off}><HomeButton /></StateNote></Screen>;
  if (!API_URL) return <Screen>{title}<StateNote art={EmptyOffline} body={T.noServer}><HomeButton /></StateNote></Screen>;

  const open = (i: Item) => {
    setLinkError(false);
    if (i.own) { router.push({ pathname: '/news-item', params: { id: i.id } }); return; }
    if (!openLink(i.link, { title: i.title, source: i.sourceName, snippet: i.snippet, published: i.published })) setLinkError(true);
  };

  const setAlerts = async (v: boolean) => {
    if (!news || busy) return;
    setBusy(true); setAlertNote(null);
    try {
      if (v) {
        const r = await turnOnAlerts(news.alerts);
        if (r === 'on') save({ ...prefs, alerts: true });
        else setAlertNote(r === 'denied' ? T.alertsDenied : r === 'unavailable' ? T.alertsUnavailable : T.alertsFailed);
      } else {
        if (await turnOffAlerts()) save({ ...prefs, alerts: false }); else setAlertNote(T.alertsFailed);
      }
    } finally { setBusy(false); }
  };

  const search = scopes || on(LIST_SEARCH_FLAG);
  const q = scopes ? find.q : typed;
  const topics = news ? news.topics.filter((x) => !prefs.hiddenTopics.includes(x.id)) : [];
  // A topic picked before the server's topics changed (Sikh news switched on or off) falls back to All.
  const topic = shownTopic(chosen, topics);
  const calm = calmList(news ? visibleItems(news.items, prefs, topic) : [], prefs.calm, news?.items);
  const visible = calm.items;
  const items = !search || !q.trim() ? visible : scopes ? filterRows(visible, q, TEXT_OF.news) : visible.filter((i) => listMatches(q, i.title, i.snippet, i.sourceName));
  const alertsPossible = !!news && on('news_alerts') && canGetAlerts(news.alerts);

  return (
    <Screen>
      {title}
      <P muted>{T.intro}</P>

      {/* M40: the Photo Gallery row shows once the owner has added a photo in the dashboard. */}
      {news && news.gallery > 0 ? (
        <View style={{ marginTop: 12 }}>
          <ListGroup><ListItem icon="images-outline" label={T.gallery} detail={T.galleryDetail(news.gallery)} onPress={() => router.push('/news-gallery')} /></ListGroup>
        </View>
      ) : null}

      {news ? (
        <Tabs role="button" items={[{ key: '', label: T.all }, ...topics.map((x) => ({ key: x.id, label: ct(x.label) }))]} value={topic ?? ''} onChange={(k) => setTopic(!k || topic === k ? null : k)} />
      ) : null}

      <Pressable onPress={() => setShowChoices(!showChoices)} accessibilityRole="button" accessibilityState={{ expanded: showChoices }} aria-expanded={showChoices}
        style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, opacity: pressed ? 0.85 : 1 })}>
        <Text style={[typo('bodyStrong', T.choose), { color: t.ink }]}>{T.choose}</Text>
        <Icon name={showChoices ? 'chevron-up' : 'chevron-down'} size={18} color={t.icon} />
      </Pressable>

      {showChoices && news ? (
        <View style={{ borderBottomWidth: 1, borderBottomColor: t.line, paddingBottom: 12 }}>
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
          {on('news_alerts') ? (
            <>
              <Text accessibilityRole="header" style={[typo('bodyStrong', T.alertsTitle), { color: t.ink, marginTop: 12 }]}>{T.alertsTitle}</Text>
              {alertsPossible || prefs.alerts ? (
                <SwitchRow label={T.alertsLabel} detail={T.alertsDetail(news.alerts.perDay)} value={prefs.alerts} disabled={busy} onChange={setAlerts} />
              ) : <P muted>{T.alertsUnavailable}</P>}
              {alertNote ? <Text accessibilityLiveRegion="polite" style={[typo('bodyStrong', alertNote, type.small.fontSize, type.small.lineHeight), { color: t.ink }]}>{alertNote}</Text> : null}
              <Text style={[typo('small', T.alertsPrivacy), { color: t.sub, marginTop: 6 }]}>{T.alertsPrivacy}</Text>
            </>
          ) : null}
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
      {savedAt ? <Text accessibilityLiveRegion="polite" style={[typo('bodyStrong', T.offlineNote(timeAgo(new Date(savedAt).toISOString(), Date.now())), type.small.fontSize, type.small.lineHeight), { color: t.ink }]}>{T.offlineNote(timeAgo(new Date(savedAt).toISOString(), Date.now()))}</Text> : null}

      {news ? (
        <>
          <SectionTitle title={news.fetchedAt ? T.updated(timeAgo(news.fetchedAt, Date.now())) : T.latest} action={state === 'loading' ? undefined : T.refresh} onAction={() => refresh(true)} />
          {scopes ? <ScopedBox scope="other" name={NAME} query={find.query} setQuery={find.setQuery} placeholder={ct('Search headlines')} count={q ? items.length : null} />
            : search ? <SearchBox value={typed} onChange={setQ} placeholder={ct('Search headlines')} /> : null}
          {calm.hidden ? <CalmNote text={T.calmHidden(calm.hidden)} action={T.showAll} onPress={() => save({ ...prefs, calm: false })} /> : null}
          {!prefs.calm ? <CalmNote action={T.calmBack} onPress={() => save({ ...prefs, calm: true })} /> : null}
          {items.length === 0 ? scopes && q ? null : <StateNote art={EmptySearch} body={search && q.trim() && visible.length ? ct('Nothing matches.') : news.sikh ? T.sikhEmpty : T.empty} /> : (
            <ListGroup>
              {items.map((i) => {
                const g = hasGurmukhi(i.title);
                const when = say(timeAgo(i.published, Date.now()));
                return (
                  <Pressable key={i.id} onPress={() => open(i)} accessibilityRole="link" accessibilityLabel={`${i.title}. ${i.sourceName}. ${when}`} accessibilityHint={i.own ? T.opensOwn : news.sikh ? T.readFullHint(i.sourceName) : T.opensSite(i.sourceName)}
                    style={({ pressed }) => ({ minHeight: MIN_TOUCH, paddingHorizontal: 6, paddingVertical: 16, backgroundColor: pressed ? t.sand : 'transparent' })}>
                    <Text style={[typo('heading', i.title), { color: t.ink, fontSize: 18, lineHeight: g ? GURMUKHI_LINE(18) : latinText(i.title) ? 26 : HINDI_LINE_18 }]}>{i.title}</Text>
                    {i.snippet ? <Text numberOfLines={lines(2)} style={[typo('small', i.snippet), { color: t.sub, marginTop: 4 }]}>{i.snippet}</Text> : null}
                    <Text style={[typo('label', [i.sourceName, when].filter(Boolean).join(' · '), type.small.fontSize, type.small.lineHeight), { color: t.icon, marginTop: 6 }]}>{[i.sourceName, when].filter(Boolean).join(' · ')}</Text>
                    {news.sikh ? <Text style={[typo('bodyStrong', T.readFull, type.small.fontSize, type.small.lineHeight), { color: t.ink, marginTop: 6 }]}>{T.readFull}</Text> : null}
                  </Pressable>
                );
              })}
            </ListGroup>
          )}
          <Credit>{T.credit}</Credit>
        </>
      ) : null}
    </Screen>
  );
}

// One quiet line under the list's heading: how many political headlines the calm view left out, with Show all; or, with
// all shown, the way back to the calm view.
function CalmNote({ text, action, onPress }: { text?: string; action: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 4 }}>
      {text ? <Text style={[typo('small', text), { color: t.sub, flexShrink: 1 }]}>{text}</Text> : null}
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={text ? `${action}. ${text}` : action} hitSlop={8}
        style={({ pressed }) => ({ minHeight: MIN_TOUCH, justifyContent: 'center', opacity: pressed ? 0.85 : 1 })}>
        <Text style={[typo('bodyStrong', action, type.small.fontSize, type.small.lineHeight), { color: t.ink, textDecorationLine: 'underline' }]}>{action}</Text>
      </Pressable>
    </View>
  );
}
