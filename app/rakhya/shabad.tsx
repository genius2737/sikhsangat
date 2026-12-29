// Sankat Mochan Shabad: one shabad. What it is read for, its vidhi, the paath with the audio repeated as many times as wanted, today's
// count, a reminder, the kirtan of it, and its words and meanings from BaniDB.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, fonts, GURMUKHI_LINE, MIN_TOUCH, P, Pill, radius, Screen, SectionTitle, SwitchRow, raised, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { API_URL, useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { HomeButton } from '@/page/WayOn';
import { StateNote } from '@/page/parts';
import { useSilent } from '@/rakhya/Silent';
import { BatteryNote } from '@/rakhya/BatteryNote';
import { LOUDS, type Loud } from '@/rakhya/silent';
import { useListen } from '@/listen/PlayerProvider';
import { useMiniPlayerSpace } from '@/listen/placement';
import { secondsFor, newRounds, NON_STOP, wordSpeed, speedsFor, type Piece } from '@/listen/rounds';
import { setShabadReminder, type Permission } from '@/notifications';
import { useOfficialLinks } from '@/officiallinks/hooks';
import { toPlayerItem } from '@/officiallinks/logic';
import { AidLines } from '@/reading/AidLines';
import { LanguageChooser } from '@/reading/LanguageChooser';
import { useReading } from '@/reading/useReading';
import { linesFor } from '@/scripts/logic';
import { joinClosingMarks, keepMark } from '@/reader/closing';
import { keepText, loadShabad, usePothi } from '@/pothi/storage';
import { clampSize, type PothiShabad } from '@/pothi/logic';
import { TimePicker, twelveHour } from '@/TimePicker';
import { Dropdown } from '@/dropdown/Dropdown';
import { TextBox } from '@/keyboard/Keyboard';
import { addCount, ALL_DAYS, dayGoal, dayNumber, daysOf, firstReminder, localDay, MAX_GOAL, needText, paathSpeed, lineKirtanUrl, paathUrl, sitting, toggleSaved, wayLines, WEEKDAYS, type Remind } from '@/rakhya/collection';
import { C, change, countOne, usePractice } from '@/rakhya/storage';
import { entryName } from '@/rakhya/Row';
import { Recordings } from '@/rakhya/Recordings';
import { HOME_TITLE, TEXT } from '@/rakhya/logic';
import { kirtanOf, lineRow, type Kirtan } from '@/rakhya/kirtan';
import KIRTAN from '@/data/sankat_kirtan.json';


