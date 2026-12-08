import React, { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { searchAny } from '@/keyboard/logic';
import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { Button, Card, MIN_TOUCH, P, Pill, fonts, radius, readingTime, type, useLightStatusBar, useTheme } from '@/ui';
import { useApp } from '@/store';
import { API_URL, useContent } from '@/content';
import { ALL, favKey, filterSakhis, people } from '@/sakhis/logic';
import { useSakhis } from '@/sakhis/hooks';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { LangPills, ReviewNote, useLang, useSection } from '@/review/components';
import { FLAG, sakhiIn, sakhiLangs } from '@/review/logic';

export default function Sakhis() {
  const t = useTheme();
  const { isFav } = useApp();
  const sakhis = useSakhis();
  const { refresh, on } = useContent();
  const three = on('keypads');
  const [refreshing, setRefreshing] = useState(false);
  const pull = async () => { setRefreshing(true); try { await refresh(); } finally { setRefreshing(false); } };
  const [query, setQuery] = useState('');
  const [person, setPerson] = useState(ALL);
  const persons = useMemo(() => people(sakhis), [sakhis]);
  // A person can disappear after an admin edit; fall back to everyone rather than an empty list.
  const active = person === ALL || persons.includes(person) ? person : ALL;
  const shown = useMemo(() => searchAny(three, query, (q) => filterSakhis(sakhis, q, active)), [three, sakhis, query, active]);
  const filtered = query.trim() !== '' || active !== ALL;
  // Punjabi and Hindi, and the new stories (feat_sakhis_more): only while the server sends them.
  const more = useSection(FLAG.sakhisMore);
  const [lang, setLang] = useLang('sakhis');
  const langs = useMemo(() => (more.shown ? sakhiLangs(sakhis.map((s) => ({ ...s, ...s.extra }))) : ['en' as const]), [more.shown, sakhis]);
  const shownLang = langs.includes(lang) ? lang : 'en';
  useLightStatusBar();
  return (
    // Pull to refresh fetches the latest admin content (only when a backend is configured).
    <ScrollView
      style={{ flex: 1, backgroundColor: t.bg }}
      keyboardShouldPersistTaps="handled"
      refreshControl={API_URL ? <RefreshControl refreshing={refreshing} onRefresh={pull} tintColor={t.accent} colors={[t.navy]} /> : undefined}
    >
      <Stack.Screen options={{ title: '', headerStyle: { backgroundColor: t.navy }, headerTintColor: t.onNavy, headerShadowVisible: false }} />
      <View style={{ backgroundColor: t.navy, paddingHorizontal: 20, paddingTop: 4, paddingBottom: 28, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
        <Text style={[type.overline, { color: t.accent }]}>{sakhis.length} STORIES</Text>
        <Text accessibilityRole="header" style={[type.display, { color: t.onNavy, marginTop: 6 }]}>Sakhis</Text>
        <Text style={[type.body, { color: t.onNavySub, marginTop: 4 }]}>Stories from Sikh history, told simply.</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 18, minHeight: MIN_TOUCH + 4, paddingLeft: 14, borderRadius: radius.chip, backgroundColor: t.card }}>
          <Ionicons name="search" size={18} color={t.icon} />
          <TextBox
            value={query}
            onChangeText={setQuery}
            placeholder="Search stories"
            placeholderTextColor={t.sub}
            accessibilityLabel="Search stories"
            returnKeyType="search"
            autoCorrect={false}
            style={{ flex: 1, fontFamily: fonts.body, fontSize: 16, color: t.ink, paddingVertical: 10 }}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel="Clear search" style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="close-circle" size={20} color={t.sub} />
            </Pressable>
          ) : null}
        </View>
      </View>
      {langs.length > 1 ? <View style={{ paddingHorizontal: 20, paddingTop: 16 }}><LangPills lang={shownLang} onChange={setLang} langs={langs} /></View> : null}
      {more.review ? <View style={{ paddingHorizontal: 20, paddingTop: 12 }}><ReviewNote /></View> : null}
      {persons.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 20, paddingTop: 16 }}>
          {[ALL, ...persons].map((p) => (
            <Pill key={p} label={p} active={active === p} onPress={() => setPerson(p)} accessibilityLabel={p === ALL ? 'All stories' : `Stories about ${p}`} />
          ))}
        </ScrollView>
      ) : null}
      <View style={{ padding: 20, paddingBottom: 48 }}>
        {filtered ? <Text accessibilityLiveRegion="polite" style={[type.small, { color: t.sub, marginBottom: 12 }]}>{shown.length === 1 ? '1 story' : `${shown.length} stories`}</Text> : null}
        {shown.map((s) => { const x = sakhiIn({ ...s, ...s.extra }, shownLang); return (
          <Card key={s.id} accessibilityLabel={`${x.title}${s.guru ? ', ' + s.guru : ''}, ${readingTime(x.body)}`} onPress={() => router.push({ pathname: '/sakhi/[id]', params: { id: s.id } })}>
            <Text style={[type.heading, { color: t.ink }]}>{x.title}</Text>
            {s.guru ? <Text style={[type.small, { color: t.sub, marginTop: 2 }]}>{s.guru}</Text> : null}
            {x.summary ? <Text numberOfLines={1} style={[type.body, { color: t.ink, marginTop: 8 }]}>{x.summary}</Text> : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 }}>
              <Ionicons name="time-outline" size={16} color={t.icon} />
              <Text style={[type.small, { color: t.sub, flex: 1 }]}>{readingTime(x.body)}</Text>
              {isFav(favKey(s.id)) ? <Ionicons name="bookmark" size={16} color={t.icon} accessibilityLabel="Saved" /> : null}
              <Ionicons name="chevron-forward" size={18} color={t.sub} />
            </View>
          </Card>
        ); })}
        {shown.length === 0 ? (
          <View style={{ alignItems: 'center', paddingVertical: 32, gap: 12 }}>
            <Ionicons name="book-outline" size={32} color={t.icon} />
            <P muted style={{ textAlign: 'center' }}>{sakhis.length ? 'No stories match your search.' : 'No stories yet.'}</P>
            {filtered ? <Button title="Show all stories" tone="ghost" onPress={() => { setQuery(''); setPerson(ALL); }} /> : null}
          </View>
        ) : null}
        <FeedbackLink screen="sakhis" />
      </View>
    </ScrollView>
  );
}
