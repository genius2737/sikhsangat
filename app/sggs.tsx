import React, { useEffect, useRef, useState } from 'react';
import { BackHandler, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Reader } from '@/Reader';
import type { SearchHit } from '@/api/banidb';
import { useApp } from '@/store';
import { savePosition } from '@/readerState';
import { isAngSaved, loadAng, markNoteSeen, prefetchAng, setLastAng, useSggsState } from '@/sggsState';
import { LAST_ANG, parseAng } from '@/sggs/ang';
import { AngField, AngNavigator } from '@/sggs/AngNavigator';
import { FirstLetterSearch } from '@/sggs/Search';
import { RespectNote } from '@/sggs/RespectNote';
import { Card, GText, Pill, Row, SectionTitle, type, useTheme } from '@/ui';
import { angTopic } from '@/vyakhya/logic';
import { VyakhyaPanel } from '@/vyakhya/Panel';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { useContent } from '@/content';
import { SehajForAng } from '@/sehajpaath/components';
import { TITLE as SEHAJ_TITLE } from '@/sehajpaath/logic';

const when = (ms: number) => {
  const d = new Date(ms);
  return d.toDateString() === new Date().toDateString() ? 'today' : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
};

// Guru Granth Sahib by Ang. Opens on an index (continue, jump, search, bookmarks) unless a link names an Ang: /sggs?ang=700.
export default function Sggs() {
  const t = useTheme();
  const { state } = useApp();
  const { on } = useContent();
  const { state: ss, ready } = useSggsState();
  const params = useLocalSearchParams<{ ang?: string }>();
  const linked = parseAng(params.ang ?? '');
  const linkedAng = 'ang' in linked ? linked.ang : null;
  const [ang, setAng] = useState<number | null>(linkedAng);
  const opening = useRef(false);

  useEffect(() => { if (linkedAng) setAng(linkedAng); }, [linkedAng]);

  // Android back goes from an Ang to the index, unless the screen was opened straight on an Ang.
  useEffect(() => {
    if (ang == null || linkedAng) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { setAng(null); return true; });
    return () => sub.remove();
  }, [ang, linkedAng]);

  // A search result opens its Ang at that line: the line's position is saved first, and the Reader resumes there.
  const openHit = async (h: SearchHit) => {
    if (h.ang == null || opening.current) return;
    opening.current = true;
    try {
      const verses = await loadAng(h.ang);
      const i = verses.findIndex((v) => v.id === h.id);
      if (i >= 0) savePosition('ang:' + h.ang, { verse: i, ratio: 0, y: 0, of: verses.length });
    } catch {} // the Reader shows the error and a Retry button
    opening.current = false;
    setAng(h.ang);
  };

  const note = <RespectNote visible={ready && !ss.noteSeen} onClose={markNoteSeen} />;

  if (ang != null) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg }}>
        <Stack.Screen options={{ title: `Ang ${ang}` }} />
        {note}
        <AngNavigator
          ang={ang}
          onGo={setAng}
          right={<Pill label="" icon="search" accessibilityLabel="Search and index" onPress={() => setAng(null)} />}
        />
        <Reader
          id={'ang:' + ang}
          load={() => loadAng(ang).then((v) => { setLastAng(ang); prefetchAng(ang + 1); return v; })}
          header={
            <>
              <Text style={[type.overline, { color: t.sub, marginBottom: 18 }]}>
                {`ANG ${ang} OF ${LAST_ANG}${isAngSaved(ss, ang) ? '  ·  SAVED FOR OFFLINE' : ''}`}
              </Text>
              {/* Vyakhya (feat_vyakhya, off by default): Path only / Path with vyakhya for this Ang. */}
              <VyakhyaPanel topic={angTopic(ang)} ang={ang} inReader />
              <FeedbackLink screen="ang" style={{ marginTop: 0, marginBottom: 16 }} />
              {/* Sehaj Paath (feat_sehaj): the recording of this Ang, or both on a shared boundary Ang. */}
              {on('sehaj') ? <SehajForAng ang={ang} onGo={setAng} /> : null}
            </>
          }
        />
      </View>
    );
  }

  const bookmarks = state.favorites
    .filter((k) => /^ang:\d+$/.test(k))
    .map((k) => Number(k.slice(4)))
    .sort((a, b) => a - b);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: 'Guru Granth Sahib' }} />
      {note}
      <GText size={24} bold style={{ lineHeight: 40 }}>ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ</GText>
      <Text style={[type.body, { color: t.sub, marginBottom: 16 }]}>{`Read by Ang, 1 to ${LAST_ANG}.`}</Text>

      {ready && ss.lastAng ? (
        <Card tone="navy" onPress={() => setAng(ss.lastAng)} accessibilityLabel={`Continue from Ang ${ss.lastAng}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Text style={[type.overline, { color: t.onNavySub }]}>CONTINUE</Text>
            <Text style={[type.title, { color: t.onNavy }]}>{`Continue from Ang ${ss.lastAng}`}</Text>
            {ss.lastAt ? <Text style={[type.small, { color: t.onNavySub }]}>{`Last read ${when(ss.lastAt)}`}</Text> : null}
          </View>
          <Ionicons name="arrow-forward-circle" size={32} color={t.accent} />
        </Card>
      ) : (
        <Card tone="sand" onPress={() => setAng(1)} accessibilityLabel="Begin at Ang 1" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Text style={[type.heading, { color: t.ink, flex: 1 }]}>Begin at Ang 1</Text>
          <Ionicons name="arrow-forward-circle" size={32} color={t.icon} />
        </Card>
      )}

      {on('sehaj') ? (
        <>
          <SectionTitle title="Paath" />
          <Card onPress={() => router.push('/sehaj-paath')} accessibilityLabel={SEHAJ_TITLE} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Text style={[type.heading, { color: t.ink, flex: 1 }]}>{SEHAJ_TITLE}</Text>
            <Ionicons name="arrow-forward-circle" size={32} color={t.icon} />
          </Card>
        </>
      ) : null}

      <SectionTitle title="Go to an Ang" />
      <AngField onGo={setAng} />

      <SectionTitle title="Search by first letters" />
      <FirstLetterSearch onOpen={openHit} />

      <SectionTitle title="Bookmarked Angs" />
      {bookmarks.length ? (
        <Row>{bookmarks.map((n) => <Pill key={n} label={`Ang ${n}`} icon="bookmark" onPress={() => setAng(n)} />)}</Row>
      ) : (
        <Text style={[type.small, { color: t.sub }]}>Tap Save while reading an Ang to bookmark it.</Text>
      )}

      <Text style={[type.small, { color: t.sub, marginTop: 28 }]}>Text courtesy of BaniDB (banidb.com).</Text>
      <FeedbackLink screen="sggs" />
    </ScrollView>
  );
}