export default function RakhyaShabad() {
  const t = useTheme(), ct = useChrome(), lang = useAppLang();
  const { on } = useContent();
  const { id = '' } = useLocalSearchParams<{ id?: string }>();
  const r = C.byId.get(id);
  const extra = useMiniPlayerSpace();
  const p = usePractice();
  const size = clampSize(usePothi().prefs.size);
  const { rows } = useOfficialLinks('rakhya_links');
  const { rounds, playRounds, setRoundsSpeed, stop, volumeSupport } = useListen();
  const silent = useSilent();
  const [choseLoud, setChoseLoud] = useState<Loud>('aloud');
  const [text, setText] = useState<PothiShabad | 'failed' | null>(null);
  const [perm, setPerm] = useState<Permission>('granted');
  const [typed, setTyped] = useState<string | null>(null); // the person's own number, as it is being typed
  const open = on('rakhya') && !!r;
  const load = useCallback(() => {
    if (!r) return;
    setText(null);
    loadShabad(r.s).then(({ shabad, fromPhone }) => { setText(shabad); if (!fromPhone) keepText(shabad); }).catch(() => setText('failed'));
  }, [r]);
  useEffect(() => { if (open) load(); }, [open, load]);
  const [voice, setVoice] = useState<'paath' | 'kirtan'>('paath'); // for this shabad only: a choice made on one page never changes another
  const [choseOn, setChoseOn] = useState(false); // non-stop, until Stop (owner, 29 Dec 2026)
  useEffect(() => { setTyped(null); setVoice('paath'); setChoseOn(false); setChoseLoud('aloud'); }, [id]);
  // Only the part of a longer shabad that the reading is of: a pauri, a salok, the first part of a chhant.
  const lines = useMemo(() => (text && text !== 'failed' && r ? text.lines.filter((l) => (!r.v0 || Number(l.id) >= r.v0) && (!r.v1 || Number(l.id) <= r.v1)) : []), [text, r]);
  const reading = useReading(lines);

  if (!open || !r) return <Screen><Stack.Screen options={{ title: ct(HOME_TITLE) }} /><StateNote body={ct(on('rakhya') ? TEXT.nothing : TEXT.off)}><HomeButton /></StateNote></Screen>;

  const need = needText(C.needs[r.n], lang), name = entryName(r, ct);
  const own = sitting(r.v), goal = p.goals[id] || dayGoal(r.v), times = p.goals[id] || own;
  const today = p.counts[id]?.[localDay()] || 0, day = dayNumber(p, id), days = daysOf(r.v);
  const setGoal = (n: number) => { setChoseOn(false); keepGoal(n); };
  const keepGoal = (n: number) => change((q) => { const { [id]: _, ...rest } = q.goals; return { ...q, goals: n ? { ...rest, [id]: n } : rest }; });
  // A line with a kirtan of its own (k) has that one first; every time it is sung in it counts.
  const lineUrl = lineKirtanUrl(API_URL, r);
  const kirtan = [...(lineUrl ? [lineRow(id, r.line, r.k![1], lineUrl)] : []), ...kirtanOf(KIRTAN as Kirtan[], r.s, API_URL, rows)];
  // The paath of exactly the words on this page, from its first word to its last: a recording of its own.
  const url = paathUrl(API_URL, r);
  const whole: Piece[] = url ? [{ item: { key: `paath:${id}`, id, kind: 'kirtan', title: r.line, artist: '', theme: '', note: '', url, license: '', home: `/rakhya/shabad?id=${id}` }, from: 0, to: 1000, paath: true }] : [];
  // A recording that itself sings the shabad 11 or 108 times is for listening, never for the count.
  const sung: Piece[] = kirtan.filter((x) => !/\b(\d+ ?x|\d+ times)\b/i.test(x.title)).slice(0, 1).map((x) => ({ item: toPlayerItem(x, 'rakhya_links'), from: 0, to: 1000, ...(x.stream === lineUrl && r.k ? { sings: r.k[2] } : {}) }));
  const withKirtan = sung.length > 0 && (voice === 'kirtan' || !whole.length);
  const pieces = withKirtan ? sung : whole, speed = withKirtan ? p.songSpeed : paathSpeed(p, r);
  const hush = silent.quiet?.tag === id ? silent.quiet : null; // this shabad, going on softly behind everything (src/rakhya/Silent.tsx)
  const on_ = hush || (rounds?.tag === id ? rounds : null), loud = hush ? silent.loud : rounds?.tag === id ? 'aloud' : choseLoud;
  const left = Math.max(1, times - (today % times || 0));
  const nonStop = on_ ? on_.total === NON_STOP : choseOn;
  const todo = today > 0 && today < times ? left : times;
  const secs = (key: string) => { if (key === `paath:${id}`) return r.a[1]; const v = kirtan.find((x) => `links:${x.id}` === key)?.duration || ''; return v.split(':').reduce((n, x) => n * 60 + (Number(x) || 0), 0); };
  // Still to do: of the repeat that is playing, else of the day.
  const toGo = on_ ? on_.total - on_.done : Math.max(0, goal - today);
  // Under ten minutes the seconds count too, or every speed would say the same.
  const clockOf = (sec: number) => {
    const m = Math.round(sec / 60);
    if (sec > 0 && sec < 600) return ct(TEXT.minSec, { m: Math.floor(sec / 60), s: String(sec % 60).padStart(2, '0') });
    const h = Math.floor(m / 60), rest = m % 60;
    if (!h) return ct(TEXT.min, { m });
    const d = Math.floor(h / 24), more = h % 24;
    if (d > 1) return ct(more ? TEXT.daysHours : TEXT.days, { d, h: more });
    return h === 1 ? ct(rest ? TEXT.hour1Min : TEXT.hour1, { m: rest }) : ct(rest ? TEXT.hoursMin : TEXT.hours, { h, m: rest });
  };
  const timeOf = (n: number, v: number) => (n && pieces.length ? secondsFor(pieces, pieces.map((x) => secs(x.item.key)), n, v) : 0);
  const tally = (n: number) => `${ct(n === 1 ? TEXT.timeOne : TEXT.timesN, { n })}${pieces.length ? ` · ${clockOf(timeOf(n, speed))}` : ''}`;
  const toDo = nonStop ? ct(TEXT.nonStop) : tally(toGo);
  // How long the whole count takes at each speed, so the person can choose by the time there is (owner, 29 Dec 2026).
  const speeds = speedsFor(Platform.OS === 'web', !withKirtan).map((v) => ({ v, time: nonStop ? ct(TEXT.timesN, { n: Math.floor(86400 * 100 / Math.max(1, timeOf(100, v))) }) : clockOf(timeOf(todo, v)) }));
  const run = (how: Loud, total: number) => {
    if (rounds?.tag === id) stop();
    if (how === 'aloud') { silent.stop(); const x = newRounds(id, pieces, total, speed); if (x) playRounds(x, countOne); return; }
    const one = pieces[0], sings = one.sings || 1;
    silent.begin({ tag: id, title: r.line, artist: ct(TEXT.silentOn), url: one.item.url, total, once: Math.max(1, secs(one.item.key) / sings), sings, rate: wordSpeed(one, speed), loud: how });
  };
  const start = () => run(loud, nonStop ? NON_STOP : todo);
  // Chosen while it plays: it goes on at the new loudness with what is left.
  const setLoud = (how: Loud) => { setChoseLoud(how); if (!on_) return; if (hush && how !== 'aloud') silent.tune({ loud: how }); else run(how, on_.total - on_.done); };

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
      <Text style={{ color: t.ink, fontFamily: fonts.gurmukhiBold, fontSize: size, lineHeight: GURMUKHI_LINE(size), marginTop: 6 }}>{keepMark(joinClosingMarks(r.line))}</Text>
      {small(`${name} · ${ct('Ang {n}', { n: r.ang })}`)}
      <View style={{ alignSelf: 'flex-start', marginTop: 10 }}>
        <Pill label={ct(isSaved ? TEXT.isSaved : TEXT.save)} active={isSaved} icon={isSaved ? 'heart' : 'heart-outline'} onPress={() => change((q) => toggleSaved(q, id))} />
      </View>

      {r.v ? (
        <View style={card}>
          <Text accessibilityRole="header" style={[typo('heading', ct(r.v.u ? TEXT.usual : TEXT.vidhi)), { color: t.ink }]}>{ct(r.v.u ? TEXT.usual : TEXT.vidhi)}</Text>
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
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 6 }}>
          <Text accessibilityRole="header" style={[typo('heading', ct(TEXT.practice)), { color: t.ink }]}>{ct(TEXT.practice)}</Text>
          {small(days ? ct(TEXT.dayOf, { d: Math.min(day, days), total: days }) : ct(TEXT.day, { d: day }))}
        </View>
        {/* What is done stands on the left and what is left on the right, each in times and in minutes (owner, 29 Dec 2026). */}
        <View accessible accessibilityLiveRegion="polite" accessibilityLabel={`${ct(TEXT.done)}: ${tally(today)}. ${ct(TEXT.left)}: ${toDo}`} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
          {([[TEXT.done, tally(today), 'left'], [TEXT.left, toDo, 'right']] as const).map(([word, value, side]) => (
            <View key={side} style={{ flex: 1 }}>
              <Text style={[typo('small', ct(word)), { color: t.sub, textAlign: side }]}>{ct(word)}</Text>
              <Text style={[typo('bodyStrong', value), { color: t.ink, textAlign: side }]}>{value}</Text>
            </View>
          ))}
        </View>
        <View accessible={false} style={{ height: 10, borderRadius: radius.round, backgroundColor: t.sand, overflow: 'hidden' }}>
          <View style={{ width: `${Math.min(100, (today / goal) * 100)}%`, height: 10, backgroundColor: t.accent }} />
        </View>
        {today >= goal ? small(ct(TEXT.doneToday)) : null}
        {small(ct(TEXT.times))}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <Pill label={r.v ? ct(TEXT.own, { n: dayGoal(r.v) }) : String(own)} active={!nonStop && !p.goals[id]} onPress={() => { setTyped(''); setGoal(0); }} />
          <TextBox value={typed ?? (p.goals[id] ? String(p.goals[id]) : '')} onChangeText={(v: string) => { const x = v.replace(/[^0-9]/g, '').slice(0, 9); setTyped(x); setGoal(Math.min(MAX_GOAL, Number(x))); }}
            keyboardType="number-pad" inputMode="numeric" placeholder={ct(TEXT.other)} accessibilityLabel={ct(TEXT.other)} placeholderTextColor={t.sub}
            style={[typo('body', ct(TEXT.other)), { flex: 1, minWidth: 130, maxWidth: 200, minHeight: MIN_TOUCH, paddingHorizontal: 12, color: t.ink, textAlign: 'center', borderWidth: p.goals[id] && !nonStop ? 2 : 1, borderColor: p.goals[id] && !nonStop ? t.ink : t.line, borderRadius: radius.field, backgroundColor: t.sunk }]} />
          {pieces.length ? <Pill label={ct(TEXT.nonStop)} active={nonStop} icon="repeat" onPress={() => setChoseOn((v) => !v)} /> : null}
        </View>
        {nonStop ? small(ct(TEXT.nonStopNote)) : null}
        {pieces.length ? (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {whole.length && sung.length ? (
              <Dropdown style={{ flex: 1 }} label={ct(TEXT.hear)} value={withKirtan ? 'kirtan' : 'paath'} choices={[{ value: 'paath' as const, label: ct(TEXT.paath) }, { value: 'kirtan' as const, label: ct(TEXT.kirtan) }]}
                onChange={setVoice} />
            ) : null}
            <Dropdown style={{ flex: 1 }} label={ct(TEXT.speed)} value={speed} choices={speeds.map(({ v, time }) => ({ value: v, label: `${v}×`, detail: time }))}
              onChange={(v) => { change((q) => ({ ...q, [withKirtan ? 'songSpeed' : 'paathSpeed']: v })); setRoundsSpeed(v); if (hush) silent.tune({ rate: wordSpeed(pieces[0], v) }); }} />
          </View>
        ) : null}
        {pieces.length && volumeSupport === 'full' ? (
          <Dropdown label={ct(TEXT.sound)} value={loud} choices={LOUDS.map((v) => ({ value: v, label: ct(TEXT.louds[v]), detail: ct(TEXT.loudDetail[v]) }))} onChange={setLoud} />
        ) : null}
        {loud !== 'aloud' ? <>{small(ct(Platform.OS === 'web' ? TEXT.silentWeb : TEXT.silentNote))}{small(ct(TEXT.silentHonest))}</> : null}
        {nonStop || loud !== 'aloud' || todo > 500 ? <BatteryNote /> : null}
        {hush && silent.paused ? <>{small(ct(TEXT.silentPaused))}<Button title={ct(TEXT.goOn)} icon="play" onPress={silent.goOn} /></> : null}
        {on_ ? <Button title={ct(TEXT.stop)} icon="stop" onPress={hush ? silent.stop : stop} /> : pieces.length ? <Button title={nonStop ? ct(TEXT.playOn) : ct(TEXT.play, { n: todo })} icon="repeat" onPress={start} /> : small(ct(TEXT.noSound))}
        {pieces.length ? (
          <View style={{ gap: 6 }}>
            {small(nonStop ? ct(TEXT.in24) : ct(TEXT.howLong, { n: todo }))}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: 6 }}>
              {speeds.map(({ v, time }) => (
                <View key={v} accessible accessibilityLabel={`${v}×, ${time}`} style={{ flexGrow: 1, flexBasis: '30%', alignItems: 'center', paddingVertical: 4, borderRadius: radius.chip, backgroundColor: v === speed ? t.sand : 'transparent' }}>
                  <Text style={[typo('bodyStrong', `${v}×`), { color: t.ink }]}>{`${v}×`}</Text>
                  <Text style={[typo('small', time), { color: v === speed ? t.ink : t.sub }]}>{time}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
          <Button title={ct(TEXT.one)} icon="add" tone="ghost" onPress={() => countOne(id)} />
          {today ? <Button title={ct(TEXT.undo)} icon="return-down-back" tone="ghost" onPress={() => change((q) => addCount(q, id, -1))} /> : null}
        </View>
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
              {linesFor(l, reading.letters).gurmukhi ? <Text style={{ color: t.ink, fontFamily: fonts.gurmukhiBold, fontSize: size, lineHeight: GURMUKHI_LINE(size) }}>{keepMark(joinClosingMarks(l.gurmukhi))}</Text> : null}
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
