import React from 'react';
import { Href } from 'expo-router';
import { IconName, ListItem, Screen } from '@/ui';
import { API_URL, useContent } from '@/content';
import { LEARN_TITLE, learnOn } from '@/learn/section';
import { Group } from '@/page/parts';

type Entry = [show: boolean, icon: IconName, label: string, detail: string, href: Href];

// Everything else, as plain grouped lists (DESIGN.md): no tiles, one row per place, a group hidden when it is empty.
export default function More() {
  const { on } = useContent();
  const server = !!API_URL;
  const groups: [string, Entry[]][] = [
    ['Gurbani', [
      [on('sggs'), 'library', 'Guru Granth Sahib', 'Read by Ang', '/sggs'],
      // Granths and Banis (feat_sources, off by default): every BaniDB source, each under its own name.
      [on('sources'), 'albums', 'Granths and Banis', 'Every BaniDB source', '/granths'],
      [on('hukamnama'), 'sunny', 'Hukamnama', "Today's message", '/hukamnama'],
      // Today's Hukamnama (feat_daily_hukamnama, off by default): SGPC's audio with credit, text from BaniDB, archive. Needs the server.
      [on('daily_hukamnama') && server, 'volume-high', "Today's Hukamnama", 'Listen from Sri Harmandir Sahib', '/daily-hukamnama'],
      [on('pothi'), 'book', 'Kirtan Pothi', 'Find a Shabad, read along', '/pothi'],
      [on('vyakhya'), 'headset-outline', 'Vyakhya', 'Katha of each bani and Ang', '/vyakhya'],
    ]],
    ['Listen and watch', [
      // The Kirtan library is served by the backend (by raga and ragi), so it needs a server URL in this build.
      [on('kirtan_library') && server, 'musical-notes-outline', 'Kirtan library', 'By raga and by ragi', '/kirtan-library'],
      [on('paath_audio'), 'musical-notes-outline', 'Paath audio', 'Listen, and follow along on every bani', '/paath'],
      // The Library streams through the backend, so it needs a server URL in this build.
      [on('library') && server, 'headset', 'Library', 'Kirtan, katha, dhadi', '/library'],
      [on('radio'), 'radio', 'Radio', 'SikhNet and Gurdwara channels', '/radio'],
      [on('amritvela'), 'radio-outline', 'Amritvela Trust', 'Watch their live kirtan', '/amritvela'],
      // Separate folders of official SikhNet and SikhLive.com links, each behind its own switch (off by default):
      // Katha (feat_katha), Videos (feat_videos), Speeches (feat_speeches), Dhadi Vaar and SikhSong (feat_dhadi).
      [on('katha'), 'mic-outline', 'Katha', 'Every orator, SikhNet and SikhLive.com', '/katha'],
      [on('videos'), 'videocam-outline', 'Videos', 'Golden Temple, katha and Sikh song videos', '/videos'],
      [on('speeches'), 'megaphone-outline', 'Speeches', 'Audio and video speeches', '/speeches'],
      [on('dhadi'), 'musical-note-outline', 'Dhadi Vaar and SikhSong', 'Every dhadi jatha, Sikh songs', '/dhadi'],
    ]],
    ['Stories and history', [
      [on('sakhis'), 'chatbubbles', 'Sakhis', 'Stories to learn from', '/sakhis'],
      [on('gurus'), 'people', 'Gurus', 'The ten Gurus', '/gurus'],
      // Sikh History (feat_history, on): the one folder for the Gurus, their family, Gursikhs, chronology, Bhagats and Sikh life.
      [on('history'), 'library-outline', 'Sikh History', 'Gurus, family, Gursikhs, Bhagats, Sikh life', '/history'],
      [on('calendar'), 'calendar', 'Calendar', 'Gurpurabs and days', '/calendar'],
      [on('gurdwaras'), 'location', 'Gurdwaras', 'Find one nearby', '/gurdwaras'],
      // News (feat_news, off by default): headlines from Punjabi and Sikh papers, each opening the paper's own page.
      [on('news') && server, 'newspaper', 'News', 'Headlines from Punjabi and Sikh papers', '/news'],
    ]],
    ['Learning and family', [
      [learnOn(on), 'text', LEARN_TITLE, 'Letters, words, reading and games', '/learn'],
      [on('harmonium'), 'musical-notes', 'Learn Harmonium', 'Keys, lessons and tunes', '/harmonium'],
      [on('names'), 'happy', 'Baby names', 'Names and meanings', '/names'],
      [on('familytree'), 'git-network', 'Family tree', 'Kept on this phone only', '/familytree'],
      [on('affirmations'), 'sunny-outline', 'Subliminal Affirmation', 'Short, kind words', '/affirmations'],
      // Ask Sangat Saathi (feat_ask_ai, off by default): answered by the server, which also hides it while it has no key.
      [on('ask_ai') && server, 'help-circle', 'Ask Sangat Saathi', 'Answers from Gurbani, with sources', '/ask'],
    ]],
    ['Your app', [
      [true, 'bookmark', 'Saved', 'Banis and Angs you saved', '/favorites'],
      [true, 'settings', 'Settings', 'Reading, appearance, reminders', '/settings'],
      [on('voice'), 'volume-high', 'Voice Tutor', 'Lessons read aloud in Hindi', '/voice'],
      [on('accounts') && server, 'cloud-upload', 'Save my progress online', 'Optional: take your lessons to a new phone', '/account'],
      // Send feedback (feat_feedback, off by default) needs the server to send to.
      [on('feedback') && server, 'chatbox-ellipses', 'Send feedback', 'A mistake, a problem or an idea', { pathname: '/feedback', params: { from: 'more' } }],
    ]],
  ];
  return (
    <Screen>
      {groups.map(([title, entries]) => (
        <Group key={title} title={title}>
          {entries.filter((e) => e[0]).map(([, icon, label, detail, href]) => <ListItem key={label} icon={icon} label={label} detail={detail} href={href} />)}
        </Group>
      ))}
    </Screen>
  );
}
