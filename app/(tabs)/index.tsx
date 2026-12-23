import React, { useCallback, useEffect, useState } from 'react';
import { AppState, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { ArchGrid, ArchTile, Button, column, fonts, ProgressBar, Screen, SectionTitle, type, useTheme, usePolish, radius, typo, latinText } from '@/ui';
import { Icon } from '@/art/Icon';
import { PolishHero, QuickTiles } from '@/home/PolishHero';
import { calendarLine } from '@/review/sangrand';
import { API_URL, useContent } from '@/content';
import { HomeMorning } from '@/art/headers';
import { LEARN_TITLE, learnOn } from '@/learn/section';
import { SING_TITLE } from '@/kirtanlibrary/sing';
import { useApp, todayKey } from '@/store';
import { NITNEM } from '@/data/nitnem';
import { useReaderState } from '@/readerState';
import { fraction } from '@/reader/position';
import { useSggsState } from '@/sggsState';
import { HomeRow } from '@/home/HomeRow';
import { DASAM_TILE, dasamTileOn, liveKirtanLinks } from '@/home/liveKirtan';
import NextUp from '@/home/NextUp';
import NitnemNow from '@/home/NitnemNow';
import TodayBlock from '@/home/TodayBlock';
import StoryOfTheDay from '@/home/StoryOfTheDay';
import { RoutineCard } from '@/amritvela/RoutineCard';
import { isMorning } from '@/amritvela/routine';
import ContinueListening from '@/listen/ContinueListening';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { SearchButton } from '@/search/SearchButton';
import { SevaLink } from '@/points/SevaLink';
import { dateLocale, useChrome, useChromeLang } from '@/chrome/useChrome';
import EasyHome from '@/easy/EasyHome';
import { useDisplay } from '@/display/context';
import { listedSections, ROW_SECTIONS } from '@/display/home';
import type { HomeSection } from '@/display/logic';

type CT = (en: string, values?: Record<string, string | number>) => string;
const greeting = (h: number, ct: CT) => ct(h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening');

// "Read 5 min ago", "Read yesterday", "Read 12 Oct"
function readAgo(at: number, ct: CT, locale?: string) {
  const min = Math.round((Date.now() - at) / 60000);
  if (min < 1) return ct('Read just now');
  if (min < 60) return ct('Read {n} min ago', { n: min });
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(at).setHours(0, 0, 0, 0)) / 86400000);
  if (days === 0) return ct('Read {n} h ago', { n: Math.round(min / 60) });
  if (days === 1) return ct('Read yesterday');
  if (days < 7) return ct('Read {n} days ago', { n: days });
  return ct('Read {date}', { date: new Date(at).toLocaleDateString(locale, { day: 'numeric', month: 'short' }) });
}

// Home is a morning page: the picture and the day, today's Hukamnama, where you left off, then everything else.
// Easy mode (feat_easy_mode, off by default) swaps the full page for a short one with big rows.
export default function Home() {
  const { on } = useContent();
  return on('easy_mode') ? <EasyHome /> : <FullHome />;
}

