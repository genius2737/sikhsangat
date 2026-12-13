import React from 'react';
import { ArchTile, column, Screen } from '@/ui';
import { API_URL, useContent } from '@/content';
import { LEARN_TITLE, learnOn } from '@/learn/section';
import { TileGroup } from '@/page/parts';

export default function More() {
  const { on } = useContent();
  return (
    <Screen style={column}>
      <TileGroup title="Gurbani">
        {on('sggs') ? <ArchTile icon="library" label="Guru Granth Sahib" detail="Read by Ang" href="/sggs" /> : null}
        {on('sources') ? <ArchTile icon="albums" label="Granths and Banis" detail="Every BaniDB source" href="/granths" /> : null}
        {on('hukamnama') ? <ArchTile icon="sunny" label="Hukamnama" detail="Today's message" href="/hukamnama" /> : null}
        {on('daily_hukamnama') && API_URL ? <ArchTile icon="volume-high" label="Today's Hukamnama" detail="Listen from Sri Harmandir Sahib" href="/daily-hukamnama" /> : null}
        {on('gutkas_pothi') ? <ArchTile icon="reader" label="Gutkas and Pothi Sahib" detail="Nitnem, banis, Amrit Keertan, pothis" href="/gutkas" /> : on('pothi') ? <ArchTile icon="book" label="Kirtan Pothi" detail="Find a Shabad, read along" href="/pothi" /> : null}
        {on('vyakhya') ? <ArchTile icon="headset-outline" label="Vyakhya" detail="Katha of each bani and Ang" href="/vyakhya" /> : null}
      </TileGroup>
      <TileGroup title="Listen and watch">
        {on('kirtan_library') && API_URL ? <ArchTile icon="tanpura" label="Kirtan library" detail="By raga and by ragi" href="/kirtan-library" /> : null}
        {on('paath_audio') ? <ArchTile icon="paath-audio" label="Paath audio" detail="Listen, and follow along on every bani" href="/paath" /> : null}
        {on('library') && API_URL ? <ArchTile icon="disc" label="Library" detail="Kirtan, katha, dhadi" href="/library" /> : null}
        {on('radio') ? <ArchTile icon="radio" label="Radio" detail="SikhNet and Gurdwara channels" href="/radio" /> : null}
        {on('amritvela') ? <ArchTile icon="sunrise" label="Amritvela Trust" detail="Watch their live kirtan" href="/amritvela" /> : null}
        {on('sikhnet_links') ? <ArchTile icon="musical-notes" label="SikhNet Play" detail="Links to SikhNet’s tracks" href={'/sikhnet-play' as never} /> : null}
        {on('katha') ? <ArchTile icon="mic-outline" label="Katha" detail="Every orator, SikhNet and SikhLive.com" href="/katha" /> : null}
        {on('videos') ? <ArchTile icon="videocam-outline" label="Videos" detail="Golden Temple, katha and Sikh song videos" href="/videos" /> : null}
        {on('speeches') ? <ArchTile icon="megaphone-outline" label="Speeches" detail="Audio and video speeches" href="/speeches" /> : null}
        {on('dhadi') ? <ArchTile icon="musical-note-outline" label="Dhadi Vaar and SikhSong" detail="Every dhadi jatha, Sikh songs" href="/dhadi" /> : null}
      </TileGroup>
      <TileGroup title="Stories and history">
        {on('sakhis') ? <ArchTile icon="chatbubbles" label="Sakhis" detail="Stories to learn from" href="/sakhis" /> : null}
        {on('gurus') ? <ArchTile icon="people" label="Gurus" detail="The ten Gurus" href="/gurus" /> : null}
        {on('history') ? <ArchTile icon="time-outline" label="Sikh History" detail="Gurus, family, Gursikhs, Bhagats, Sikh life" href="/history" /> : null}
        {on('calendar') ? <ArchTile icon="calendar" label="Calendar" detail="Gurpurabs and days" href="/calendar" /> : null}
        {on('gurdwaras') ? <ArchTile icon="location" label="Gurdwaras" detail="Find one nearby" href="/gurdwaras" /> : null}
        {on('news') && API_URL ? <ArchTile icon="newspaper" label="News" detail="Headlines from Punjabi and Sikh papers" href="/news" /> : null}
      </TileGroup>
      <TileGroup title="Learning and family">
        {learnOn(on) ? <ArchTile icon="text" label={LEARN_TITLE} detail="Letters, words, reading and games" href="/learn" /> : null}
        {on('harmonium') ? <ArchTile icon="vaja" label="Learn Harmonium" detail="Keys, lessons and tunes" href="/harmonium" /> : null}
        {on('names') ? <ArchTile icon="happy" label="Baby names" detail="Names and meanings" href="/names" /> : null}
        {on('familytree') ? <ArchTile icon="git-network" label="Family tree" detail="Kept on this phone only" href="/familytree" /> : null}
        {on('affirmations') ? <ArchTile icon="heart-outline" label="Subliminal Affirmation" detail="Short, kind words" href="/affirmations" /> : null}
        {on('ask_ai') && API_URL ? <ArchTile icon="help-circle" label="Ask Sangat Saathi" detail="Answers from Gurbani, with sources" href="/ask" /> : null}
      </TileGroup>
      <TileGroup title="Your app">
        {on('points') ? <ArchTile icon="diya" label="Seva and streak" detail="Your diya, days and sangat" href="/seva" /> : null}
        <ArchTile icon="bookmark" label="Saved" detail="Banis and Angs you saved" href="/favorites" />
        <ArchTile icon="settings" label="Settings" detail="Reading, appearance, reminders" href="/settings" />
        {on('voice') ? <ArchTile icon="ear-outline" label="Voice Tutor" detail="Lessons read aloud in Hindi" href="/voice" /> : null}
        {on('accounts') && API_URL ? <ArchTile icon="cloud-upload" label="Save my progress online" detail="Optional: take your lessons to a new phone" href="/account" /> : null}
        {/* Send feedback (feat_feedback, off by default) needs the server to send to. */}
        {on('feedback') && API_URL ? <ArchTile icon="chatbox-ellipses" label="Send feedback" detail="A mistake, a problem or an idea" href={{ pathname: '/feedback', params: { from: 'more' } }} /> : null}
      </TileGroup>
    </Screen>
  );
}
