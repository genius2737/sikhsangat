import React, { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { ArchTile, Screen } from '@/ui';
import { API_URL, useContent } from '@/content';
import { HOME_DETAIL as RAKHYA_DETAIL, HOME_TITLE as RAKHYA } from '@/rakhya/logic';
import { LEARN_TITLE, learnOn } from '@/learn/section';
import { TileGroup } from '@/page/parts';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { useAppLang } from '@/onboarding/store';
import { NAME as PRO, type Lang as ProLang } from '@/professionals/name';
import { useRegroup } from '@/structure/regroup';
import { SING_TITLE } from '@/kirtanlibrary/singTitle';
import { NAME_GURMUKHI, SUBTITLE } from '@/kirat/name';
import { ownWord } from '@/words/own';
import { useHeadings } from '@/library/hooks';
import { NITNEM_PATHS } from '@/library/logic';
import { useNewsReady } from '@/news/feed';
import { MOST_TITLE, shownSections, type MoreRoute } from '@/more/sections';
import { topTiles, NONE, type Used } from '@/more/used';
import { loadUsed, usedNow } from '@/more/usedStore';

// What this person opens most, as it was when More was opened: it does not change while they look at the page. null: still being
// read (a moment, once), so the tiles do not jump under a finger.
const READ_MS = 400;
function useMostNow(on: boolean): { used: Used; at: number } | null {
  const [most, setMost] = useState(() => (usedNow() ? { used: usedNow()!, at: Date.now() } : null));
  useFocusEffect(useCallback(() => {
    if (!on) return;
    let open = true;
    const take = () => { if (open) { open = false; setMost({ used: usedNow() ?? NONE, at: Date.now() }); } };
    if (usedNow()) { take(); return; }
    loadUsed().then(take);
    const late = setTimeout(take, READ_MS);
    return () => { open = false; clearTimeout(late); };
  }, [on]));
  return on ? most : { used: NONE, at: 0 };
}

export default function More() {
  const { on } = useContent();
  const ct = useChrome();
  const lang = useChromeLang();
  const proLang = (useAppLang() as ProLang) || 'en';
  const regroup = useRegroup();
  useNewsReady(); // the News list is on the phone before News is opened
  // The tile of the paths goes only when the Library says that it holds none (it stays without internet).
  const headings = useHeadings(on('library') && !!API_URL);
  const hasPaths = headings.load !== 'ready' || headings.data.some((h) => h.name === NITNEM_PATHS);
  // Every tile, by the place it opens (typed by MoreRoute, so none can be missing from or added past src/more/sections.ts).
  // Each keeps its own switch; Saved and Settings are always there. A tile that opens a page with a joined one in it
  // (JOINED in src/more/sections.ts) says so while both are on.
  const tiles: Record<MoreRoute, React.ReactNode> = {
    '/sggs': on('sggs') ? <ArchTile icon="library" label={ct('Guru Granth Sahib')} detail={ct('Read by Ang')} href="/sggs" /> : null,
    '/granths': on('sources') ? <ArchTile icon="albums" label={ct(regroup ? 'Granths' : 'Granths and Banis')} detail={ct(regroup ? 'Guru Granth Sahib and other Granths' : 'Every Gurbani source in one place')} href="/granths" /> : null,
    '/hukamnama': on('hukamnama') ? <ArchTile icon="sunny" label={ct('Hukamnama')} detail={ct(on('daily_hukamnama') && API_URL ? 'Read and listen, from Sri Harmandir Sahib' : "Read today's message")} href="/hukamnama" /> : null,
    '/daily-hukamnama': on('daily_hukamnama') && API_URL ? <ArchTile icon="volume-high" label={ct("Today's Hukamnama")} detail={ct('Listen, from Sri Harmandir Sahib')} href="/daily-hukamnama" /> : null,
    '/daily-quote': on('daily_quote') ? <ArchTile icon="image" label={ct('Pangti of the day')} detail={ct('Card and wallpaper')} href="/daily-quote" /> : null,
    '/status-cards': on('status_cards') ? <ArchTile icon="share-outline" label={ct('Status cards')} detail={ct('Gurbani line cards to share')} href="/status-cards" /> : null,
    // Sankat Mochan Shabad, with Rakhiya de Shabad in it (feat_rakhya): a feature of its own (owner, 29 Dec 2026).
    '/rakhya': on('rakhya') ? <ArchTile icon="shield-checkmark" label={ct(RAKHYA)} detail={ct(RAKHYA_DETAIL)} href={'/rakhya' as never} /> : null,
    '/gutkas': on('gutkas_pothi') ? <ArchTile icon="reader" label={ct('Gutkas and Pothi Sahib')} detail={ct('Nitnem, banis, Amrit Keertan, pothis')} href="/gutkas" /> : on('pothi') ? <ArchTile icon="book" label={ct('Kirtan Pothi')} detail={ct('Find a Shabad, read along')} href="/pothi" /> : null,
    '/vyakhya': on('vyakhya') ? <ArchTile icon="headset-outline" label={ct('Vyakhya')} detail={ct('Katha of each bani and Ang')} href="/vyakhya" /> : null,
    '/kirtan-library': on('kirtan_library') && API_URL ? <ArchTile icon="tanpura" label={ct('Kirtan library')} detail={ct('Kirtan and Shabads, by ragi or by raga')} href="/kirtan-library" /> : null,
    // Sing Kirtan (owner request 20 Dec 2026): the kirtan karaoke and its sing-along tools, StarMaker-style.
    '/kirtan-karaoke': on('kirtan_library') && API_URL ? <ArchTile icon="recording" label={ct(SING_TITLE)} detail={ct('Sing along with the ragi, karaoke style')} href="/kirtan-karaoke" /> : null,
    '/paath': on('paath_audio') ? <ArchTile icon="paath-audio" label={ct('Paath audio')} detail={ct('Listen, and follow along on every bani')} href="/paath" /> : null,
    '/library': on('library') && API_URL ? <ArchTile icon="disc" label={ct('Library')} detail={ct('Katha, dhadi, Sikh songs')} href="/library" /> : null,
    // The Library's folder of paths, beside Paath audio (owner, 29 Dec 2026).
    '/library/artists': on('library') && API_URL && hasPaths ? <ArchTile icon="bookmarks" label={ct(NITNEM_PATHS)} detail={ct('Recordings by reciter')} href={{ pathname: '/library/artists', params: { heading: NITNEM_PATHS } }} /> : null,
    '/sikhnet-play': on('sikhnet_links') ? <ArchTile icon="musical-notes" label={ct('SikhNet Play')} detail={ct('Kirtan from SikhNet')} href={'/sikhnet-play' as never} /> : null,
    '/radio': on('radio') ? <ArchTile icon="radio" label={ct('Radio')} detail={ct('Live kirtan, day and night')} href="/radio" /> : null,
    '/katha': on('katha') ? <ArchTile icon="mic-outline" label={ct('Katha')} detail={ct(on('vyakhya') ? 'Gurbani explained, by speaker or by bani' : 'Gurbani explained, by speaker')} href="/katha" /> : null,
    '/dhadi': on('dhadi') ? <ArchTile icon="musical-note-outline" label={ct('Dhadi Vaar and SikhSong')} detail={ct('Every dhadi jatha, Sikh songs')} href="/dhadi" /> : null,
    '/speeches': on('speeches') ? <ArchTile icon="megaphone-outline" label={ct('Speeches')} detail={ct('Audio and video speeches')} href="/speeches" /> : null,
    '/videos': on('videos') ? <ArchTile icon="videocam-outline" label={ct('Videos')} detail={ct('Golden Temple, katha and Sikh song videos')} href="/videos" /> : null,
    '/amritvela': on('amritvela') ? <ArchTile icon="sunrise" label={ct('Amritvela Trust')} detail={ct('Watch their live kirtan')} href="/amritvela" /> : null,
    // Meditative Gurbani (feat_meditative): calm simran and shabads in folders (owner, 29 Dec 2026).
    '/meditative': on('meditative') ? <ArchTile icon="flower" label={ct('Meditative Gurbani')} detail={ct('Calm simran and shabads')} href={'/meditative' as never} /> : null,
    '/learn': learnOn(on) ? <ArchTile icon="text" label={ct(LEARN_TITLE)} detail={ct('Letters, words, reading and games')} href="/learn" /> : null,
    '/harmonium': on('harmonium') ? <ArchTile icon="vaja" label={ct('Learn Harmonium')} detail={ct('Keys, lessons and tunes')} href="/harmonium" /> : null,
    '/voice': on('voice') ? <ArchTile icon="ear-outline" label={ct('Hear your lessons')} detail={ct('Punjabi and Harmonium lessons, read aloud')} short={ct('Read aloud')} href="/voice" /> : null,
    '/ask': on('ask_pages') ? <ArchTile icon="help-circle" label={ct('Ask Sangat Saathi')} detail={ct(on('ask_ai') && API_URL ? 'Answers from Gurbani, with sources' : 'Answers from the pages of this app')} href="/ask" /> : null,
    '/sakhis': on('sakhis') ? <ArchTile icon="chatbubbles" label={ct('Sakhis')} detail={ct('Stories to learn from')} href="/sakhis" /> : null,
    '/gurus': on('gurus') ? <ArchTile icon="people" label={ct('Gurus')} detail={ct('The ten Gurus')} href="/gurus" /> : null,
    '/history': on('history') ? <ArchTile icon="time-outline" label={ct('Sikh History')} detail={ct(on('sakhis') ? 'Gurus, Sakhis, Gursikhs, Bhagats, Sikh life' : 'Gurus, family, Gursikhs, Bhagats, Sikh life')} href="/history" /> : null,
    '/calendar': on('calendar') ? <ArchTile icon="calendar" label={ct('Calendar')} detail={ct('Gurpurabs and days')} href="/calendar" /> : null,
    '/gurdwaras': on('gurdwaras') ? <ArchTile icon="location" label={ct('Gurdwaras')} detail={ct('Find one nearby')} href="/gurdwaras" /> : null,
    '/news': on('news') && API_URL ? <ArchTile icon="newspaper" label={ct('News')} detail={ct('Headlines from Punjabi and Sikh papers')} href="/news" /> : null,
    '/names': on('names') ? <ArchTile icon="happy" label={ct('Baby names')} detail={ct('Names and meanings')} href="/names" /> : null,
    // Kirat (feat_kirat): jobs, businesses and services posted by the sangat; needs the server for the posts.
    '/kirat': on('kirat') && API_URL ? <ArchTile icon="business" label={ct('Kirat Kamai')} gurmukhi={lang === 'en' ? ownWord('pa', 'Kirat Kamai') ?? NAME_GURMUKHI : undefined} detail={ct(SUBTITLE)} href="/kirat" /> : null,
    // Punjabi and Sikh Professionals (feat_professionals): a directory, needs the server; its own words in three languages.
    '/professionals': on('professionals') && API_URL ? <ArchTile icon="person-add" label={PRO.title[proLang]} detail={PRO.detail[proLang]} href="/professionals" /> : null,
    '/familytree': on('familytree') ? <ArchTile icon="git-network" label={ct('Family tree')} detail={ct('Kept on this phone only')} href="/familytree" /> : null,
    '/favorites': <ArchTile icon="heart" label={ct('Saved')} detail={ct('Banis and Angs you saved')} href="/favorites" />,
    '/seva': on('points') ? <ArchTile icon="diya" label={ct('Seva and streak')} detail={ct('Daily paath record')} href="/seva" /> : null,
    '/affirmations': on('affirmations') ? <ArchTile icon="leaf" label={ct('Positive affirmations')} detail={ct('Short, kind words')} href="/affirmations" /> : null,
    '/account': on('accounts') && API_URL ? <ArchTile icon="cloud-upload" label={ct('Save my progress online')} detail={ct('Optional: take your lessons to a new phone')} href="/account" /> : null,
    '/settings': <ArchTile icon="settings" label={ct('Settings')} detail={ct('Text size, language, reminders')} href="/settings" />,
    // Send feedback (feat_feedback, off by default) needs the server to send to.
    '/feedback': on('feedback') && API_URL ? <ArchTile icon="chatbox-ellipses" label={ct('Send feedback')} detail={ct('A mistake, a problem or an idea')} href={{ pathname: '/feedback', params: { from: 'more' } }} /> : null,
    '/credits': on('credits_page') ? <ArchTile icon="information-circle" label={ct('Credits')} detail={ct('Pictures, fonts and text sources')} href="/credits" /> : null,
  };
  const most = useMostNow(on('more_used'));
  const top = most ? topTiles(most.used, (r) => !!tiles[r], most.at) : [];
  if (!most) return <Screen grid>{null}</Screen>;
  return (
    <Screen grid>
      {/* The tiles opened most (feat_more_used) stand first; they moved here from their sections, so none is there twice. */}
      {top.length ? (
        <TileGroup title={ct(MOST_TITLE)}>
          {top.map((r) => <React.Fragment key={r}>{tiles[r]}</React.Fragment>)}
        </TileGroup>
      ) : null}
      {/* More, in sections (14 Dec review: "40 buttons with no grouping"): src/more/sections.ts. A section whose tiles are
          all off is not shown. */}
      {shownSections((r) => !!tiles[r], top).map((s) => (
        <TileGroup key={s.id} title={ct(s.title)}>
          {s.routes.map((r) => <React.Fragment key={r}>{tiles[r]}</React.Fragment>)}
        </TileGroup>
      ))}
    </Screen>
  );
}
