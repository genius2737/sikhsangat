import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Button, Card, fonts, IconChip, P, ProgressBar, Row, Screen, SectionTitle, Tile, type, useTheme } from '@/ui';
import { API_URL, useContent } from '@/content';
import { HomeMorning } from '@/art/headers';
import { LEARN_TITLE, learnOn } from '@/learn/section';
import { useApp, todayKey } from '@/store';
import { NITNEM } from '@/data/nitnem';
import { useReaderState } from '@/readerState';
import { fraction } from '@/reader/position';
import { useSggsState } from '@/sggsState';
import NextUp from '@/home/NextUp';
import StoryOfTheDay from '@/home/StoryOfTheDay';
import ContinueListening from '@/listen/ContinueListening';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { SearchButton } from '@/search/SearchButton';

const greeting = (h: number) => (h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening');

// "Read 5 min ago", "Read yesterday", "Read 12 Oct"
function readAgo(at: number) {
  const min = Math.round((Date.now() - at) / 60000);
  if (min < 1) return 'Read just now';
  if (min < 60) return `Read ${min} min ago`;
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(at).setHours(0, 0, 0, 0)) / 86400000);
  if (days === 0) return `Read ${Math.round(min / 60)} h ago`;
  if (days === 1) return 'Read yesterday';
  if (days < 7) return `Read ${days} days ago`;
  return 'Read ' + new Date(at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

export default function Home() {
  const t = useTheme();
  const { content, on } = useContent();
  const { state } = useApp();
  const { state: rs } = useReaderState();
  const { state: ss, ready: sggsReady } = useSggsState();
  const c = content.config;
  const done = state.simran[todayKey()] || 0;
  const goal = state.settings.simranGoal;
  const notes = content.announcements.filter((a) => a.active !== 'no');
  const today = new Date();

  // Continue reading: the Nitnem bani read most recently. Progress saved before lastRead existed has no time,
  // so fall back to the last bani with saved progress (insertion order) and show no time.
  const lastBani = NITNEM.map((b) => ({ b, at: state.lastRead['bani:' + b.id] ?? 0 }))
    .filter((x) => x.at > 0)
    .sort((x, y) => y.at - x.at)[0];
  const oldKey = Object.keys(state.progress).filter((k) => k.startsWith('bani:')).pop();
  const oldBani = NITNEM.find((b) => 'bani:' + b.id === oldKey);
  const bani = lastBani?.b ?? oldBani ?? NITNEM[0];
  const openBani = () => router.push({ pathname: '/bani/[id]', params: { id: String(bani.id), title: bani.title } });
  const showSimran = on('simran');
  const showContinue = on('nitnem') && !!bani;
  const pct = fraction(rs.pos['bani:' + bani.id]);

  // Continue from Ang: only once an Ang has been read. Shown above the Simran / Continue reading row
  // when it was read more recently than the bani.
  const showAng = on('sggs') && sggsReady && ss.lastAng != null;
  const angFirst = showAng && ss.lastAt > (lastBani?.at ?? 0);
  const angCard = showAng ? (
    <Card
      onPress={() => router.push({ pathname: '/sggs', params: { ang: String(ss.lastAng) } })}
      accessibilityLabel={`Continue from Ang ${ss.lastAng}${ss.lastAt ? ', ' + readAgo(ss.lastAt) : ''}`}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
    >
      <IconChip icon="library" size={36} />
      <View style={{ flex: 1 }}>
        <Text style={[type.label, { color: t.sub }]}>Guru Granth Sahib</Text>
        <Text style={[type.heading, { color: t.ink, marginTop: 2 }]}>Continue from Ang {ss.lastAng}</Text>
        {ss.lastAt ? <Text style={[type.small, { color: t.sub, marginTop: 2 }]}>{readAgo(ss.lastAt)}</Text> : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color={t.sub} />
    </Card>
  ) : null;

  return (
    <Screen top>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={[type.title, { fontFamily: fonts.serifItalic, color: t.sub, flex: 1 }]}>{greeting(today.getHours())}</Text>
        {/* Search (feat_search): renders nothing while it is off. */}
        <SearchButton />
      </View>
      <Text accessibilityRole="header" style={[type.display, { color: t.ink, marginTop: 2 }]}>{c.appName}</Text>
      <P muted>{c.tagline}</P>
      <HomeMorning style={{ marginTop: 12, marginBottom: 20, maxWidth: 440, alignSelf: 'center' }} />

      {c.maintenance ? (
        <Card tone="sand" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Ionicons name="construct-outline" size={20} color={t.icon} />
          <P style={{ flex: 1, fontFamily: fonts.bold }}>{c.maintenance}</P>
        </Card>
      ) : null}
      {notes.map((a) => (
        <Card key={a.id} tone="mint" style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 12 }}>
          <Ionicons name="megaphone-outline" size={20} color={t.icon} style={{ marginTop: 2 }} />
          <View style={{ flex: 1 }}>
            <Text style={[type.bodyStrong, { color: t.ink }]}>{a.title}</Text>
            {a.body ? <P muted>{a.body}</P> : null}
          </View>
        </Card>
      ))}

      {on('hukamnama') ? (
        <Card tone="navy" style={{ padding: 20 }}>
          <Text style={[type.overline, { color: t.accent }]}>TODAY'S HUKAMNAMA</Text>
          <Text style={[type.title, { color: t.onNavy, marginTop: 8 }]}>Begin the day with the daily message</Text>
          <P muted style={{ marginTop: 6, marginBottom: 16 }}>
            {today.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
          </P>
          <Button title="Read now" tone="accent" icon="arrow-forward" style={{ alignSelf: 'flex-start' }} onPress={() => router.push(on('daily_hukamnama') && API_URL ? '/daily-hukamnama' : '/hukamnama')} />
        </Card>
      ) : null}

      {/* News (owner request v4, part 3a): easy to find from Home, on phones and on the desktop web alike. */}
      {on('news') && API_URL ? (
        <Card onPress={() => router.push('/news')} accessibilityLabel="News: Sikh and Punjabi headlines, and the Photo Gallery">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 }}>
            <IconChip icon="newspaper" tone="sand" />
            <View style={{ flex: 1 }}>
              <Text style={[type.label, { color: t.ink, fontSize: 16 }]}>News</Text>
              <Text style={[type.small, { color: t.sub }]}>Sikh and Punjabi headlines, and the Photo Gallery</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={t.sub} />
          </View>
        </Card>
      ) : null}

      <NextUp />

      {angFirst ? angCard : null}
      {showSimran || showContinue ? (
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {showSimran ? (
            <Card style={{ flex: 1 }} onPress={() => router.push('/simran')} accessibilityLabel={`Simran today, ${done} of ${goal}`}>
              <IconChip icon="radio-button-on" tone="mint" size={36} />
              <Text style={[type.label, { color: t.sub, marginTop: 10 }]}>Simran today</Text>
              <Text style={[type.heading, { color: t.ink, marginVertical: 4 }]}>{done} <Text style={[type.small, { color: t.sub }]}>of {goal}</Text></Text>
              <ProgressBar value={done / goal} />
            </Card>
          ) : null}
          {showContinue ? (
            <Card style={{ flex: 1 }} onPress={openBani} accessibilityLabel={`${lastBani || oldBani ? 'Continue' : 'Start'} reading ${bani.title}${lastBani ? ', ' + readAgo(lastBani.at) : ''}${pct > 0 && pct < 1 ? `, ${Math.round(pct * 100)}% read` : ''}`}>
              <IconChip icon="bookmark" size={36} />
              <Text style={[type.label, { color: t.sub, marginTop: 10 }]}>{lastBani || oldBani ? 'Continue reading' : 'Start reading'}</Text>
              <Text numberOfLines={2} style={[type.heading, { color: t.ink, marginTop: 4 }]}>{bani.title}</Text>
              {lastBani ? <Text style={[type.small, { color: t.sub, marginTop: 2 }]}>{readAgo(lastBani.at)}</Text> : null}
              {pct > 0 && pct < 1 ? <View style={{ marginTop: 8 }}><ProgressBar value={pct} /></View> : null}
            </Card>
          ) : null}
        </View>
      ) : null}
      {!angFirst ? angCard : null}
      <ContinueListening />

      <StoryOfTheDay />
      <SectionTitle title="Explore" />
      <Row>
        {on('news') && API_URL ? <Tile icon="newspaper" label="News" href="/news" /> : null}
        {on('sggs') ? <Tile icon="library" label="Guru Granth Sahib" href="/sggs" /> : null}
        {on('sakhis') ? <Tile icon="chatbubbles" label="Sakhis" href="/sakhis" /> : null}
        {on('gurus') ? <Tile icon="people" label="The Gurus" href="/gurus" /> : null}
        {on('history') ? <Tile icon="library-outline" label="Sikh History" href="/history" /> : null}
        {on('calendar') ? <Tile icon="calendar" label="Calendar" href="/calendar" /> : null}
        {on('gurdwaras') ? <Tile icon="location" label="Gurdwaras" href="/gurdwaras" /> : null}
        {learnOn(on) ? <Tile icon="text" label={LEARN_TITLE} href="/learn" /> : null}
        {on('names') ? <Tile icon="happy" label="Baby names" href="/names" /> : null}
        {on('harmonium') ? <Tile icon="musical-notes" label="Learn Harmonium" href="/harmonium" /> : null}
        {on('familytree') ? <Tile icon="git-network" label="Family tree" href="/familytree" /> : null}
      </Row>
      <FeedbackLink screen="home" />
    </Screen>
  );
}
