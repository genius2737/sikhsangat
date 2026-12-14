import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Href, router } from 'expo-router';
import { IconChip, IconName, ListGroup, ListItem, Screen, SectionTitle, type, useTheme } from '@/ui';
import { API_URL, useContent } from '@/content';
import { LEARN_TITLE, learnOn } from '@/learn/section';

function FeatureCard({ icon, label, detail, href, tone }: { icon: IconName; label: string; detail: string; href: Href; tone?: 'sand' | 'mint' }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={() => router.push(href)}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({ width: '48%', minHeight: 132, borderRadius: 20, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, padding: 16, opacity: pressed ? 0.85 : 1 })}
    >
      <IconChip icon={icon} tone={tone} />
      <Text style={[type.heading, { color: t.ink, marginTop: 12 }]}>{label}</Text>
      <Text style={[type.small, { color: t.sub }]}>{detail}</Text>
    </Pressable>
  );
}

export default function More() {
  const { on } = useContent();
  return (
    <Screen>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 }}>
        {on('sggs') ? <FeatureCard icon="library" label="Guru Granth Sahib" detail="Read by Ang" href="/sggs" /> : null}
        {/* Granths and Banis (feat_sources, off by default): every BaniDB source, each under its own name. */}
        {on('sources') ? <FeatureCard icon="albums" label="Granths and Banis" detail="Every BaniDB source" href="/granths" tone="mint" /> : null}
        {on('hukamnama') ? <FeatureCard icon="sunny" label="Hukamnama" detail="Today's message" href="/hukamnama" /> : null}
        {/* Today's Hukamnama (feat_daily_hukamnama, off by default): SGPC's audio with credit, text from BaniDB, archive. Needs the server. */}
        {on('daily_hukamnama') && API_URL ? <FeatureCard icon="volume-high" label="Today's Hukamnama" detail="Listen from Sri Harmandir Sahib" href="/daily-hukamnama" tone="sand" /> : null}
        {on('daily_quote') && API_URL ? <FeatureCard icon="image" label="Pangti of the day" detail="Card and wallpaper" href="/daily-quote" tone="sand" /> : null}
        {on('sakhis') ? <FeatureCard icon="chatbubbles" label="Sakhis" detail="Stories to learn from" href="/sakhis" tone="mint" /> : null}
        {on('gurus') ? <FeatureCard icon="people" label="Gurus" detail="The ten Gurus" href="/gurus" tone="mint" /> : null}
        {/* Sikh History (feat_history, on): the one folder for the Gurus, their family, Gursikhs, chronology, Bhagats and Sikh life. */}
        {on('history') ? <FeatureCard icon="library-outline" label="Sikh History" detail="Gurus, family, Gursikhs, Bhagats, Sikh life" href="/history" tone="sand" /> : null}
        {on('calendar') ? <FeatureCard icon="calendar" label="Calendar" detail="Gurpurabs and days" href="/calendar" /> : null}
        {on('gurdwaras') ? <FeatureCard icon="location" label="Gurdwaras" detail="Find one nearby" href="/gurdwaras" /> : null}
        {learnOn(on) ? <FeatureCard icon="text" label={LEARN_TITLE} detail="Letters, words, reading and games" href="/learn" tone="mint" /> : null}
        {on('harmonium') ? <FeatureCard icon="musical-notes" label="Learn Harmonium" detail="Keys, lessons and tunes" href="/harmonium" tone="mint" /> : null}
        {on('names') ? <FeatureCard icon="happy" label="Baby names" detail="Names and meanings" href="/names" tone="mint" /> : null}
        {on('pothi') ? <FeatureCard icon="book" label="Kirtan Pothi" detail="Find a Shabad, read along" href="/pothi" tone="mint" /> : null}
        {on('affirmations') ? <FeatureCard icon="sunny-outline" label="Subliminal Affirmation" detail="Short, kind words" href="/affirmations" /> : null}
        {on('amritvela') ? <FeatureCard icon="radio-outline" label="Amritvela Trust" detail="Watch their live kirtan" href="/amritvela" tone="mint" /> : null}
        {on('radio') ? <FeatureCard icon="radio" label="Radio" detail="SikhNet and Gurdwara channels" href="/radio" /> : null}
        {/* The Kirtan library is served by the backend (by raga and ragi), so it needs a server URL in this build. */}
        {on('kirtan_library') && API_URL ? <FeatureCard icon="musical-notes-outline" label="Kirtan library" detail="By raga and by ragi" href="/kirtan-library" tone="mint" /> : null}
        {on('paath_audio') ? <FeatureCard icon="musical-notes-outline" label="Paath audio" detail="Listen, and follow along on every bani" href="/paath" tone="sand" /> : null}
        {/* Ask Sangat Saathi (feat_ask_ai, off by default): answered by the server, which also hides it while it has no key. */}
        {/* News (feat_news, off by default): headlines from Punjabi and Sikh papers, each opening the paper's own page. */}
        {on('news') && API_URL ? <FeatureCard icon="newspaper" label="News" detail="Headlines from Punjabi and Sikh papers" href="/news" tone="sand" /> : null}
        {on('ask_ai') && API_URL ? <FeatureCard icon="help-circle" label="Ask Sangat Saathi" detail="Answers from Gurbani, with sources" href="/ask" tone="sand" /> : null}
        {/* Separate folders of official SikhNet and SikhLive.com links, each behind its own switch (off by default):
            Katha (feat_katha), Videos (feat_videos), Speeches (feat_speeches), Dhadi Vaar and SikhSong (feat_dhadi); Sikh
            History (feat_history) is beside Gurus above. The Kirtan library and Paath audio above hold the kirtan and paath links. */}
        {on('katha') ? <FeatureCard icon="mic-outline" label="Katha" detail="Every orator, SikhNet and SikhLive.com" href="/katha" tone="sand" /> : null}
        {on('videos') ? <FeatureCard icon="videocam-outline" label="Videos" detail="Golden Temple, katha and Sikh song videos" href="/videos" /> : null}
        {on('speeches') ? <FeatureCard icon="megaphone-outline" label="Speeches" detail="Audio and video speeches" href="/speeches" tone="mint" /> : null}
        {on('dhadi') ? <FeatureCard icon="musical-note-outline" label="Dhadi Vaar and SikhSong" detail="Every dhadi jatha, Sikh songs" href="/dhadi" tone="sand" /> : null}
        {on('vyakhya') ? <FeatureCard icon="headset-outline" label="Vyakhya" detail="Katha of each bani and Ang" href="/vyakhya" tone="mint" /> : null}
        {on('familytree') ? <FeatureCard icon="git-network" label="Family tree" detail="Kept on this phone only" href="/familytree" /> : null}
        {/* The Library streams through the backend, so it needs a server URL in this build. */}
        {on('library') && API_URL ? <FeatureCard icon="headset" label="Library" detail="Kirtan, katha, dhadi" href="/library" /> : null}
      </View>
      <SectionTitle title="Your app" />
      <ListGroup>
        <ListItem icon="bookmark" label="Saved" detail="Banis and Angs you saved" href="/favorites" />
        <ListItem icon="settings" label="Settings" detail="Reading, appearance, reminders" href="/settings" />
        {on('voice') ? <ListItem icon="volume-high" label="Voice Tutor" detail="Lessons read aloud in Hindi" href="/voice" /> : null}
        {on('accounts') && API_URL ? <ListItem icon="cloud-upload" label="Save my progress online" detail="Optional: take your lessons to a new phone" href="/account" /> : null}
        {/* Send feedback (feat_feedback, off by default) needs the server to send to. */}
        {on('feedback') && API_URL ? <ListItem icon="chatbox-ellipses" label="Send feedback" detail="A mistake, a problem or an idea" href={{ pathname: '/feedback', params: { from: 'more' } }} /> : null}
      </ListGroup>
    </Screen>
  );
}
