// News (feat_news, off by default): headlines from Punjabi and Sikh papers, read by the server from each paper's feed.
// Headlines only; a tap shows the paper's own page inside the app (src/links/open.ts), or our own story card when it
// cannot be shown. The owner's own items open our card with their text. Photo Gallery: app/news-gallery.tsx.
// The person's choices (topics, sources, alerts on or off) are kept on this phone only.
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Stack, router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button, Card, IconChip, ListGroup, MIN_TOUCH, P, Pill, Row, Screen, SectionTitle, SwitchRow, fonts, type, useTheme } from '@/ui';
import { API_URL, useContent } from '@/content';
import { DEFAULT_PREFS, PREFS_KEY, TEXT as T, cleanPrefs, hasGurmukhi, parseNews, timeAgo, toggle, visibleItems, type Item, type News, type Prefs } from '@/news/logic';
import { canGetAlerts, turnOffAlerts, turnOnAlerts } from '@/news/push';
import { openLink } from '@/links/open';
import { SearchBox } from '@/library/components';
import { LIST_SEARCH_FLAG, listMatches } from '@/search/listFilter';

async function load(): Promise<News | null> {
  const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 15000);
  try {
    const r = await fetch(`${API_URL}/api/news`, { signal: ctl.signal });
    return r.ok ? parseNews(await r.json()) : null;
  } catch { return null; } finally { clearTimeout(timer); }
}

