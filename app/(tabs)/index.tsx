import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { Button, column, fonts, ProgressBar, Screen, SectionTitle, type, useA11yPass, useTheme } from '@/ui';
import { decorative } from '@/a11y';
import { Icon, IconName } from '@/art/Icon';
import { API_URL, useContent } from '@/content';
import { HomeMorning } from '@/art/headers';
import { LEARN_TITLE, learnOn } from '@/learn/section';
import { useApp, todayKey } from '@/store';
import { NITNEM } from '@/data/nitnem';
import { useReaderState } from '@/readerState';
import { fraction } from '@/reader/position';
import { useSggsState } from '@/sggsState';
import { HomeRow } from '@/home/HomeRow';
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

// Home is a morning page: the picture and the day, today's Hukamnama, where you left off, then everything else.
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

  // Continue from Ang: only once an Ang has been read. Shown above Continue reading when it was read more
  // recently than the bani.
  const showAng = on('sggs') && sggsReady && ss.lastAng != null;
  const angFirst = showAng && ss.lastAt > (lastBani?.at ?? 0);
  const angRow = showAng ? (
    <HomeRow
      icon="library"
      onPress={() => router.push({ pathname: '/sggs', params: { ang: String(ss.lastAng) } })}
      accessibilityLabel={`Continue from Ang ${ss.lastAng}${ss.lastAt ? ', ' + readAgo(ss.lastAt) : ''}`}
    >
      <Text style={[type.small, { color: t.sub }]}>Guru Granth Sahib</Text>
      <Text style={[type.heading, { color: t.ink }]}>Continue from Ang {ss.lastAng}</Text>
      {ss.lastAt ? <Text style={[type.small, { color: t.sub }]}>{readAgo(ss.lastAt)}</Text> : null}
    </HomeRow>
  ) : null;

  return (
    <Screen top style={column}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Text accessibilityRole="header" style={[type.heading, { color: t.ink }]}>{c.appName}</Text>
          <Text style={[type.small, { color: t.sub }]}>{c.tagline}</Text>
        </View>
        {/* Search (feat_search): renders nothing while it is off. */}
        <SearchButton />
      </View>
      <HomeMorning style={{ marginTop: 16, maxWidth: 440, alignSelf: 'center' }} />
      <Text style={[type.display, styles.centred, { fontFamily: fonts.serifItalic, color: t.ink, marginTop: 8 }]}>{greeting(today.getHours())}</Text>
      <Text style={[type.body, styles.centred, { color: t.sub }]}>
        {today.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
      </Text>

      {c.maintenance ? (
        <View style={[styles.note, { backgroundColor: t.sand }]}>
          <Icon name="construct-outline" size={22} color={t.icon} />
          <Text style={[type.bodyStrong, { color: t.ink, flex: 1 }]}>{c.maintenance}</Text>
        </View>
      ) : null}
      {notes.map((a) => (
        <View key={a.id} style={[styles.note, { backgroundColor: t.mint }]}>
          <Icon name="megaphone-outline" size={22} color={t.icon} />
          <View style={{ flex: 1 }}>
            <Text style={[type.bodyStrong, { color: t.ink }]}>{a.title}</Text>
            {a.body ? <Text style={[type.body, { color: t.sub }]}>{a.body}</Text> : null}
          </View>
        </View>
      ))}

      {on('hukamnama') ? (
        <View style={{ alignItems: 'center', marginTop: 36 }}>
          <Text accessibilityRole="header" style={[type.title, styles.centred, { color: t.ink }]}>Today's Hukamnama</Text>
          <Text style={[type.reading, styles.centred, { color: t.sub, marginTop: 4, marginBottom: 16 }]}>Begin the day with the daily message</Text>
          <Button title="Read now" tone="accent" icon="arrow-forward" style={{ minWidth: 200 }} onPress={() => router.push(on('daily_hukamnama') && API_URL ? '/daily-hukamnama' : '/hukamnama')} />
        </View>
      ) : null}

      <View style={{ marginTop: 36 }}>
        {angFirst ? angRow : null}
        {showContinue ? (
          <HomeRow icon="bookmark" onPress={openBani} accessibilityLabel={`${lastBani || oldBani ? 'Continue' : 'Start'} reading ${bani.title}${lastBani ? ', ' + readAgo(lastBani.at) : ''}${pct > 0 && pct < 1 ? `, ${Math.round(pct * 100)}% read` : ''}`}>
            <Text style={[type.small, { color: t.sub }]}>{lastBani || oldBani ? 'Continue reading' : 'Start reading'}</Text>
            <Text style={[type.heading, { color: t.ink }]}>{bani.title}</Text>
            {lastBani ? <Text style={[type.small, { color: t.sub }]}>{readAgo(lastBani.at)}</Text> : null}
            {pct > 0 && pct < 1 ? <View style={{ marginTop: 8 }}><ProgressBar value={pct} /></View> : null}
          </HomeRow>
        ) : null}
        {!angFirst ? angRow : null}
        {showSimran ? (
          <HomeRow icon="mala" onPress={() => router.push('/simran')} accessibilityLabel={`Simran today, ${done} of ${goal}`}>
            <Text style={[type.small, { color: t.sub }]}>Simran today</Text>
            <Text style={[type.heading, { color: t.ink, marginBottom: 6 }]}>{done} of {goal}</Text>
            <ProgressBar value={done / goal} />
          </HomeRow>
        ) : null}
        <ContinueListening />
        <NextUp />
        {/* News (owner request v4, part 3a): easy to find from Home, on phones and on the desktop web alike. */}
        {on('news') && API_URL ? (
          <HomeRow icon="newspaper" onPress={() => router.push('/news')} accessibilityLabel="News: Sikh and Punjabi headlines, and the Photo Gallery">
            <Text style={[type.heading, { color: t.ink }]}>News</Text>
            <Text style={[type.small, { color: t.sub }]}>Sikh and Punjabi headlines, and the Photo Gallery</Text>
          </HomeRow>
        ) : null}
      </View>

      <StoryOfTheDay />

      <SectionTitle title="Explore" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {on('news') && API_URL ? <Explore icon="newspaper" label="News" href="/news" /> : null}
        {on('sggs') ? <Explore icon="library" label="Guru Granth Sahib" href="/sggs" /> : null}
        {on('sakhis') ? <Explore icon="chatbubbles" label="Sakhis" href="/sakhis" /> : null}
        {on('gurus') ? <Explore icon="people" label="The Gurus" href="/gurus" /> : null}
        {on('history') ? <Explore icon="library-outline" label="Sikh History" href="/history" /> : null}
        {on('calendar') ? <Explore icon="calendar" label="Calendar" href="/calendar" /> : null}
        {on('gurdwaras') ? <Explore icon="location" label="Gurdwaras" href="/gurdwaras" /> : null}
        {learnOn(on) ? <Explore icon="text" label={LEARN_TITLE} href="/learn" /> : null}
        {on('names') ? <Explore icon="happy" label="Baby names" href="/names" /> : null}
        {on('harmonium') ? <Explore icon="musical-notes" label="Learn Harmonium" href="/harmonium" /> : null}
        {on('familytree') ? <Explore icon="git-network" label="Family tree" href="/familytree" /> : null}
      </View>
      <FeedbackLink screen="home" />
    </Screen>
  );
}

// Everything else, as a two-column index like the contents of a book.
function Explore({ icon, label, href }: { icon: IconName; label: string; href: Href }) {
  const t = useTheme();
  const a11y = useA11yPass();
  return (
    <Pressable
      onPress={() => router.push(href)}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.explore, { borderTopColor: t.line }, pressed && { backgroundColor: t.sand }]}
    >
      <View {...decorative(a11y)}><Icon name={icon} size={22} color={t.icon} /></View>
      <Text style={[type.label, { color: t.ink, flex: 1 }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  centred: { textAlign: 'center' },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 16, borderRadius: 12, marginTop: 16 },
  explore: { width: '50%', flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, paddingVertical: 10, paddingRight: 12, borderTopWidth: StyleSheet.hairlineWidth },
});
