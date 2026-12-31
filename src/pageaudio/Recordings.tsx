// A SikhNet Play or SikhLive.com page as our own screen (owner request, 19 Dec 2026): its recordings play in the app's
// own player (queue, mini player, lock screen where the player has it), its videos play on this screen, a YouTube
// video in YouTube's official player inside the app, and its albums and pages open as more of these screens. The other
// site and its app are never opened. Shown by app/view.tsx for every such link (src/pageaudio/logic.ts).
import React, { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, ListGroup, SectionTitle, column, type, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { PlayMark } from '@/listen/page';
import { StateNote } from '@/page/parts';
import { SearchBox } from '@/library/components';
import { WithSave } from '@/favourites/FavSheet';
import { saveLink, saveListen } from '@/favourites/recordings';
import { useListen } from '@/listen/PlayerProvider';
import { useOwnPlayer } from '@/inpage/hooks';
import { API_URL, useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { useChrome } from '@/chrome/useChrome';
import { openLink } from '@/links/open';
import { usePageAudio } from './hooks';
import { detailOf, playerItems, siteLabel, words, type Answer, type Track } from './logic';
import VideoPlayer from './VideoPlayer';

const FIRST = 40;
const fold = (s: string) => s.normalize('NFC').toLocaleLowerCase();

export default function Recordings({ url, title }: { url: string; title: string }) {
  const { view, retry } = usePageAudio(url);
  const lang = useAppLang();
  if (view.state === 'loading') return <ScrollView contentContainerStyle={[column, { padding: 16 }]}><StateNote kind="loading" body={words('loading', lang)} /></ScrollView>;
  if (view.state === 'failed') return <NotPlayable url={url} title={title} body={words(view.why, lang)} onRetry={view.why === 'noServer' || view.why === 'gone' ? undefined : retry} />;
  const a = view.answer;
  // A Flash-only page gets no Try again: asking again cannot make it play.
  if (!a.tracks.length && !a.folders.length) return a.oldPlayer === 'flash'
    ? <NotPlayable url={url} title={title} body={words('flash', lang, { s: siteLabel(a.site) })} />
    : <NotPlayable url={url} title={title} body={words('empty', lang)} onRetry={retry} />;
  return <List a={a} title={title} />;
}

// No dead end: Try again, the page itself inside the app's own viewer (phones), and a search of the app for the title.
function NotPlayable({ url, title, body, onRetry }: { url: string; title: string; body: string; onRetry?: () => void }) {
  const lang = useAppLang();
  const { on } = useContent();
  const q = title.trim().slice(0, 80);
  return (
    <ScrollView contentContainerStyle={[column, { padding: 16, gap: 10 }]}>
      <StateNote kind="error" body={body} />
      {onRetry ? <Button title={words('retry', lang)} icon="refresh" onPress={onRetry} /> : null}
      {Platform.OS !== 'web' ? (
        <Button title={words('showPage', lang)} icon="document-text-outline" tone="ghost"
          onPress={() => router.push({ pathname: '/view', params: { url, title, page: '1' } } as never)} />
      ) : null}
      {on('search') && q ? <Button title={words('search', lang, { t: q })} icon="search" tone="ghost" onPress={() => router.push({ pathname: '/search', params: { q } } as never)} /> : null}
    </ScrollView>
  );
}

function List({ a, title }: { a: Answer; title: string }) {
  const th = useTheme();
  const lang = useAppLang();
  const { item: current, phase, playList, toggle } = useListen();
  const items = useMemo(() => playerItems(a, title), [a, title]);
  const itemOf = useMemo(() => new Map(items.map((x) => [x.url, x])), [items]);
  const audio = useMemo(() => a.tracks.filter((t) => t.kind === 'audio'), [a]);
  const videos = useMemo(() => a.tracks.filter((t) => t.kind !== 'audio'), [a]);
  const ct = useChrome();
  const [q, setQ] = useState('');
  const [all, setAll] = useState<Record<string, boolean>>({});
  const [video, setVideo] = useState<string | null>(null);
  useOwnPlayer(!!video, () => setVideo(null)); // one sound at a time: the player at the foot, or another page, closes the video
  const [badVideo, setBadVideo] = useState<Record<string, boolean>>({});
  const words2 = fold(q).split(/\s+/).filter(Boolean);
  const match = (s: string) => !words2.length || words2.every((w) => fold(s).includes(w));
  const shownAudio = audio.filter((t) => match(`${t.title} ${t.artist} ${t.album}`));
  const shownFolders = a.folders.filter((f) => match(f.title));
  const heading = a.title || title;
  const site = siteLabel(a.site);
  const playing = (key: string) => !!current && current.key === key && phase === 'playing';

  const playAt = (t: Track) => {
    const i = items.findIndex((x) => x.url === t.audio);
    if (i < 0) return;
    if (current && current.key === items[i].key) { toggle(); return; }
    setVideo(null);
    playList(items, i, { collection: 'other' });
  };
  const more = (key: string, n: number) => (n > FIRST && !q.trim() ? (
    <Button title={all[key] ? ct('Show less') : `${ct('Show all')} (${n})`} tone="ghost" onPress={() => setAll({ ...all, [key]: !all[key] })} style={{ marginTop: 6 }} />
  ) : null);
  const cut = <T,>(key: string, list: T[]) => (all[key] || q.trim() ? list : list.slice(0, FIRST));

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 120, maxWidth: 900, width: '100%', alignSelf: 'center' }}>
      <Text accessibilityRole="header" style={[typo('heading', heading), { color: th.ink, fontSize: 22 }]}>{heading}</Text>
      {/* The page's only player is Flash: said plainly, with no button that could not work. Its other parts stay below. */}
      {a.oldPlayer === 'flash' ? <StateNote kind="error" body={words('flash', lang, { s: site })} style={{ marginTop: 12 }} /> : null}
      {items.length ? (
        <View style={{ flexDirection: 'row', marginTop: 12 }}>
          <Button title={`${words('playAll', lang)} (${items.length})`} icon="play" onPress={() => { setVideo(null); playList(items, 0, { collection: 'other' }); }} />
        </View>
      ) : null}
      {audio.length + a.folders.length > 20 ? <View style={{ marginTop: 14 }}><SearchBox value={q} onChange={setQ} placeholder={ct('Search this page')} /></View> : null}

      {shownAudio.length ? (
        <View style={{ marginTop: 16 }}>
          <SectionTitle title={`${words('recordings', lang)} · ${audio.length}`} />
          <ListGroup>
            {cut('audio', shownAudio).map((t) => {
              const key = `page:${t.audio}`;
              const now = !!current && current.key === key;
              const detail = detailOf(t);
              return (
                <WithSave key={t.audio} item={itemOf.get(t.audio) ? saveListen(itemOf.get(t.audio)!, API_URL) : null}>
                <Pressable onPress={() => playAt(t)} accessibilityRole="button"
                  accessibilityLabel={detail ? ct(playing(key) ? 'Pause {title}. {detail}' : 'Play {title}. {detail}', { title: t.title, detail }) : ct(playing(key) ? 'Pause {title}' : 'Play {title}', { title: t.title })} accessibilityState={{ selected: now }} aria-selected={now}
                  style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 6, paddingVertical: 10, backgroundColor: pressed ? th.sand : 'transparent' })}>
                  <View style={{ flex: 1 }}>
                    <Text style={[typo('label', t.title, 16), { color: th.ink }]}>{t.title}</Text>
                    {detail ? <Text style={[typo('small', detail), { color: th.sub }]}>{detail}</Text> : null}
                  </View>
                  <PlayMark playing={playing(key)} current={now} />
                </Pressable>
                </WithSave>
              );
            })}
          </ListGroup>
          {more('audio', shownAudio.length)}
        </View>
      ) : null}

      {videos.length && !q.trim() ? (
        <View style={{ marginTop: 20 }}>
          <SectionTitle title={`${words('videos', lang)} · ${videos.length}`} />
          <ListGroup>
            {videos.map((t) => {
              const open = video === t.audio;
              return (
                <View key={t.audio}>
                  <WithSave item={saveLink(t.audio, t.title, t.artist || site, { video: true })}>
                  <Pressable onPress={() => {
                    if (t.kind === 'embed') { openLink(t.audio, { title: t.title, source: site }); return; }
                    if (open) { setVideo(null); return; }
                    setVideo(t.audio);
                  }} accessibilityRole="button" accessibilityLabel={open ? `${words('close', lang)}: ${t.title}` : ct('Play {title}', { title: t.title })}
                    style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 6, paddingVertical: 10, backgroundColor: pressed ? th.sand : 'transparent' })}>
                    <View style={{ flex: 1 }}>
                      <Text style={[typo('label', t.title, 16), { color: th.ink }]}>{t.title}</Text>
                      {badVideo[t.audio] ? <Text style={[typo('small', ct("Couldn't play. Tap to try again.")), { color: th.sub }]}>{ct("Couldn't play. Tap to try again.")}</Text> : null}
                    </View>
                    <PlayMark icon={open ? 'close' : 'play'} current={open} />
                  </Pressable>
                  </WithSave>
                  {open ? (
                    <View style={{ paddingBottom: 12 }}>
                      <VideoPlayer url={t.audio} label={t.title} onFailed={() => { setBadVideo((b) => ({ ...b, [t.audio]: true })); setVideo(null); }} />
                    </View>
                  ) : null}
                </View>
              );
            })}
          </ListGroup>
        </View>
      ) : null}

      {shownFolders.length ? (
        <View style={{ marginTop: 20 }}>
          <SectionTitle title={`${words('more', lang)} · ${a.folders.length}`} />
          <ListGroup>
            {cut('folders', shownFolders).map((f) => (
              <WithSave key={f.url} item={saveLink(f.url, f.title, site)}>
              <Pressable onPress={() => router.push({ pathname: '/view', params: { url: f.url, title: f.title } } as never)} accessibilityRole="link"
                accessibilityLabel={`${f.title}. ${words('opens', lang)}`}
                style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 6, paddingVertical: 10, backgroundColor: pressed ? th.sand : 'transparent' })}>
                <View style={{ flex: 1 }}>
                  <Text style={[typo('label', f.title, 16), { color: th.ink }]}>{f.title}</Text>
                </View>
                <Icon name="chevron-forward" size={20} color={th.icon} />
              </Pressable>
              </WithSave>
            ))}
          </ListGroup>
          {more('folders', shownFolders.length)}
        </View>
      ) : null}

      {q.trim() && !shownAudio.length && !shownFolders.length ? <StateNote body={ct('Nothing matches.')} /> : null}
    </ScrollView>
  );
}
