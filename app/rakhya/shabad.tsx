// Sankat Mochan Shabad: one shabad. What it is read for, its vidhi, the paath with the audio repeated as many times as wanted, today's
// count, a reminder, the kirtan of it, and its words and meanings from BaniDB.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, fonts, GURMUKHI_LINE, P, Pill, radius, Screen, SectionTitle, SwitchRow, raised, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { HomeButton } from '@/page/WayOn';
import { StateNote } from '@/page/parts';
import { useListen } from '@/listen/PlayerProvider';
import { useMiniPlayerSpace } from '@/listen/placement';
import { minutesFor, newRounds, speedsFor, type Piece } from '@/listen/rounds';
import { setShabadReminder, type Permission } from '@/notifications';
import { useOfficialLinks } from '@/officiallinks/hooks';
import { toPlayerItem } from '@/officiallinks/logic';
import { AidLines } from '@/reading/AidLines';
import { LanguageChooser } from '@/reading/LanguageChooser';
import { useReading } from '@/reading/useReading';
import { joinClosingMarks, keepMark } from '@/reader/closing';
import { keepText, loadShabad, usePothi } from '@/pothi/storage';
import { clampSize, type PothiShabad } from '@/pothi/logic';
import { TimePicker, twelveHour } from '@/TimePicker';
import { addCount, ALL_DAYS, COUNTS, dayGoal, dayNumber, daysOf, firstReminder, localDay, needText, sitting, toggleSaved, wayLines, WEEKDAYS, type Remind } from '@/rakhya/collection';
import { C, change, countOne, usePractice } from '@/rakhya/storage';
import { entryName } from '@/rakhya/Row';
import { Recordings } from '@/rakhya/Recordings';
import { HOME_TITLE, PAGE, TEXT } from '@/rakhya/logic';