export default function NewsScreen() {
  const t = useTheme();
  const { on } = useContent();
  const [news, setNews] = useState<News | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [topic, setTopic] = useState<string | null>(null);
  const [showChoices, setShowChoices] = useState(false);
  const [alertNote, setAlertNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [linkError, setLinkError] = useState(false);
  const [q, setQ] = useState('');
  const enabled = on('news') && !!API_URL;

  const refresh = useCallback(async () => {
    setState('loading');
    const v = await load();
    setNews(v); setState(v ? 'ready' : 'failed');
  }, []);

  useEffect(() => {
    if (!enabled) return;
    AsyncStorage.getItem(PREFS_KEY).then((s) => { try { setPrefs(cleanPrefs(JSON.parse(s || 'null'))); } catch {} }).catch(() => {});
    refresh();
  }, [enabled, refresh]);

  const save = (p: Prefs) => { setPrefs(p); AsyncStorage.setItem(PREFS_KEY, JSON.stringify(p)).catch(() => {}); };
  const title = <Stack.Screen options={{ title: T.title }} />;

  if (!on('news')) return <Screen>{title}<Card><P>{T.off}</P></Card></Screen>;
  if (!API_URL) return <Screen>{title}<Card><P>{T.noServer}</P></Card></Screen>;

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

  const search = on(LIST_SEARCH_FLAG);
  const visible = news ? visibleItems(news.items, prefs, topic) : [];
  const items = search ? visible.filter((i) => listMatches(q, i.title, i.snippet, i.sourceName)) : visible;
  const topics = news ? news.topics.filter((x) => !prefs.hiddenTopics.includes(x.id)) : [];
  const alertsPossible = !!news && on('news_alerts') && canGetAlerts(news.alerts);

  return (
    <Screen>
      {title}
      <P muted>{T.intro}</P>

      <Card onPress={() => router.push('/news-gallery')} accessibilityLabel={`${T.gallery}. ${T.galleryDetail(news?.gallery ?? 0)}`} style={{ marginTop: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TOUCH }}>
          <IconChip icon="images-outline" />
          <View style={{ flex: 1 }}>
            <Text style={[type.label, { color: t.ink, fontSize: 16 }]}>{T.gallery}</Text>
            <Text style={[type.small, { color: t.sub }]}>{T.galleryDetail(news?.gallery ?? 0)}</Text>
          </View>
        </View>
      </Card>

      {news ? (
        <Row gap={8} style={{ marginTop: 12 }}>
          <Pill label={T.all} active={!topic} onPress={() => setTopic(null)} />
          {topics.map((x) => <Pill key={x.id} label={x.label} active={topic === x.id} onPress={() => setTopic(topic === x.id ? null : x.id)} />)}
        </Row>
      ) : null}

      <Pressable onPress={() => setShowChoices(!showChoices)} accessibilityRole="button" accessibilityState={{ expanded: showChoices }} aria-expanded={showChoices}
        style={({ pressed }) => ({ minHeight: MIN_TOUCH, justifyContent: 'center', marginTop: 8, opacity: pressed ? 0.85 : 1 })}>
        <Text style={[type.bodyStrong, { color: t.icon }]}>{`${T.choose} ${showChoices ? '▴' : '▾'}`}</Text>
      </Pressable>

      {showChoices && news ? (
        <Card>
          <Text style={[type.label, { color: t.sub }]}>{T.topics}</Text>
          {news.topics.map((x) => (
            <SwitchRow key={x.id} label={x.label} value={!prefs.hiddenTopics.includes(x.id)}
              onChange={() => { save({ ...prefs, hiddenTopics: toggle(prefs.hiddenTopics, x.id) }); if (topic === x.id) setTopic(null); }} />
          ))}
          <Text style={[type.label, { color: t.sub, marginTop: 12 }]}>{T.sources}</Text>
          {news.sources.map((x) => (
            <SwitchRow key={x.id} label={x.name} detail={x.lang} value={!prefs.hiddenSources.includes(x.id)}
              onChange={() => save({ ...prefs, hiddenSources: toggle(prefs.hiddenSources, x.id) })} />
          ))}
          {on('news_alerts') ? (
            <>
              <Text style={[type.label, { color: t.sub, marginTop: 12 }]}>{T.alertsTitle}</Text>
              {alertsPossible || prefs.alerts ? (
                <SwitchRow label={T.alertsLabel} detail={T.alertsDetail(news.alerts.perDay)} value={prefs.alerts} disabled={busy} onChange={setAlerts} />
              ) : <P muted>{T.alertsUnavailable}</P>}
              {alertNote ? <Text accessibilityLiveRegion="polite" style={[type.small, { color: t.ink, fontWeight: '700' }]}>{alertNote}</Text> : null}
              <Text style={[type.small, { color: t.sub, marginTop: 6 }]}>{T.alertsPrivacy}</Text>
            </>
          ) : null}
        </Card>
      ) : null}

      {state === 'loading' && !news ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 }}><ActivityIndicator color={t.icon} /><P muted>{T.loading}</P></View>
      ) : null}
      {state === 'failed' ? (
        <Card style={{ marginTop: 12 }}><P>{T.failed}</P><Button title={T.retry} tone="ghost" onPress={refresh} style={{ marginTop: 10 }} /></Card>
      ) : null}
      {linkError ? <Text accessibilityLiveRegion="polite" style={[type.small, { color: t.ink, fontWeight: '700' }]}>{T.linkFailed}</Text> : null}

      {news ? (
        <>
          <SectionTitle title={news.fetchedAt ? T.updated(timeAgo(news.fetchedAt, Date.now())) : T.title} action={state === 'loading' ? undefined : T.refresh} onAction={refresh} />
          {search ? <SearchBox value={q} onChange={setQ} placeholder="Search headlines" /> : null}
          {items.length === 0 ? <Card><P>{search && q.trim() && visible.length ? 'Nothing matches.' : T.empty}</P></Card> : (
            <ListGroup>
              {items.map((i) => {
                const g = hasGurmukhi(i.title);
                const when = timeAgo(i.published, Date.now());
                return (
                  <Pressable key={i.id} onPress={() => open(i)} accessibilityRole="link" accessibilityLabel={`${i.title}. ${i.sourceName}. ${when}`} accessibilityHint={i.own ? T.opensOwn : T.opensSite(i.sourceName)}
                    style={({ pressed }) => ({ minHeight: MIN_TOUCH, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: t.line, opacity: pressed ? 0.85 : 1 })}>
                    <Text style={[type.heading, g && { fontFamily: fonts.gurmukhi, lineHeight: 30 }, { color: t.ink, fontSize: 17 }]}>{i.title}</Text>
                    {i.snippet ? <Text numberOfLines={2} style={[type.small, hasGurmukhi(i.snippet) && { fontFamily: fonts.gurmukhi }, { color: t.sub, marginTop: 4 }]}>{i.snippet}</Text> : null}
                    <Text style={[type.small, { color: t.icon, marginTop: 6, fontWeight: '700' }]}>{[i.sourceName, when].filter(Boolean).join(' · ')}{' ›'}</Text>
                  </Pressable>
                );
              })}
            </ListGroup>
          )}
          <Text style={[type.small, { color: t.sub, marginTop: 12 }]}>{T.credit}</Text>
        </>
      ) : null}
    </Screen>
  );
}
