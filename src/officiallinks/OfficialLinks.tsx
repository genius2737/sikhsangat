import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TextBox } from '@/keyboard/Keyboard';
import { Button, Card, IconChip, ListGroup, MIN_TOUCH, P, Pill, SectionTitle, type, useTheme } from '@/ui';
import { useListen } from '@/listen/PlayerProvider';
import { useOfficialLinks } from './hooks';
import { useContent } from '@/content';
import { FIRST_ROWS, REVIEW_SECTIONS, TEXT, buttonText, creditLine, detailOf, groupsOf, sectionCounts, sectionLabel, sectionsOf, tapAction, toPlayerItem, type LinkRow, type ListId } from './logic';
import { openLink } from '@/links/open';
import { Platform } from 'react-native';
import { shownOn } from '@/links/logic';
import { embedFor } from '@/links/embed';

// One list of official links (SikhNet Play, SikhLive.com), grouped by sub-section, with section tabs when the list has
// more than one, a search box for longer lists, and the credit line. Used inside the Kirtan library, Katha, Videos and
// more, Paath and Gurus screens. A tap opens the official site (or plays an official stream in the player bar).
// sectionTop: something shown at the top of one section (History puts the app's own Gurus timeline in The 10 Guru Sahib).
export function OfficialLinks({ list, heading, intro, sectionTop }: { list: ListId; heading?: string; intro?: string; sectionTop?: Record<string, React.ReactNode> }) {
  const th = useTheme();
  const { rows: all } = useOfficialLinks(list);
  // On the web, rows whose site forbids being shown inside other sites are hidden (they open inside the phone app's
  // own viewer). Nothing on this list opens outside the app (owner, 30 Nov 2026).
  const rows = useMemo(() => all.filter((r) => shownOn(Platform.OS, r.url, !!embedFor(r.url))), [all]);
  const { item: current, play, toggle } = useListen();
  const sections = useMemo(() => sectionsOf(list, rows), [list, rows]);
  const counts = useMemo(() => sectionCounts(rows), [rows]);
  const [section, setSection] = useState('');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [failed, setFailed] = useState('');
  const active = sections.includes(section) ? section : sections.length > 1 ? sections[0] : '';
  const groups = useMemo(() => groupsOf(rows, q.trim() ? '' : active, q), [rows, active, q]);
  const { content } = useContent();
  const gatkaOn = list === 'videos_links' && ['on', 'review'].includes(String(content.config.feat_gatka_turban || ''));
  const gatkaEmpty = gatkaOn && !REVIEW_SECTIONS.some((s) => (counts[s] || 0) > 0);
  if (!rows.length) return gatkaEmpty ? <Card style={{ marginTop: 12 }}><P muted>{TEXT.reviewEmpty}</P></Card> : null;

  const tap = async (r: LinkRow) => {
    setFailed('');
    if (tapAction(r) === 'play') {
      const it = toPlayerItem(r);
      if (current && current.key === it.key) toggle(); else play(it);
      return;
    }
    if (!openLink(r.url, { title: r.title, source: r.credit })) setFailed(`${TEXT.failed} ${r.url}`);
  };

  const linkRow = (r: LinkRow) => {
    const plays = tapAction(r) === 'play';
    const playing = plays && !!current && current.key === toPlayerItem(r).key;
    const detail = detailOf(r);
    return (
      <Pressable key={r.id} onPress={() => tap(r)} accessibilityRole={plays ? 'button' : 'link'}
        accessibilityLabel={`${r.title}${detail ? `. ${detail}` : ''}. ${buttonText(r)}`}
        style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: th.line, backgroundColor: pressed ? th.bg : 'transparent' })}>
        <View style={{ flex: 1 }}>
          <Text style={[type.label, { color: th.ink, fontSize: 16 }]}>{r.title}</Text>
          {detail ? <Text style={[type.small, { color: th.sub }]}>{detail}</Text> : null}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: MIN_TOUCH }}>
          <Text style={[type.small, { color: th.sub }]}>{buttonText(r)}</Text>
          <Ionicons name={plays ? (playing ? 'pause-circle' : 'play-circle') : tapAction(r) === 'embed' ? 'play-circle-outline' : 'document-text-outline'} size={18} color={th.sub} />
        </View>
      </Pressable>
    );
  };

  return (
    <View style={{ marginTop: 16 }}>
      {heading ? <SectionTitle title={heading} /> : null}
      {intro ? (
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <IconChip icon="document-text-outline" />
            <P style={{ flex: 1 }}>{intro}</P>
          </View>
        </Card>
      ) : null}
      {sections.length > 1 && !q.trim() ? (
        <View accessibilityRole="tablist" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          {sections.map((s) => <Pill key={s} label={sectionLabel(s, counts[s] || 0)} active={active === s} onPress={() => setSection(s)} accessibilityLabel={`${s} section, ${counts[s] || 0}`} />)}
        </View>
      ) : null}
      {!q.trim() && active && sectionTop && sectionTop[active] ? <View style={{ marginTop: 12 }}>{sectionTop[active]}</View> : null}
      {rows.length > 12 ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, minHeight: MIN_TOUCH, borderRadius: 14, borderWidth: 1, borderColor: th.line, backgroundColor: th.card, paddingHorizontal: 12 }}>
          <Ionicons name="search" size={18} color={th.sub} />
          <TextBox value={q} onChangeText={setQ} placeholder={TEXT.search} placeholderTextColor={th.sub} accessibilityLabel={TEXT.search} returnKeyType="search"
            style={{ flex: 1, minHeight: MIN_TOUCH, color: th.ink, fontSize: 16 }} />
        </View>
      ) : null}
      {failed ? <Card tone="sand" style={{ marginTop: 12 }}><Text accessibilityLiveRegion="polite" selectable style={[type.body, { color: th.ink }]}>{failed}</Text></Card> : null}
      {!groups.length ? <Card style={{ marginTop: 12 }}><P muted>{TEXT.none}</P></Card> : null}
      {gatkaEmpty && !q.trim() ? <Card style={{ marginTop: 12 }}><P muted>{TEXT.reviewEmpty}</P></Card> : null}
      {groups.map((g) => {
        const all = !!open[g.name] || !!q.trim();
        const shown = all ? g.rows : g.rows.slice(0, FIRST_ROWS);
        return (
          <View key={g.name} style={{ marginTop: 12 }}>
            <Text accessibilityRole="header" style={[type.overline, { color: th.sub, marginBottom: 6 }]}>{`${g.name} · ${g.rows.length}`}</Text>
            <ListGroup>{shown.map(linkRow)}</ListGroup>
            {g.rows.length > FIRST_ROWS && !q.trim() ? (
              <Button title={all ? TEXT.showLess : `${TEXT.showAll} (${g.rows.length})`} tone="ghost" onPress={() => setOpen({ ...open, [g.name]: !all })} style={{ marginTop: 6 }} />
            ) : null}
          </View>
        );
      })}
      <Card tone="mint" style={{ marginTop: 12 }}><P muted>{creditLine(rows)}</P></Card>
    </View>
  );
}
