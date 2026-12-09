import React from 'react';
import { Href } from 'expo-router';
import { IconName, ListItem, Screen } from '@/ui';
import { API_URL, useContent } from '@/content';
import { LEARN_TITLE, learnOn } from '@/learn/section';
import { Group } from '@/page/parts';

// One place in the app, as a plain row (DESIGN.md: grouped lists, not tiles).
function FeatureCard(p: { icon: IconName; label: string; detail: string; href: Href; tone?: 'sand' | 'mint' }) {
  return <ListItem icon={p.icon} label={p.label} detail={p.detail} href={p.href} />;
}

export default function More() {
  const { on } = useContent();
  return (
    <Screen>
      <Group title="Gurbani">
        {on('sggs') ? <FeatureCard icon="library" label="Guru Granth Sahib" detail="Read by Ang" href="/sggs" /> : null}
        {on('sources') ? <FeatureCard icon="albums" label="Granths and Banis" detail="Every BaniDB source" href="/granths" tone="mint" /> : null}
        {on('hukamnama') ? <FeatureCard icon="sunny" label="Hukamnama" detail="Today's message" href="/hukamnama" /> : null}
        {on('daily_hukamnama') && API_URL ? <FeatureCard icon="volume-high" label="Today's Hukamnama" detail="Listen from Sri Harmandir Sahib" href="/daily-hukamnama" tone="sand" /> : null}
        {on('pothi') ? <FeatureCard icon="book" label="Kirtan Pothi" detail="Find a Shabad, read along" href="/pothi" tone="mint" /> : null}
        {on('vyakhya') ? <FeatureCard icon="headset-outline" label="Vyakhya" detail="Katha of each bani and Ang" href="/vyakhya" tone="mint" /> : null}
      </Group>
      <Group title="Listen and watch">
        {on('kirtan_library') && API_URL ? <FeatureCard icon="musical-notes-outline" label="Kirtan library" detail="By raga and by ragi" href="/kirtan-library" tone="mint" /> : null}
        {on('paath_audio') ? <FeatureCard icon="musical-notes-outline" label="Paath audio" detail="Listen, and follow along on every bani" href="/paath" tone="sand" /> : null}
        {on('library') && API_URL ? <FeatureCard icon="headset" label="Library" detail="Kirtan, katha, dhadi" href="/library" /> : null}
        {on('radio') ? <FeatureCard icon="radio" label="Radio" detail="SikhNet and Gurdwara channels" href="/radio" /> : null}
        {on('amritvela') ? <FeatureCard icon="radio-outline" label="Amritvela Trust" detail="Watch their live kirtan" href="/amritvela" tone="mint" /> : null}
        {on('katha') ? <FeatureCard icon="mic-outline" label="Katha" detail="Every orator, SikhNet and SikhLive.com" href="/katha" tone="sand" /> : null}
        {on('videos') ? <FeatureCard icon="videocam-outline" label="Videos" detail="Golden Temple, katha and Sikh song videos" href="/videos" /> : null}
        {on('speeches') ? <FeatureCard icon="megaphone-outline" label="Speeches" detail="Audio and video speeches" href="/speeches" tone="mint" /> : null}
        {on('dhadi') ? <FeatureCard icon="musical-note-outline" label="Dhadi Vaar and SikhSong" detail="Every dhadi jatha, Sikh songs" href="/dhadi" tone="sand" /> : null}
      </Group>
      <Group title="Stories and history">
        {on('sakhis') ? <FeatureCard icon="chatbubbles" label="Sakhis" detail="Stories to learn from" href="/sakhis" tone="mint" /> : null}
        {on('gurus') ? <FeatureCard icon="people" label="Gurus" detail="The ten Gurus" href="/gurus" tone="mint" /> : null}
        {on('history') ? <FeatureCard icon="library-outline" label="Sikh History" detail="Gurus, family, Gursikhs, Bhagats, Sikh life" href="/history" tone="sand" /> : null}
        {on('calendar') ? <FeatureCard icon="calendar" label="Calendar" detail="Gurpurabs and days" href="/calendar" /> : null}
        {on('gurdwaras') ? <FeatureCard icon="location" label="Gurdwaras" detail="Find one nearby" href="/gurdwaras" /> : null}
        {on('news') && API_URL ? <FeatureCard icon="newspaper" label="News" detail="Headlines from Punjabi and Sikh papers" href="/news" tone="sand" /> : null}
      </Group>
      <Group title="Learning and family">
        {learnOn(on) ? <FeatureCard icon="text" label={LEARN_TITLE} detail="Letters, words, reading and games" href="/learn" tone="mint" /> : null}
        {on('harmonium') ? <FeatureCard icon="musical-notes" label="Learn Harmonium" detail="Keys, lessons and tunes" href="/harmonium" tone="mint" /> : null}
        {on('names') ? <FeatureCard icon="happy" label="Baby names" detail="Names and meanings" href="/names" tone="mint" /> : null}
        {on('familytree') ? <FeatureCard icon="git-network" label="Family tree" detail="Kept on this phone only" href="/familytree" /> : null}
        {on('affirmations') ? <FeatureCard icon="sunny-outline" label="Subliminal Affirmation" detail="Short, kind words" href="/affirmations" /> : null}
        {on('ask_ai') && API_URL ? <FeatureCard icon="help-circle" label="Ask Sangat Saathi" detail="Answers from Gurbani, with sources" href="/ask" tone="sand" /> : null}
      </Group>
      <Group title="Your app">
        <ListItem icon="bookmark" label="Saved" detail="Banis and Angs you saved" href="/favorites" />
        <ListItem icon="settings" label="Settings" detail="Reading, appearance, reminders" href="/settings" />
        {on('voice') ? <ListItem icon="volume-high" label="Voice Tutor" detail="Lessons read aloud in Hindi" href="/voice" /> : null}
        {on('accounts') && API_URL ? <ListItem icon="cloud-upload" label="Save my progress online" detail="Optional: take your lessons to a new phone" href="/account" /> : null}
        {/* Send feedback (feat_feedback, off by default) needs the server to send to. */}
        {on('feedback') && API_URL ? <ListItem icon="chatbox-ellipses" label="Send feedback" detail="A mistake, a problem or an idea" href={{ pathname: '/feedback', params: { from: 'more' } }} /> : null}
      </Group>
    </Screen>
  );
}