function FullHome() {
  const t = useTheme();
  const polish = usePolish();
  const ct = useChrome();
  const lang = useChromeLang();
  const locale = dateLocale(lang);
  const { width } = useWindowDimensions();
  const { content, on } = useContent();
  const { state } = useApp();
  const { state: rs } = useReaderState();
  const { state: ss, ready: sggsReady } = useSggsState();
  const display = useDisplay();
  const c = content.config;
  const done = state.simran[todayKey()] || 0;
  const goal = state.settings.simranGoal;
  const notes = content.announcements.filter((a) => a.active !== 'no');
  // The day and hour are read again each time Home comes back into view, so the date and the morning card turn over.
  const [today, setToday] = useState(() => new Date());
  useFocusEffect(useCallback(() => { setToday(new Date()); }, []));
  // And when the app comes back to the front (Home left open overnight, opened again at Amritvela).
  useEffect(() => {
    const sub = AppState.addEventListener('change', (a) => { if (a === 'active') setToday(new Date()); });
    return () => sub.remove();
  }, []);
  // The Nanakshahi date (worked out by the app, src/review/sangrand.ts) beside today's date: with the Calendar or the
  // Today block on. It names no event, so it does not wait for the Calendar's days to be checked.
  const showCalendarLine = on('calendar') || on('home_today');

  // Continue reading: the Nitnem bani read most recently. Progress saved before lastRead existed has no time,
  // so fall back to the last bani with saved progress (insertion order) and show no time.
  const lastBani = NITNEM.map((b) => ({ b, at: state.lastRead['bani:' + b.id] ?? 0 }))
    .filter((x) => x.at > 0)
    .sort((x, y) => y.at - x.at)[0];
  const oldKey = Object.keys(state.progress).filter((k) => k.startsWith('bani:')).pop();
  const oldBani = NITNEM.find((b) => 'bani:' + b.id === oldKey);
  const bani = lastBani?.b ?? oldBani ?? NITNEM[0];
  const openBani = () => router.push({ pathname: '/bani/[id]', params: { id: String(bani.id), title: bani.title } });
  // In Punjabi the bani is named as BaniDB writes it.
  const baniName = lang === 'pa' && bani.gurmukhi ? bani.gurmukhi : bani.title;
  const openHukamnama = () => router.push(on('daily_hukamnama') && API_URL ? '/daily-hukamnama' : '/hukamnama');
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
      accessibilityLabel={`${ct('Continue from Ang {n}', { n: ss.lastAng ?? 0 })}${ss.lastAt ? ', ' + readAgo(ss.lastAt, ct, locale) : ''}`}
    >
      <Text style={[typo('small', ct('Guru Granth Sahib')), { color: t.sub }]}>{ct('Guru Granth Sahib')}</Text>
      <Text style={[typo('heading', ct('Continue from Ang {n}', { n: ss.lastAng ?? 0 })), { color: t.ink }]}>{ct('Continue from Ang {n}', { n: ss.lastAng ?? 0 })}</Text>
      {ss.lastAt ? <Text style={[typo('small', readAgo(ss.lastAt, ct, locale)), { color: t.sub }]}>{readAgo(ss.lastAt, ct, locale)}</Text> : null}
    </HomeRow>
  ) : null;

  // The page's sections, in the person's order (Settings > Display). Left alone, the order is the one below.
  const listed = listedSections(display.homeOrder, on, { polish, hasApi: !!API_URL }).filter((id) => !display.homeHidden.includes(id));
  const showReading = !display.homeHidden.includes('reading');
  const sections: Record<HomeSection, React.ReactNode> = {
    picture: polish ? (
      <>
        <PolishHero
          greeting={greeting(today.getHours(), ct)}
          date={today.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' }) + (showCalendarLine ? '\n' + calendarLine(today, ct, lang) : '')}
          hukamnama={on('hukamnama') ? { onPress: openHukamnama } : undefined}
          resume={showContinue && showReading ? { label: ct(lastBani || oldBani ? 'Continue reading' : 'Start reading'), title: baniName, onPress: openBani, progress: pct } : undefined}
        />
        <QuickTiles tiles={[
          ...(on('nitnem') ? [{ icon: 'book' as const, label: ct('Nitnem'), href: '/nitnem' }] : []),
          ...(on('sggs') ? [{ icon: 'library' as const, label: ct('Guru Granth Sahib'), href: '/sggs' }] : []),
          ...(on('simran') ? [{ icon: 'mala' as const, label: ct('Simran'), href: '/simran' }] : []),
          ...(on('calendar') ? [{ icon: 'calendar' as const, label: ct('Calendar'), href: '/calendar' }] : on('sakhis') ? [{ icon: 'chatbubbles' as const, label: ct('Sakhis'), href: '/sakhis' }] : []),
        ]} />
      </>
    ) : (
      <>
        <HomeMorning style={{ marginTop: 16, maxWidth: 440, alignSelf: 'center' }} />
        <Text style={[typo('display', greeting(today.getHours(), ct)), styles.centred, { color: t.ink, marginTop: 8 }, latinText(greeting(today.getHours(), ct)) && { fontFamily: fonts.serifItalic }]}>{greeting(today.getHours(), ct)}</Text>
        <Text style={[typo('body', today.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })), styles.centred, { color: t.sub }]}>
          {today.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })}
        </Text>
        {showCalendarLine ? <Text style={[typo('small', calendarLine(today, ct, lang)), styles.centred, { color: t.sub }]}>{calendarLine(today, ct, lang)}</Text> : null}
      </>
    ),
    hukamnama: (
      <View style={{ alignItems: 'center', marginTop: 36 }}>
        <Text accessibilityRole="header" style={[typo('title', ct("Today's Hukamnama")), styles.centred, { color: t.ink }]}>{ct("Today's Hukamnama")}</Text>
        <Text style={[typo('reading', ct('Begin the day with the daily message')), styles.centred, { color: t.sub, marginTop: 4, marginBottom: 16 }]}>{ct('Begin the day with the daily message')}</Text>
        <Button title={ct('Read now')} tone="accent" icon="arrow-forward" style={{ minWidth: Math.min(200, width - 40) }} onPress={openHukamnama} />
      </View>
    ),
    nitnemNow: <NitnemNow />,
    reading: (
      <>
        {angFirst ? angRow : null}
        {showContinue && !polish ? (
          <HomeRow icon="bookmark" onPress={openBani} accessibilityLabel={`${ct(lastBani || oldBani ? 'Continue reading' : 'Start reading')} ${baniName}${lastBani ? ', ' + readAgo(lastBani.at, ct, locale) : ''}${pct > 0 && pct < 1 ? ', ' + ct('{n}% read', { n: Math.round(pct * 100) }) : ''}`}>
            <Text style={[typo('small', ct(lastBani || oldBani ? 'Continue reading' : 'Start reading')), { color: t.sub }]}>{ct(lastBani || oldBani ? 'Continue reading' : 'Start reading')}</Text>
            <Text style={[typo('heading', baniName), { color: t.ink }]}>{baniName}</Text>
            {lastBani ? <Text style={[typo('small', readAgo(lastBani.at, ct, locale)), { color: t.sub }]}>{readAgo(lastBani.at, ct, locale)}</Text> : null}
            {pct > 0 && pct < 1 ? <View style={{ marginTop: 8 }}><ProgressBar value={pct} /></View> : null}
          </HomeRow>
        ) : null}
        {!angFirst ? angRow : null}
      </>
    ),
    simran: (
      <>
        {showSimran ? (
          <HomeRow icon="mala" onPress={() => router.push('/simran')} accessibilityLabel={`${ct('Simran today')}, ${ct('{done} of {goal}', { done, goal })}`}>
            <Text style={[typo('small', ct('Simran today')), { color: t.sub }]}>{ct('Simran today')}</Text>
            <Text style={[typo('heading', ct('{done} of {goal}', { done, goal })), { color: t.ink, marginBottom: 6 }]}>{ct('{done} of {goal}', { done, goal })}</Text>
            <ProgressBar value={done / goal} />
          </HomeRow>
        ) : null}
        <SevaLink />
      </>
    ),
    listening: (
      <>
        <ContinueListening />
        {/* With the Today block on, Next up is shown there, near the top. */}
        {on('home_today') ? null : <NextUp />}
        {/* Live kirtan (feat_home_live_kirtan): one tap to Radio or Amritvela Trust, each only while its screen is on. */}
        {liveKirtanLinks(on).map((l) => (
          <HomeRow key={l.key} icon={l.icon} onPress={() => router.push(l.href)} accessibilityLabel={`${ct('Live kirtan')}: ${ct(l.label)}, ${ct(l.detail)}`}>
            <Text style={[typo('small', ct('Live kirtan')), { color: t.sub }]}>{ct('Live kirtan')}</Text>
            <Text style={[typo('heading', ct(l.label)), { color: t.ink }]}>{ct(l.label)}</Text>
            <Text style={[typo('small', ct(l.detail)), { color: t.sub }]}>{ct(l.detail)}</Text>
          </HomeRow>
        ))}
      </>
    ),
    // News (owner request v4, part 3a): easy to find from Home, on phones and on the desktop web alike.
    news: (
      <HomeRow icon="newspaper" onPress={() => router.push('/news')} accessibilityLabel={`${ct('News')}: ${ct('Sikh and Punjabi headlines, and the Photo Gallery')}`}>
        <Text style={[typo('heading', ct('News')), { color: t.ink }]}>{ct('News')}</Text>
        <Text style={[typo('small', ct('Sikh and Punjabi headlines, and the Photo Gallery')), { color: t.sub }]}>{ct('Sikh and Punjabi headlines, and the Photo Gallery')}</Text>
      </HomeRow>
    ),
    story: <StoryOfTheDay />,
    explore: (
      <>
        <SectionTitle title={ct('Explore')} {...(polish ? { action: ct('View all'), onAction: () => router.push('/more') } : {})} />
        <ArchGrid>
          {on('news') && API_URL ? <ArchTile icon="newspaper" label={ct('News')} href="/news" /> : null}
          {on('sggs') ? <ArchTile icon="library" label={ct('Guru Granth Sahib')} href="/sggs" /> : null}
          {/* Dasam Granth (feat_home_dasam, needs Granths and Banis): our Dasam Bani source screen. */}
          {dasamTileOn(on) ? <ArchTile icon="book" label={ct('Dasam Granth')} onPress={() => router.push({ pathname: DASAM_TILE.pathname, params: DASAM_TILE.params })} /> : null}
          {on('sakhis') ? <ArchTile icon="chatbubbles" label={ct('Sakhis')} href="/sakhis" /> : null}
          {on('gurus') ? <ArchTile icon="people" label={ct('The Gurus')} href="/gurus" /> : null}
          {on('history') ? <ArchTile icon="time-outline" label={ct('Sikh History')} href="/history" /> : null}
          {on('calendar') ? <ArchTile icon="calendar" label={ct('Calendar')} href="/calendar" /> : null}
          {on('gurdwaras') ? <ArchTile icon="location" label={ct('Gurdwaras')} href="/gurdwaras" /> : null}
          {learnOn(on) ? <ArchTile icon="text" label={ct(LEARN_TITLE)} href="/learn" /> : null}
          {on('names') ? <ArchTile icon="happy" label={ct('Baby names')} href="/names" /> : null}
          {on('kirtan_library') && API_URL ? <ArchTile icon="recording" label={ct(SING_TITLE)} href="/kirtan-karaoke" /> : null}
          {on('harmonium') ? <ArchTile icon="vaja" label={ct('Learn Harmonium')} href="/harmonium" /> : null}
          {on('familytree') ? <ArchTile icon="git-network" label={ct('Family tree')} href="/familytree" /> : null}
        </ArchGrid>
      </>
    ),
  };

  // The owner's messages always show, after the first section.
  const messages = (
    <React.Fragment key="messages">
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
    </React.Fragment>
  );
  // Neighbouring rows are drawn as one group.
  const blocks: React.ReactNode[] = [];
  for (let i = 0; i < listed.length; i++) {
    const id = listed[i];
    if (ROW_SECTIONS.includes(id)) {
      const group = [id];
      while (ROW_SECTIONS.includes(listed[i + 1])) group.push(listed[++i]);
      blocks.push(<View key={id} style={{ marginTop: 36 }}>{group.map((g) => <React.Fragment key={g}>{sections[g]}</React.Fragment>)}</View>);
    } else blocks.push(<React.Fragment key={id}>{sections[id]}</React.Fragment>);
  }
  blocks.splice(1, 0, messages);
  // Today (feat_home_today): the next Gurpurab, the Hukamnama's first line and the Amritvela start, right under the picture.
  // The Amritvela routine (feat_amritvela_routine) in the morning hours (2 AM to noon): Start or Resume, one tap. It sits
  // under the Today block, or under the picture when that block is off.
  if (on('amritvela_routine') && on('nitnem') && isMorning(today.getHours())) blocks.splice(1, 0, <RoutineCard key="routine" />);
  if (on('home_today')) blocks.splice(1, 0, <TodayBlock key="today" />);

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
      {blocks}
      <FeedbackLink screen="home" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  centred: { textAlign: 'center' },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 16, borderRadius: radius.card, marginTop: 16 },
});
