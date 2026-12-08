import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { searchAny } from '@/keyboard/logic';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card, ListGroup, ListItem, MIN_TOUCH, Pill, Screen, SectionTitle, fonts, radius, type, useA11yPass, useTheme } from '@/ui';
import { decorative } from '@/a11y';
import { API_URL, useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { useListenItems } from '@/listen/hooks';
import NowPlaying from '@/listen/NowPlaying';
import EmbedCard, { type EmbedStation } from '@/listen/EmbedCard';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { KirtanLibraryView } from '@/kirtanlibrary/KirtanLibraryView';
import { ALL, facet, filterKirtan, linkHost, linkPlay, linkSubtitle, linkToItem, PLAY_TEXT, phaseLabel, subtitle, type ListenItem, type ListenKind, type ListenLink } from '@/listen/logic';
import { openLink as openOutside } from '@/links/open';

const SEGMENTS: { key: ListenKind; label: string; icon: 'radio' | 'musical-notes' }[] = [
  { key: 'radio', label: 'Radio', icon: 'radio' },
  { key: 'kirtan', label: 'Kirtan', icon: 'musical-notes' },
];

export default function Listen() {
  const t = useTheme();
  const a11y = useA11yPass();
  const { radio, kirtan, radioLinks, kirtanLinks } = useListenItems();
  const { on } = useContent();
  const { item: current, phase, saved, play, playList, toggle, pause, setTab } = useListen();
  // Radio (feat_radio) on: official https streams play here, official embed players show in a frame (linkPlay).
  const radioOn = on('radio');
  // Kirtan library (feat_kirtan_library) on: the Kirtan tab IS the Kirtan library (3,208 recordings by raga and ragi,
  // search, Karaoke, Play in the player bar), the same view and data as More > Kirtan library. Its Portals section holds
  // the Kirtan library list rows, so the old list and links below are not shown twice.
  const libraryHere = on('kirtan_library') && !!API_URL;
  const [playerRagi, setPlayerRagi] = useState<{ name: string } | null>(null); // a ragi chosen on the player card
  const [embedFor, setEmbedFor] = useState<EmbedStation | null>(null);
  // First visit: whichever segment has content. After that, the last one chosen.
  const [tab, setLocalTab] = useState<ListenKind>(() => saved.tab ?? (radio.length || radioLinks.length || !(kirtan.length || kirtanLinks.length) ? 'radio' : 'kirtan'));
  // Rows set to open the official page: the source's own page in the browser (the Amritvela row: the in-app screen).
  const [linkFailed, setLinkFailed] = useState<string | null>(null);
  const openLink = async (l: ListenLink) => {
    setLinkFailed(null);
    const how = linkPlay(l, radioOn);
    const it = how === 'stream' ? linkToItem(l) : null;
    if (it) { setEmbedFor(null); return current?.key === it.key ? toggle() : play(it); }
    // The station's own player in a frame: our player bar pauses, so two sounds never play at once.
    if (how === 'embed') { pause(); return setEmbedFor({ list: l.kind, id: l.id, title: l.title, credit: l.credit, embed: l.embed, url: l.url }); }
    if (l.amritvela && on('amritvela')) return router.push('/amritvela' as never);
    if (!openOutside(l.url, { title: l.title, source: l.credit })) setLinkFailed(`This link could not be opened in the app. You can visit ${linkHost(l.url)} yourself.`);
  };
  useEffect(() => { if (saved.tab) setLocalTab(saved.tab); }, [saved.tab]);
  const choose = (k: ListenKind) => { setLocalTab(k); setTab(k); };

  const [query, setQuery] = useState('');
  const [theme, setTheme] = useState(ALL);
  const [artist, setArtist] = useState(ALL);
  const themes = useMemo(() => facet(kirtan, 'theme'), [kirtan]);
  const artists = useMemo(() => facet(kirtan, 'artist'), [kirtan]);
  // A filter value the owner has since removed would hide everything; fall back to All.
  useEffect(() => { if (theme !== ALL && !themes.includes(theme)) setTheme(ALL); }, [themes, theme]);
  useEffect(() => { if (artist !== ALL && !artists.includes(artist)) setArtist(ALL); }, [artists, artist]);
  const shown = useMemo(() => searchAny(on('keypads'), query, (q) => filterKirtan(kirtan, { query: q, theme, artist })), [on, kirtan, query, theme, artist]);
  const filtered = !!query.trim() || theme !== ALL || artist !== ALL;

  const row = (it: ListenItem) => {
    const isCurrent = current?.key === it.key;
    const active = isCurrent && phase !== 'paused' && phase !== 'error';
    const state = isCurrent ? (phase === 'error' ? "Couldn't play" : phaseLabel[phase]) : '';
    return (
      <ListItem
        key={it.key}
        icon={it.kind === 'radio' ? 'radio-outline' : 'musical-notes-outline'}
        label={it.title}
        detail={state ? `${state} · ${subtitle(it)}` : subtitle(it)}
        // Kirtan rows play into the list shown, so playback goes on to another Shabad (src/listen/queue.ts); radio is live.
        onPress={() => (isCurrent ? toggle() : it.kind === 'kirtan' && shown.length > 1 && shown.some((x) => x.key === it.key)
          ? playList(shown, shown.findIndex((x) => x.key === it.key), { collection: 'kirtan' }) : play(it))}
        right={<Ionicons name={active ? 'pause-circle' : 'play-circle'} size={32} color={isCurrent ? t.icon : t.sub} accessibilityLabel={active ? 'Pause' : 'Play'} />}
      />
    );
  };

  const facetRow = (label: string, values: string[], value: string, set: (v: string) => void) =>
    values.length > 1 ? (
      <View style={{ marginBottom: 10 }}>
        <Text style={[type.overline, { color: t.sub, marginBottom: 6 }]}>{label}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 8 }}>
          {[ALL, ...values].map((v) => (
            <Pill key={v} label={v} active={value === v} onPress={() => set(v)} accessibilityLabel={`${label}: ${v}`} />
          ))}
        </ScrollView>
      </View>
    ) : null;

  const list = tab === 'radio' ? radio : kirtan;
  // Owner, 30 Nov 2026: a radio row is listed only when it plays inside the app (our player, its official player, or the
  // Amritvela screen); a station with only a website is not shown.
  const links = tab === 'radio' ? radioLinks.filter((l) => linkPlay(l, radioOn) !== 'page') : kirtanLinks;

  // A link to the source's own page or player: no play button, it opens there (credit on the line below the name).
  // With Radio on, a link with an official stream plays here (play button and state), one with an official embed
  // player opens it above the list; the rest open their own site.
  const linkRow = (l: ListenLink) => {
    const how = linkPlay(l, radioOn);
    const it = how === 'stream' ? linkToItem(l) : null;
    const isCurrent = !!it && current?.key === it.key;
    const active = isCurrent && phase !== 'paused' && phase !== 'error';
    const state = isCurrent ? (phase === 'error' ? "Couldn't play" : phaseLabel[phase]) : '';
    const icon = how === 'stream' ? (active ? 'pause-circle' : 'play-circle') : how === 'embed' ? 'radio-outline' : how === 'amritvela' && on('amritvela') ? 'chevron-forward' : 'open-outline';
    const a11y = how === 'stream' ? (active ? 'Pause' : 'Play') : how === 'embed' ? PLAY_TEXT.embedHere : "Opens the source's own page";
    return (
      <ListItem
        key={l.key}
        icon={l.kind === 'radio' ? 'radio-outline' : 'musical-notes-outline'}
        label={l.title}
        detail={[state, l.gurmukhi, linkSubtitle(l, radioOn)].filter(Boolean).join(' · ')}
        onPress={() => openLink(l)}
        right={<Ionicons name={icon} size={how === 'stream' ? 32 : 20} color={isCurrent ? t.icon : t.sub} accessibilityLabel={a11y} />}
      />
    );
  };

  return (
    <Screen>
      <NowPlaying ragiPage={{ follow: setPlayerRagi }} />
      {embedFor ? <EmbedCard key={embedFor.id} station={embedFor} onClose={() => setEmbedFor(null)} /> : null}

      <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: t.card, borderColor: t.line, borderWidth: 1, borderRadius: radius.pill, padding: 4, marginBottom: 16 }}>
        {SEGMENTS.map((s) => {
          const sel = tab === s.key;
          return (
            <Pressable
              key={s.key}
              onPress={() => choose(s.key)}
              accessibilityRole="tab"
              accessibilityLabel={a11y ? s.label : undefined}
              accessibilityState={{ selected: sel }} aria-selected={sel}
              style={{ flex: 1, minHeight: MIN_TOUCH, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: sel ? t.primary : 'transparent' }}
            >
              <Ionicons name={s.icon} size={16} color={sel ? t.onPrimary : t.icon} {...decorative(a11y)} />
              <Text style={[type.label, { color: sel ? t.onPrimary : t.ink }]}>{s.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {tab === 'kirtan' && libraryHere ? (
        <KirtanLibraryView embedded playerRagi={playerRagi} />
      ) : list.length === 0 && links.length === 0 ? (
        <Card tone="sand">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <Ionicons name="information-circle-outline" size={18} color={t.icon} />
            <Text style={[type.heading, { color: t.ink }]}>{tab === 'radio' ? 'No radio stations yet' : 'No kirtan yet'}</Text>
          </View>
          <Text style={[type.body, { color: t.ink }]}>
            {tab === 'radio' ? 'Radio stations will be shown here when they are added. Please check again soon.' : 'Kirtan recordings will be shown here when they are added. Please check again soon.'}
          </Text>
        </Card>
      ) : tab === 'radio' ? (
        radio.length ? <ListGroup>{radio.map(row)}</ListGroup> : null
      ) : kirtan.length === 0 ? null : (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: t.card, borderColor: t.line, borderWidth: 1, borderRadius: radius.chip, paddingHorizontal: 12, minHeight: MIN_TOUCH + 4, marginBottom: 12 }}>
            <Ionicons name="search" size={18} color={t.sub} />
            <TextBox
              value={query}
              onChangeText={setQuery}
              placeholder="Search by title"
              placeholderTextColor={t.sub}
              autoCorrect={false}
              returnKeyType="search"
              accessibilityLabel="Search kirtan by title"
              style={{ flex: 1, fontFamily: fonts.body, fontSize: 16, color: t.ink, paddingVertical: 10 }}
            />
            {query ? (
              <Pressable onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={10} style={{ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="close-circle" size={18} color={t.sub} />
              </Pressable>
            ) : null}
          </View>
          {facetRow('THEME', themes, theme, setTheme)}
          {facetRow('ARTIST', artists, artist, setArtist)}
          <Text style={[type.label, { color: t.sub, marginVertical: 8 }]}>{filtered ? `${shown.length} of ${kirtan.length}` : `${kirtan.length} recordings`}</Text>
          {shown.length ? (
            <ListGroup>{shown.map(row)}</ListGroup>
          ) : (
            <Card>
              <Text style={[type.body, { color: t.ink }]}>Nothing matches these filters.</Text>
              <Pressable onPress={() => { setQuery(''); setTheme(ALL); setArtist(ALL); }} accessibilityRole="button" style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}>
                <Text style={[type.label, { color: t.ink, textDecorationLine: 'underline' }]}>Clear filters</Text>
              </Pressable>
            </Card>
          )}
        </>
      )}
      {links.length && !(tab === 'kirtan' && libraryHere) ? (
        <>
          <SectionTitle title={tab === 'radio' ? (radioOn ? 'Stations from their broadcasters' : 'Stations on their own sites') : 'Kirtan on official sites'} />
          {linkFailed ? (
            <Card tone="sand" style={{ marginBottom: 12 }}>
              <Text accessibilityLiveRegion="polite" style={[type.body, { color: t.ink }]}>{linkFailed}</Text>
            </Card>
          ) : null}
          <ListGroup>{links.map(linkRow)}</ListGroup>
          <Text style={[type.small, { color: t.sub, marginTop: 8 }]}>{radioOn ? 'Those marked Plays here play in this app, straight from the broadcaster. The others open the source’s own website or player.' : 'These open on the source’s own website or player.'} Each is provided by the source named under it. We are not affiliated with them.</Text>
        </>
      ) : null}
      {/* More to listen: the Katha and Videos folders (feat_katha, feat_videos), also in More. */}
      {on('katha') || on('videos') ? (
        <>
          <SectionTitle title="More to listen" />
          <ListGroup>
            {on('katha') ? <ListItem icon="mic-outline" label="Katha" detail="Every orator, SikhNet and SikhLive.com" href={'/katha' as never} /> : null}
            {on('videos') ? <ListItem icon="videocam-outline" label="Videos" detail="Golden Temple, katha and Sikh song videos" href={'/videos' as never} /> : null}
          </ListGroup>
        </>
      ) : null}
      <FeedbackLink screen="listen" />
    </Screen>
  );
}
