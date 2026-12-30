import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams, Stack } from 'expo-router';
import { Linked } from '@/topics/Linked';
import { Button, GText, IconName, MIN_TOUCH, P, Screen, fonts, latinText, radius, readingTime, type, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { Divider } from '@/art';
import { EntryRow } from '@/page/parts';
import { useContent } from '@/content';
import { useGurus } from '@/gurus/hooks';
import { useGuruList } from '@/gurus/list';
import { bornText, Guru as GuruRow, guruDays, guruNumber, gurdwarasOf, gurushipLabel, isoDay, neighbours, relatedTo, teachingsList } from '@/gurus/logic';
import { banisOf, type BaniRow } from '@/gurus/banis';
import banisFile from '@/search/banis.json';
import { BANI_NAMES, baniTitleOf } from '@/search/logic';
import { TimelineStrip } from '@/gurus/Timeline';
import { useSakhiIn } from '@/sakhis/hooks';
import { useSakhiList } from '@/sakhis/list';
import { GuruPortrait } from '@/gurus/GuruPortrait';
import { useEvents } from '@/calendar/hooks';
import { countdown, dateInYear, daysUntil, formatDate, nextOccurrence, type CalEvent } from '@/calendar/logic';
import { ReviewNote, VerifyNote } from '@/calendar/notes';
import { FLAG, toHistoric } from '@/review/logic';
import { placeIn } from '@/review/names';
import { Sources, useSection } from '@/review/components';
import { factsOf, said } from '@/discover/logic';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { useLines } from '@/display/lines';
import { FeatureGate } from '@/page/WayOn';
import { GuruHero, NeighbourCards, TeachingsCard, TimelineCard } from '@/gurus/GuruCards';
import { GURUS_LAYOUT_FLAG } from '@/gurus/cards';
import { baniIn } from '@/nitnem/baniIn';
import { ownBani } from '@/words/own';
import { WordLangChooser } from '@/reading/LanguageChooser';
import { InLangs } from '@/reading/Written';

const BANI_ROWS = (banisFile as { banis: BaniRow[] }).banis;
const BANIS_NOTE = 'Not every bani of Guru Sahib is listed here.';

const ORDINALS = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'];

function Fact({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  const t = useTheme();
  if (!value) return null;
  return (
    <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.line }}>
      <Icon name={icon} size={18} color={t.icon} style={{ marginTop: 2 }} />
      <View style={{ flex: 1 }}>
        <Text style={[typo('small', label), { color: t.sub }]}>{label}</Text>
        <Text style={[typo('body', value), { color: t.ink, marginTop: 2 }]}>{value}</Text>
      </View>
    </View>
  );
}

function GuruLink({ guru, dir }: { guru: GuruRow | null; dir: 'prev' | 'next' }) {
  const t = useTheme();
  const lines = useLines();
  const ct = useChrome();
  if (!guru) return <View style={{ flex: 1 }} />;
  const next = dir === 'next';
  const nextWord = next ? ct('Next Guru') : ct('Previous Guru');
  return (
    <Pressable
      style={({ pressed }) => ({ flex: 1, minHeight: MIN_TOUCH, paddingVertical: 12, borderTopWidth: 1, borderTopColor: t.line, opacity: pressed ? 0.7 : 1 })}
      accessibilityRole="button"
      accessibilityLabel={ct(next ? 'Next Guru: {name}' : 'Previous Guru: {name}', { name: ct(guru.name) })}
      onPress={() => router.replace({ pathname: '/guru/[id]', params: { id: guru.id } })}
    >
      <View style={{ flexDirection: next ? 'row-reverse' : 'row', alignItems: 'center', gap: 6 }}>
        <Icon name={next ? 'arrow-forward' : 'arrow-back'} size={16} color={t.icon} />
        <Text style={[typo('small', nextWord), { color: t.sub }]}>{nextWord}</Text>
      </View>
      <Text numberOfLines={lines(2)} style={[typo('label', ct(guru.name)), { color: t.ink, marginTop: 4, textAlign: next ? 'right' : 'left' }]}>{ct(guru.name)}</Text>
    </Pressable>
  );
}

