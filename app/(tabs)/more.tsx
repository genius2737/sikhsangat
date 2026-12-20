import React from 'react';
import { ArchTile, column, Screen } from '@/ui';
import { API_URL, useContent } from '@/content';
import { LEARN_TITLE, learnOn } from '@/learn/section';
import { TileGroup } from '@/page/parts';
import { useChrome } from '@/chrome/useChrome';
import { useRegroup } from '@/structure/tree';
import { SING_TITLE } from '@/kirtanlibrary/sing';

export default function More() {
  const { on } = useContent();
  const ct = useChrome();
  const regroup = useRegroup();
  return (
    <Screen style={column}>
      <TileGroup title={ct('Gurbani')}>
        {on('sggs') ? <ArchTile icon="library" label={ct('Guru Granth Sahib')} detail={ct('Read by Ang')} href="/sggs" /> : null}
        {on('sources') ? <ArchTile icon="albums" label={ct(regroup ? 'Granths' : 'Granths and Banis')} detail={ct(regroup ? 'Guru Granth Sahib and other Granths' : 'Every Gurbani source in one place')} href="/granths" /> : null}
        {on('hukamnama') ? <ArchTile icon="sunny" label={ct('Hukamnama')} detail={ct("Read today's message")} href="/hukamnama" /> : null}
        {on('daily_hukamnama') && API_URL ? <ArchTile icon="volume-high" label={ct("Today's Hukamnama")} detail={ct('Listen, from Sri Harmandir Sahib')} href="/daily-hukamnama" /> : null}
        {on('daily_quote') ? <ArchTile icon="image" label={ct('Pangti of the day')} detail={ct('Card and wallpaper')} href="/daily-quote" /> : null}
        {on('gutkas_pothi') ? <ArchTile icon="reader" label={ct('Gutkas and Pothi Sahib')} detail={ct('Nitnem, banis, Amrit Keertan, pothis')} href="/gutkas" /> : on('pothi') ? <ArchTile icon="book" label={ct('Kirtan Pothi')} detail={ct('Find a Shabad, read along')} href="/pothi" /> : null}
        {on('vyakhya') ? <ArchTile icon="headset-outline" label={ct('Vyakhya')} detail={ct('Katha of each bani and Ang')} href="/vyakhya" /> : null}
      </TileGroup>
      <TileGroup title={ct('Listen and watch')}>
        {on('kirtan_library') && API_URL ? <ArchTile icon="tanpura" label={ct('Kirtan library')} detail={ct('By raga and by ragi')} href="/kirtan-library" /> : null}
        {/* Sing Kirtan (owner request 20 Dec 2026): the kirtan karaoke and its sing-along tools, StarMaker-style. */}
        {on('kirtan_library') && API_URL ? <ArchTile icon="recording" label={ct(SING_TITLE)} detail={ct('Sing along with the ragi, karaoke style')} href="/kirtan-karaoke" /> : null}
        {on('paath_audio') ? <ArchTile icon="paath-audio" label={ct('Paath audio')} detail={ct('Listen, and follow along on every bani')} href="/paath" /> : null}
        {on('library') && API_URL ? <ArchTile icon="disc" label={ct('Library')} detail={ct('Kirtan, katha, dhadi')} href="/library" /> : null}
        {on('radio') ? <ArchTile icon="radio" label={ct('Radio')} detail={ct('SikhNet and Gurdwara channels')} href="/radio" /> : null}
        {on('amritvela') ? <ArchTile icon="sunrise" label={ct('Amritvela Trust')} detail={ct('Watch their live kirtan')} href="/amritvela" /> : null}
        {on('sikhnet_links') ? <ArchTile icon="musical-notes" label={ct('SikhNet Play')} detail={ct('SikhNet’s tracks, played in the app')} href={'/sikhnet-play' as never} /> : null}
        {on('katha') ? <ArchTile icon="mic-outline" label={ct('Katha')} detail={ct('Every orator, SikhNet and SikhLive.com')} href="/katha" /> : null}
        {on('videos') ? <ArchTile icon="videocam-outline" label={ct('Videos')} detail={ct('Golden Temple, katha and Sikh song videos')} href="/videos" /> : null}
        {on('speeches') ? <ArchTile icon="megaphone-outline" label={ct('Speeches')} detail={ct('Audio and video speeches')} href="/speeches" /> : null}
        {on('dhadi') ? <ArchTile icon="musical-note-outline" label={ct('Dhadi Vaar and SikhSong')} detail={ct('Every dhadi jatha, Sikh songs')} href="/dhadi" /> : null}
      </TileGroup>
      <TileGroup title={ct('Stories and history')}>
        {on('sakhis') ? <ArchTile icon="chatbubbles" label={ct('Sakhis')} detail={ct('Stories to learn from')} href="/sakhis" /> : null}
        {on('gurus') ? <ArchTile icon="people" label={ct('Gurus')} detail={ct('The ten Gurus')} href="/gurus" /> : null}
        {on('history') ? <ArchTile icon="time-outline" label={ct('Sikh History')} detail={ct('Gurus, family, Gursikhs, Bhagats, Sikh life')} href="/history" /> : null}
        {on('calendar') ? <ArchTile icon="calendar" label={ct('Calendar')} detail={ct('Gurpurabs and days')} href="/calendar" /> : null}
        {on('gurdwaras') ? <ArchTile icon="location" label={ct('Gurdwaras')} detail={ct('Find one nearby')} href="/gurdwaras" /> : null}
        {on('news') && API_URL ? <ArchTile icon="newspaper" label={ct('News')} detail={ct('Headlines from Punjabi and Sikh papers')} href="/news" /> : null}
      </TileGroup>
      <TileGroup title={ct('Learning and family')}>
        {learnOn(on) ? <ArchTile icon="text" label={ct(LEARN_TITLE)} detail={ct('Letters, words, reading and games')} href="/learn" /> : null}
        {on('harmonium') ? <ArchTile icon="vaja" label={ct('Learn Harmonium')} detail={ct('Keys, lessons and tunes')} href="/harmonium" /> : null}
        {on('names') ? <ArchTile icon="happy" label={ct('Baby names')} detail={ct('Names and meanings')} href="/names" /> : null}
        {on('familytree') ? <ArchTile icon="git-network" label={ct('Family tree')} detail={ct('Kept on this phone only')} href="/familytree" /> : null}
        {on('affirmations') ? <ArchTile icon="heart-outline" label={ct('Gentle reminders')} detail={ct('Short, kind words')} href="/affirmations" /> : null}
        {on('ask_ai') && API_URL ? <ArchTile icon="help-circle" label={ct('Ask Sangat Saathi')} detail={ct('Answers from Gurbani, with sources')} href="/ask" /> : null}
      </TileGroup>
      <TileGroup title={ct('Your app')}>
        {on('points') ? <ArchTile icon="diya" label={ct('Seva and streak')} detail={ct('Your diya, days and sangat')} href="/seva" /> : null}
        <ArchTile icon="heart" label={ct('Saved')} detail={ct('Banis and Angs you saved')} href="/favorites" />
        <ArchTile icon="settings" label={ct('Settings')} detail={ct('Reading, appearance, reminders')} href="/settings" />
        {on('credits_page') ? <ArchTile icon="information-circle" label={ct('Credits')} detail={ct('Pictures, fonts and text sources')} href="/credits" /> : null}
        {on('voice') ? <ArchTile icon="ear-outline" label={ct('Voice Tutor')} detail={ct('Lessons read aloud in Hindi')} href="/voice" /> : null}
        {on('accounts') && API_URL ? <ArchTile icon="cloud-upload" label={ct('Save my progress online')} detail={ct('Optional: take your lessons to a new phone')} href="/account" /> : null}
        {/* Send feedback (feat_feedback, off by default) needs the server to send to. */}
        {on('feedback') && API_URL ? <ArchTile icon="chatbox-ellipses" label={ct('Send feedback')} detail={ct('A mistake, a problem or an idea')} href={{ pathname: '/feedback', params: { from: 'more' } }} /> : null}
      </TileGroup>
    </Screen>
  );
}