export default function RakhyaShabad() {
  const t = useTheme(), ct = useChrome(), lang = useAppLang();
  const { on } = useContent();
  const { id = '' } = useLocalSearchParams<{ id?: string }>();
  const r = C.byId.get(id);
  const extra = useMiniPlayerSpace();
  const p = usePractice();
  const size = clampSize(usePothi().prefs.size);
  const { rows } = useOfficialLinks('rakhya_links');
  const { rounds, playRounds, setRoundsSpeed, stop, item: playing, currentTime, duration } = useListen();
  const [text, setText] = useState<PothiShabad | 'failed' | null>(null);
  const [perm, setPerm] = useState<Permission>('granted');
  const open = on('rakhya') && !!r;
  const load = useCallback(() => {
    if (!r) return;
    setText(null);
    loadShabad(r.s).then(({ shabad, fromPhone }) => { setText(shabad); if (!fromPhone) keepText(shabad); }).catch(() => setText('failed'));
  }, [r]);
  useEffect(() => { if (open) load(); }, [open, load]);
  // Only the part of a longer shabad that the reading is of: a pauri, a salok, the first part of a chhant.
  const lines = useMemo(() => (text && text !== 'failed' && r ? text.lines.filter((l) => (!r.v0 || Number(l.id) >= r.v0) && (!r.v1 || Number(l.id) <= r.v1)) : []), [text, r]);
  const reading = useReading(lines);

  if (!open || !r) return <Screen><Stack.Screen options={{ title: ct(HOME_TITLE) }} /><StateNote body={ct(on('rakhya') ? TEXT.nothing : TEXT.off)}><HomeButton /></StateNote></Screen>;

  const need = needText(C.needs[r.n], lang), name = entryName(r, ct);
  const own = sitting(r.v), goal = p.goals[id] || dayGoal(r.v), times = p.goals[id] || own;
  const today = p.counts[id]?.[localDay()] || 0, day = dayNumber(p, id), days = daysOf(r.v);
  const mark = (ang: number) => p.marks[`${ang}:${id}`];
  const kirtan = rows.filter((x) => x.stream && x.section !== PAGE && Number(x.shabad) === r.s);
  const paath: Piece[] = r.p.flatMap(([ang, a, b]) => {
    const row = rows.find((x) => x.section === PAGE && Number(x.ang) === ang && x.stream), m = mark(ang);
    return row ? [{ item: { ...toPlayerItem(row, 'rakhya_links'), title: r.line }, from: m ? m[0] : a, to: m ? m[1] : b }] : [];
  });
  const whole = paath.length === r.p.length ? paath : [];
  // A recording that itself sings the shabad 11 or 108 times is for listening, never for the count.
  const sung: Piece[] = kirtan.filter((x) => !/\b(\d+ ?x|\d+ times)\b/i.test(x.title)).slice(0, 1).map((x) => ({ item: toPlayerItem(x, 'rakhya_links'), from: 0, to: 1000 }));
  const withKirtan = sung.length > 0 && (p.voice === 'kirtan' || !whole.length);
  const pieces = withKirtan ? sung : whole;
  const on_ = rounds?.tag === id ? rounds : null;
  const left = Math.max(1, times - (today % times || 0));
  const todo = today > 0 && today < times ? left : times;
  const secs = (key: string) => { const v = rows.find((x) => `links:${x.id}` === key)?.duration || ''; return v.split(':').reduce((n, x) => n * 60 + (Number(x) || 0), 0); };
  const minutes = pieces.length ? minutesFor(pieces, pieces.map((x) => secs(x.item.key)), todo, p.speed) : 0;
  const start = () => { const x = newRounds(id, pieces, todo, p.speed); if (x) playRounds(x, countOne); };
  const at = on_ && !withKirtan && playing && duration > 0 ? on_.pieces[on_.at] : null;
  const setMark = (which: 0 | 1) => {
    if (!at) return;
    const ang = r.p[on_!.at][0], now = Math.round((currentTime / duration) * 1000);
    const next: [number, number] = which === 0 ? [Math.min(now, at.to - 1), at.to] : [at.from, Math.max(now, at.from + 1)];
    change((q) => ({ ...q, marks: { ...q.marks, [`${ang}:${id}`]: next } }));
    const x = newRounds(id, on_!.pieces.map((q, i) => (i === on_!.at ? { ...q, from: next[0], to: next[1] } : q)), on_!.total - on_!.done, p.speed);
    if (x) playRounds(x, countOne);
  };
  const marked = r.p.some(([ang]) => mark(ang));

  const rem = p.remind[id] || firstReminder(r.v);
  const setRem = async (next: Remind) => {
    change((q) => ({ ...q, remind: { ...q.remind, [id]: next } }));
    const res = await setShabadReminder(id, next, ct(HOME_TITLE), ct(TEXT.remindBody, { need }), id, true).catch(() => 'denied' as Permission);
    setPerm(res);
    if (next.enabled && res !== 'granted') change((q) => ({ ...q, remind: { ...q.remind, [id]: { ...next, enabled: false } } }));
  };
  const clock = twelveHour(ct, rem.hour, rem.minute);
  const isSaved = p.saved.includes(id);
  const card = [raised(t), { padding: 16, marginTop: 16, gap: 10 }];
  const small = (s: string) => <Text style={[typo('small', s), { color: t.sub }]}>{s}</Text>;

  return (
    <Screen>
      <Stack.Screen options={{ title: name }} />
      <Text accessibilityRole="header" style={[typo('title', need), { color: t.ink }]}>{need}</Text>
      <Text style={{ color: t.ink, fontFamily: fonts.gurmukhiBold, fontSize: size, lineHeight: GURMUKHI_LINE(size), marginTop: 6 }}>{r.line}</Text>
      {small(`${name} · ${ct('Ang {n}', { n: r.ang })}`)}
      <View style={{ alignSelf: 'flex-start', marginTop: 10 }}>
        <Pill label={ct(isSaved ? TEXT.isSaved : TEXT.save)} active={isSaved} icon={isSaved ? 'heart' : 'heart-outline'} onPress={() => change((q) => toggleSaved(q, id))} />
      </View>

      {r.v ? (
        <View style={card}>
          <Text accessibilityRole="header" style={[typo('heading', ct(TEXT.vidhi)), { color: t.ink }]}>{ct(TEXT.vidhi)}</Text>
          {wayLines(r.v).map((l, i) => {
            const how = ct(l.how, { ...(l.values || {}), ...(l.day ? { day: ct(WEEKDAYS[l.day - 1]) } : {}) });
            return (
              <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
                <Text style={[typo('small', ct(l.what)), { color: t.sub, width: 104, paddingTop: 2 }]}>{ct(l.what)}</Text>
                <Text style={[typo('body', how), { color: t.ink, flex: 1 }]}>{how}</Text>
              </View>
            );
          })}
        </View>
      ) : null}

      <View style={card}>
        <Text accessibilityRole="header" style={[typo('heading', ct(TEXT.practice)), { color: t.ink }]}>{ct(TEXT.practice)}</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
          <Text accessibilityLiveRegion="polite" style={[typo('bodyStrong', ct(TEXT.today, { n: today, goal })), { color: t.ink }]}>{ct(TEXT.today, { n: today, goal })}</Text>
          {small(days ? ct(TEXT.dayOf, { d: Math.min(day, days), total: days }) : ct(TEXT.day, { d: day }))}
        </View>
        <View accessible={false} style={{ height: 10, borderRadius: radius.round, backgroundColor: t.sand, overflow: 'hidden' }}>
          <View style={{ width: `${Math.min(100, (today / goal) * 100)}%`, height: 10, backgroundColor: t.accent }} />
        </View>
        {today >= goal ? small(ct(TEXT.doneToday)) : null}
        {small(ct(TEXT.times))}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {r.v ? <Pill label={ct(TEXT.own, { n: dayGoal(r.v) })} active={!p.goals[id]} onPress={() => change((q) => { const { [id]: _, ...rest } = q.goals; return { ...q, goals: rest }; })} /> : null}
          {COUNTS.filter((n) => !r.v || n !== dayGoal(r.v)).map((n) => <Pill key={n} label={String(n)} active={p.goals[id] === n || (!r.v && !p.goals[id] && n === own)} onPress={() => change((q) => ({ ...q, goals: { ...q.goals, [id]: n } }))} />)}
        </View>
        {whole.length && sung.length ? (
          <>
            {small(ct(TEXT.hear))}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pill label={ct(TEXT.paath)} active={!withKirtan} onPress={() => change((q) => ({ ...q, voice: 'paath' }))} />
              <Pill label={ct(TEXT.kirtan)} active={withKirtan} onPress={() => change((q) => ({ ...q, voice: 'kirtan' }))} />
            </View>
          </>
        ) : null}
        {pieces.length ? (
          <>
            {small(ct(TEXT.speed))}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {speedsFor(Platform.OS === 'web').map((v) => <Pill key={v} label={`${v}×`} active={p.speed === v} onPress={() => { change((q) => ({ ...q, speed: v })); setRoundsSpeed(v); }} />)}
            </View>
          </>
        ) : null}
        {on_ ? (
          <>
            <Text style={[typo('bodyStrong', ct(TEXT.playing, { n: on_.done + 1, total: on_.total })), { color: t.ink }]}>{ct(TEXT.playing, { n: on_.done + 1, total: on_.total })}</Text>
            <Button title={ct(TEXT.stop)} icon="stop" onPress={stop} />
          </>
        ) : pieces.length ? <Button title={ct(TEXT.play, { n: todo })} icon="repeat" onPress={start} /> : small(ct(TEXT.noSound))}
        {!on_ && pieces.length ? small(ct(TEXT.about, { n: todo, m: minutes })) : null}
        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
          <Button title={ct(TEXT.one)} icon="add" tone="ghost" onPress={() => countOne(id)} />
          {today ? <Button title={ct(TEXT.undo)} icon="return-down-back" tone="ghost" onPress={() => change((q) => addCount(q, id, -1))} /> : null}
        </View>
        {at ? (
          <>
            {small(ct(TEXT.paathNote))}
            <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
              <Button title={ct(TEXT.startHere)} tone="ghost" onPress={() => setMark(0)} />
              <Button title={ct(TEXT.endHere)} tone="ghost" onPress={() => setMark(1)} />
              {marked ? <Button title={ct(TEXT.reset)} tone="ghost" onPress={() => { stop(); change((q) => ({ ...q, marks: Object.fromEntries(Object.entries(q.marks).filter(([k]) => !k.endsWith(`:${id}`))) })); }} /> : null}
            </View>
          </>
        ) : null}
      </View>

      <View style={card}>
        <SwitchRow label={ct(TEXT.remind)} value={rem.enabled} disabled={Platform.OS === 'web'} onChange={(v) => setRem({ ...rem, enabled: v })}
          detail={Platform.OS === 'web' ? ct(TEXT.remindWeb) : rem.days.length === 7 ? ct(TEXT.remindOn, { time: clock }) : ct(TEXT.remindDay, { day: rem.days.map((d) => ct(WEEKDAYS[d - 1])).join(', '), time: clock })} />
        {Platform.OS !== 'web' ? <TimePicker label={ct(TEXT.remind)} hour={rem.hour} minute={rem.minute} onChange={(hour, minute) => setRem({ ...rem, hour, minute })} /> : null}
        {Platform.OS !== 'web' ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {ALL_DAYS.map((d) => <Pill key={d} label={ct(WEEKDAYS[d - 1])} active={rem.days.includes(d)} onPress={() => { const next = rem.days.includes(d) ? rem.days.filter((x) => x !== d) : [...rem.days, d].sort(); if (next.length) setRem({ ...rem, days: next }); }} />)}
          </View>
        ) : null}
        {perm !== 'granted' ? <P>{ct(TEXT.remindNo)}</P> : null}
      </View>

      {kirtan.length ? <><SectionTitle title={ct(TEXT.recordings)} /><Recordings rows={kirtan} /></> : null}

      <SectionTitle title={ct(TEXT.text)} />
      <LanguageChooser have={lines.length ? reading.have : undefined} style={{ marginBottom: 12 }} />
      {!text ? <ActivityIndicator color={t.icon} accessibilityLabel={ct('Loading')} style={{ marginVertical: 24 }} /> : text === 'failed' ? (
        <View style={{ gap: 10 }}><P>{ct(TEXT.failed)}</P><Button title={ct('Try again')} icon="refresh" tone="ghost" onPress={load} /></View>
      ) : (
        <View style={{ gap: 14 }}>
          {lines.map((l) => (
            <View key={l.id}>
              {reading.letters.gurmukhi ? <Text style={{ color: t.ink, fontFamily: fonts.gurmukhiBold, fontSize: size, lineHeight: GURMUKHI_LINE(size) }}>{keepMark(joinClosingMarks(l.gurmukhi))}</Text> : null}
              <AidLines line={l} reading={reading} raw />
            </View>
          ))}
        </View>
      )}
      {on('pothi') ? <Button title={ct(TEXT.open)} tone="ghost" icon="book" style={{ marginTop: 14 }} onPress={() => router.push({ pathname: '/pothi/shabad', params: { id: String(r.s) } })} /> : null}
      <P muted style={{ marginTop: 18 }}>{ct(TEXT.note)}</P>
      <View style={{ height: extra }} />
    </Screen>
  );
}