// Behind feat_gurus, like its tiles: an address, a saved item or a reminder cannot open it while it is off.
export default function GuruGated() {
  return <FeatureGate flag="gurus" title="The Gurus"><Guru /></FeatureGate>;
}

function Guru() {
  const t = useTheme();
  const lines = useLines();
  const { id } = useLocalSearchParams<{ id: string }>();
  const gurus = useGurus(), list = useGuruList();
  const sakhis = useSakhiList();
  const inApp = useSakhiIn();
  const { content, on } = useContent();
  const ct = useChrome();
  const lang = useChromeLang();
  const events = useEvents();
  const historic = useSection('historic_gurdwaras');
  const factsOn = useSection(FLAG.guruFacts).shown;
  const places = useMemo(() => toHistoric(content.historic_gurdwaras), [content.historic_gurdwaras]);
  // Drawn again each time the page comes back into view, so a Gurpurab that has passed meanwhile moves to its next date.
  const [, setSeen] = useState(0);
  useFocusEffect(useCallback(() => { setSeen((v) => v + 1); }, []));
  const g = gurus.find((x) => x.id === id);
  const index = g ? guruNumber(g, gurus) - 1 : -1; // his own place, also while a Guru before him is hidden
  // The Guru's name is the page's title, also in the browser's tab and to a screen reader (M43).
  const header = <Stack.Screen options={{ title: g ? (on('header_i18n') ? ct(g.name) : g.name) : ct('The Ten Gurus'), headerStyle: { backgroundColor: t.reader } }} />;
  const banis = useMemo(() => (g ? banisOf(index + 1, g.summaryEn, BANI_ROWS, baniTitleOf, (n) => BANI_NAMES[n] ?? []) : []), [g, index]);
  if (!g) return (
    <Screen>
      {header}
      <P>{ct("This page isn't available. It may have been removed or renamed.")}</P>
      <Button title={ct('All Gurus')} tone="ghost" icon="chevron-forward" style={{ marginTop: 16 }} onPress={() => router.replace('/gurus')} />
    </Screen>
  );
  const { prev, next } = neighbours(list, g.id);
  const teachings = teachingsList(g.teachings);
  const related = on('sakhis') ? relatedTo(g, sakhis) : [];
  // The Guru's Gurpurabs from the Calendar's own events (same dates, same checked / needs-review marks), and the
  // historical Gurdwaras whose Guru field names this Guru. Each part shows only while its feature is on.
  const now = new Date();
  const days = on('calendar') ? guruDays<CalEvent>(g, events, now, nextOccurrence, (e) => (e.year === null ? null : dateInYear(e, e.year))) : [];
  const gurdwaras = historic.shown ? gurdwarasOf(g, places) : [];
  const family = factsOn ? factsOf(content.guru_facts, g.id) : { facts: [], sources: [] };
  const cards = on(GURUS_LAYOUT_FLAG);
  const order = ORDINALS[index] ? ct(`The ${ORDINALS[index].toLowerCase()} Guru`) : '';
  return (
    <Screen bg={t.reader}>
      {header}
      {/* feat_gurus_layout (off by default): a hero card with the facts at a glance, the timeline is at the end. */}
      {cards ? (<>
        <GuruPortrait id={g.id} />
        <GuruHero guru={g} index={index} />
      </>) : (<>
      <GuruPortrait id={g.id} />
      <Text accessibilityRole="header" style={[typo('display', ct(g.name)), { color: t.ink }]}>{ct(g.name)}</Text>
      <Text style={[typo('body', order), { color: t.sub, marginBottom: 20 }]}>{[order, g.years].filter(Boolean).join(' · ')}</Text>
      <TimelineStrip gurus={gurus} active={g.id} />
      <View style={{ marginTop: 20 }}><InLangs quiet gap={6} texts={g.texts.essence}>{(x) => <Text style={[typo('heading', x), latinText(x) && { fontFamily: fonts.serifItalic }, { color: t.sub }]}>{x}</Text>}</InLangs></View>
      <View style={{ marginTop: 16, borderTopWidth: 1, borderTopColor: t.line }}>
        <Fact icon="calendar-outline" label={ct('Born')} value={bornText(g.born, ct, lang)} />
        <Fact icon="location-outline" label={ct('Place of birth')} value={placeIn(ct, g.place)} />
        <Fact icon="time-outline" label={index === 0 ? ct('Guru (founder)') : ct('Guruship')} value={gurushipLabel(g, ct)} />
      </View>
      </>)}
      {g.summary ? <WordLangChooser style={{ marginTop: 20 }} /> : null}
      {g.summary ? (
        <View style={{ marginTop: 28 }}>
          <Text accessibilityRole="header" style={[typo('title', ct('Life')), { color: t.ink, marginBottom: 10 }]}>{ct('Life')}</Text>
          <InLangs texts={g.texts.summary}>{(text, l) => <View style={{ marginBottom: 14 }}><Linked text={text} lang={l} self={`guru:${g.id}`} gap={14} style={{ fontSize: 18, lineHeight: l === 'en' ? 30 : 35 }} /></View>}</InLangs>
        </View>
      ) : null}
      {cards ? <TeachingsCard texts={g.texts.teachings} /> : teachings.length ? (
        <View>
          <Divider />
          <Text accessibilityRole="header" style={[typo('title', ct('Key teachings')), { color: t.ink, marginBottom: 4 }]}>{ct('Key teachings')}</Text>
          <InLangs texts={g.texts.teachings}>{(text) => teachingsList(text).map((line, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 12, marginTop: 10 }}>
              <View style={{ width: 6, height: 6, borderRadius: radius.round, backgroundColor: t.gold, marginTop: 12 }} />
              <Text style={[typo('reading', line), { color: t.ink, flex: 1 }]}>{line}</Text>
            </View>
          ))}</InLangs>
        </View>
      ) : null}
      {/* Family and places (feat_guru_facts, waiting for the owner until approved). */}
      {family.facts.length ? (
        <View style={{ marginTop: 28 }}>
          <Text accessibilityRole="header" style={[typo('title', ct('Family and places')), { color: t.ink, marginBottom: 4 }]}>{ct('Family and places')}</Text>
          {family.facts.map((f) => <Fact key={f.key} icon={f.icon} label={ct(f.label)} value={said(f.text, lang)} />)}
          <Sources list={family.sources} />
        </View>
      ) : null}
      {/* Banis (src/gurus/banis.ts): only those whose heading in BaniDB, or this page's own text, names the Guru. */}
      {banis.length ? (
        <View style={{ marginTop: 28 }}>
          <Text accessibilityRole="header" style={[typo('title', ct('Banis')), { color: t.ink, marginBottom: 4 }]}>{ct('Banis')}</Text>
          {banis.map((b) => (
            <EntryRow key={b.id} label={ct('Read {title}', { title: baniIn(lang, b.id, b.title) })} onPress={() => router.push({ pathname: '/bani/[id]', params: { id: String(b.id), title: b.title } })}>
              {lang === 'pa' ? null : <Text style={[typo('heading', baniIn(lang, b.id, b.title)), { color: t.ink }]}>{baniIn(lang, b.id, b.title)}</Text>}
              <GText size={17} muted={lang !== 'pa'}>{ownBani('pa', b.id) ?? b.gurmukhi}</GText>
            </EntryRow>
          ))}
          <Text style={[typo('small', ct(BANIS_NOTE)), { color: t.sub, marginTop: 8 }]}>{ct(BANIS_NOTE)}</Text>
        </View>
      ) : null}
      {related.length ? (
        <View style={{ marginTop: 28 }}>
          <Text accessibilityRole="header" style={[typo('title', ct('Sakhis')), { color: t.ink, marginBottom: 4 }]}>{ct('Sakhis')}</Text>
          {related.map((r) => ({ ...r, ...inApp(r) })).map((s) => (
            <EntryRow key={s.id} label={`${s.title}, ${readingTime(s.body, ct)}`} onPress={() => router.push({ pathname: '/sakhi/[id]', params: { id: s.id } })}>
              <Text style={[typo('heading', s.title), { color: t.ink }]}>{s.title}</Text>
              {s.summary ? <Text numberOfLines={lines(2)} style={[typo('small', s.summary), { color: t.sub }]}>{s.summary}</Text> : null}
            </EntryRow>
          ))}
        </View>
      ) : null}
      {days.length ? (
        <View style={{ marginTop: 28 }}>
          <Text accessibilityRole="header" style={[typo('title', ct('Gurpurabs')), { color: t.ink, marginBottom: 4 }]}>{ct('Gurpurabs')}</Text>
          <Text style={[typo('small', ct('Dates from the Calendar. Tap one to open that day.')), { color: t.sub, marginBottom: 4 }]}>{ct('Dates from the Calendar. Tap one to open that day.')}</Text>
          {days.map((d) => {
            const e = d.event;
            const when = formatDate(d.date, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }, lang);
            const dateLine = d.past ? ct('Last in the calendar: {date}', { date: when }) : `${when} · ${countdown(daysUntil(d.date, now), ct)}`;
            const note = e.needsReview ? ct(', day to be confirmed with your Gurdwara') : e.checked ? '' : ct(', date to be confirmed');
            return (
              <EntryRow key={e.id} label={`${ct(e.title)}, ${dateLine}${note}. ${ct('Open this day in the Calendar')}`}
                onPress={() => router.push({ pathname: '/calendar', params: { date: isoDay(d.date) } })}>
                <Text style={[typo('heading', ct(d.kind)), { color: t.ink }]}>{ct(d.kind)}</Text>
                {e.gurmukhi ? <GText size={15} muted>{e.gurmukhi}</GText> : null}
                <Text style={[typo('small', dateLine), { color: t.sub }]}>{dateLine}</Text>
                {e.needsReview ? <ReviewNote compact /> : !e.checked ? <VerifyNote compact /> : null}
              </EntryRow>
            );
          })}
        </View>
      ) : null}
      {gurdwaras.length ? (
        <View style={{ marginTop: 28 }}>
          <Text accessibilityRole="header" style={[typo('title', ct('Historical Gurdwaras')), { color: t.ink, marginBottom: 4 }]}>{ct('Historical Gurdwaras')}</Text>
          {gurdwaras.map((p) => (
            <EntryRow key={p.id} label={`${ct(p.name)}, ${placeIn(ct, p.place)}, ${ct(p.country)}. ${ct('Open its history')}`}
              onPress={() => router.push({ pathname: '/historic-gurdwaras', params: { open: p.id } })}>
              <Text style={[typo('heading', ct(p.name)), { color: t.ink }]}>{ct(p.name)}</Text>
              {p.gurmukhi && p.gurmukhi !== ct(p.name) ? <GText size={16} muted>{p.gurmukhi}</GText> : null}
              <Text style={[typo('small', `${placeIn(ct, p.place)} · ${ct(p.country)}`), { color: t.sub }]}>{`${placeIn(ct, p.place)} · ${ct(p.country)}`}</Text>
            </EntryRow>
          ))}
        </View>
      ) : null}
      {cards ? <View style={{ marginTop: 28 }}><TimelineCard gurus={gurus} active={g.id} /></View> : null}
      {cards ? <NeighbourCards prev={prev} next={next} number={(x) => guruNumber(x, gurus)} /> : prev || next ? (
        <View style={{ flexDirection: 'row', gap: 20, marginTop: 28 }}>
          <GuruLink guru={prev} dir="prev" />
          <GuruLink guru={next} dir="next" />
        </View>
      ) : null}
      <Pressable onPress={() => router.dismissTo('/gurus')} accessibilityRole="button" style={{ minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', marginTop: 12, borderRadius: radius.control }}>
        <Text style={[typo('label', ct('All Gurus')), { color: t.sub }]}>{ct('All Gurus')}</Text>
      </Pressable>
    </Screen>
  );
}
