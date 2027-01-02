// Sankat Mochan Shabad: one shabad. What it is read for, its vidhi, the other ways of reading it that the books give (?id= is the one chosen), the paath with the audio repeated as many times as wanted, today's
// count, a reminder, the kirtan of it, and its words and meanings from BaniDB.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, Text, View } from 'react-native';
import { Icon } from '@/art/Icon';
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
import { CAN_SILENT } from '@/silent/make';
import { SoundBars } from '@/silent/Bars';
import { AboutSilent, useSilentWarning } from '@/silent/Warning';
import { useListen } from '@/listen/PlayerProvider';
import { useMiniPlayerSpace } from '@/listen/placement';
import { secondsFor, newRounds, NON_STOP, totalFor, voiceOf, wordSpeed, speedsFor, type Piece } from '@/listen/rounds';
import { setShabadReminder, type Permission } from '@/notifications';
import { useOfficialLinks } from '@/officiallinks/hooks';
import { toPlayerItem } from '@/officiallinks/logic';
import { AidLines } from '@/reading/AidLines';
import { LanguageChooser } from '@/reading/LanguageChooser';
import { useReading } from '@/reading/useReading';
import { linesFor } from '@/scripts/logic';
import { joinClosingMarks, keepMark } from '@/reader/closing';
import { keepText, loadShabad, usePothi } from '@/pothi/storage';
import { clampSize, withAids, type PothiShabad } from '@/pothi/logic';
import { twelveHour } from '@/TimePicker';
import { Dropdown } from '@/dropdown/Dropdown';
import { TextBox } from '@/keyboard/Keyboard';
import { ALL_DAYS, byNeed, pickWay, waysOf, type Entry, type Way, dayGoal, dayNumber, daysOf, firstReminder, localDay, MAX_GOAL, needText, paathSpeed, lineKirtanUrl, paathUrl, sitting, typedCount, wayLines, WEEKDAYS, type Remind } from '@/rakhya/collection';
import { C, change, countOne, usePractice } from '@/rakhya/storage';
import { entryName } from '@/rakhya/Row';
import { useAboutShabad, useSavedShabads } from '@/rakhya/saved';
import { useSaveItem } from '@/favourites/FavSheet';
import { rakhyaKey } from '@/rakhya/savedKey';
import { Recordings } from '@/rakhya/Recordings';
import { HOME_TITLE, TEXT } from '@/rakhya/logic';
import { kirtanOf, lineRow, type Kirtan } from '@/rakhya/kirtan';
import KIRTAN from '@/data/sankat_kirtan.json';


const NON = -1, OTHER = -2; // in the list of times: non-stop, and a number of one's own
const COUNTS = [1, 11, 21, 51, 108];
const QUARTERS = Array.from({ length: 96 }, (_, i) => i * 15); // the times of day of the reminder, in minutes

export default function RakhyaShabad() {
  const t = useTheme(), ct = useChrome(), lang = useAppLang();
  const { on } = useContent();
  const { id = '' } = useLocalSearchParams<{ id?: string }>();
  const r = C.byId.get(id);
  const extra = useMiniPlayerSpace();
  const p = usePractice();
  const savedOnes = useSavedShabads(), about = useAboutShabad(), save = useSaveItem(); // the app's one Saved list
  const size = clampSize(usePothi().prefs.size);
  const { rows } = useOfficialLinks('rakhya_links');
  const { rounds, playRounds, changeRounds, stop, volumeSupport, currentTime, phase } = useListen();
  const silent = useSilent();
  const warn = useSilentWarning('paath');
  const [choseLoud, setChoseLoud] = useState<Loud>('aloud');
  const [text, setText] = useState<PothiShabad | 'failed' | null>(null);
  const [perm, setPerm] = useState<Permission>('granted');
  const typing = useRef<ReturnType<typeof setTimeout> | null>(null), latest = useRef<(n: number) => void>(() => {});
  // Another way of reading the same shabad was pressed: what was chosen goes along, and what played plays on in that way.
  const carry = useRef<{ play: boolean; loud: Loud; nonStop: boolean; kirtan: boolean } | null>(null), goOn = useRef<(c: NonNullable<typeof carry.current>) => void>(() => {});
  const doneAt = useRef({ id: '', n: 0, sec: 0 }); // the time that was spent on what is done today
  const [typed, setTyped] = useState<string | null>(null); // the person's own number, as it is being typed; null: the box is closed
  const [waysOpen, setWaysOpen] = useState(false), waysLine = useRef<View>(null); // the other ways stand behind one line, so that Play is near
  const open = on('rakhya') && !!r, shabadId = r?.s; // another way of reading has the same words: they are not fetched again
  const load = useCallback(() => {
    if (!shabadId) return;
    setText(null);
    loadShabad(shabadId).then(({ shabad, fromPhone }) => { setText(shabad); if (!fromPhone) keepText(shabad); }).catch(() => setText('failed'));
  }, [shabadId]);
  useEffect(() => { if (open) load(); }, [open, load]);
  const [voice, setVoice] = useState<'paath' | 'kirtan'>('paath'); // for this shabad only: a choice made on one page never changes another
  const [choseOn, setChoseOn] = useState(false); // non-stop, until Stop (owner, 29 Dec 2026)
  useEffect(() => () => { if (typing.current) clearTimeout(typing.current); }, [id]);
  useEffect(() => {
    const c = carry.current;
    carry.current = null;
    setTyped(null); setWaysOpen(false);
    if (c) { setVoice(c.kirtan ? 'kirtan' : 'paath'); setChoseOn(c.nonStop); setChoseLoud(c.loud); if (c.play) goOn.current(c); return; }
    setVoice(rounds?.tag === id ? voiceOf(rounds) : 'paath'); setChoseOn((rounds?.tag === id ? rounds.total : silent.quiet?.tag === id ? silent.quiet.total : 0) === NON_STOP); setChoseLoud('aloud');
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  // Only the part of a longer shabad that the reading is of: a pauri, a salok, the first part of a chhant.
  const lines = useMemo(() => (text && text !== 'failed' && r ? text.lines.map(withAids).filter((l) => (!r.v0 || Number(l.id) >= r.v0) && (!r.v1 || Number(l.id) <= r.v1)) : []), [text, r]);
  const reading = useReading(lines);

  if (!open || !r) return <Screen><Stack.Screen options={{ title: ct(HOME_TITLE) }} /><StateNote body={ct(on('rakhya') ? TEXT.nothing : TEXT.off)}><HomeButton /></StateNote></Screen>;

  const need = needText(C.needs[r.n], lang), name = entryName(r, ct);
  const ways = waysOf(C, id), isWay = (tag?: string) => ways.some((x) => x.id === tag);
  const own = sitting(r.v), goal = p.goals[id] || dayGoal(r.v), times = p.goals[id] || own;
  const today = p.counts[id]?.[localDay()] || 0, day = dayNumber(p, id), days = daysOf(r.v);
  const keepGoal = (n: number) => change((q) => { const { [id]: _, ...rest } = q.goals; return { ...q, goals: n ? { ...rest, [id]: n } : rest }; });
  // A line with a kirtan of its own (k) has that one first; every time it is sung in it counts.
  const lineUrl = lineKirtanUrl(API_URL, r);
  const kirtan = [...(lineUrl ? [lineRow(id, r.line, r.k![1], lineUrl)] : []), ...kirtanOf(KIRTAN as Kirtan[], r.s, API_URL, rows)];
  // The paath of exactly the words on this page, from its first word to its last: a recording of its own.
  const url = paathUrl(API_URL, r);
  const whole: Piece[] = url ? [{ item: { key: `paath:${id}`, id, kind: 'kirtan', title: r.line, artist: '', theme: '', note: '', url, license: '', home: `/rakhya/shabad?id=${id}` }, from: 0, to: 1000, paath: true }] : [];
  // A recording that itself sings the shabad 11 or 108 times is for listening, never for the count.
  const sung: Piece[] = kirtan.filter((x) => !/\b(\d+ ?x|\d+ times)\b/i.test(x.title)).slice(0, 1).map((x) => ({ item: toPlayerItem(x, 'rakhya_links'), from: 0, to: 1000, ...(x.stream === lineUrl && r.k ? { sings: r.k[2] } : {}) }));
  const hush = silent.quiet?.tag === id ? silent.quiet : null; // this shabad, going on softly behind everything (src/rakhya/Silent.tsx)
  const mine = rounds?.tag === id ? rounds : null;
  // What is really heard while it plays, also after the page was left and opened again; else what is chosen.
  const heard = hush ? (hush.url && hush.url === sung[0]?.item.url ? 'kirtan' : 'paath') : mine ? voiceOf(mine) : voice;
  // Completely silent is always the paath: it is short, and nobody hears which of the two it is.
  const withKirtan = sung.length > 0 && !(whole.length && !mine && (hush ? silent.loud : choseLoud) === 'silent') && (heard === 'kirtan' || !whole.length);
  const pieces = withKirtan ? sung : whole, speed = withKirtan ? p.songSpeed : paathSpeed(p, r);
  const on_ = hush || mine, loud = hush ? silent.loud : mine ? 'aloud' : choseLoud;
  const nonStop = on_ ? on_.total === NON_STOP : choseOn;
  const todo = totalFor(times, today);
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
  const tally = (n: number, sec = timeOf(n, speed)) => `${ct(n === 1 ? TEXT.timeOne : TEXT.timesN, { n })}${pieces.length ? ` · ${clockOf(sec)}` : ''}`;
  // What is done keeps its time when another speed is chosen: only what is counted after that has the new one.
  if (pieces.length && (doneAt.current.id !== id || doneAt.current.n > today)) doneAt.current = { id, n: today, sec: timeOf(today, speed) };
  else if (pieces.length && doneAt.current.n < today) doneAt.current = { id, n: today, sec: doneAt.current.sec + timeOf(today - doneAt.current.n, speed) };
  const was = doneAt.current.sec;
  const toDo = nonStop ? ct(TEXT.nonStop) : tally(toGo);
  // How long the whole count takes at each speed, so the person can choose by the time there is (owner, 29 Dec 2026).
  const speeds = speedsFor(Platform.OS === 'web', !withKirtan).map((v) => ({ v, time: nonStop ? ct(TEXT.timesN, { n: Math.floor(86400 * 100 / Math.max(1, timeOf(100, v))) }) : clockOf(timeOf(todo, v)) }));
  // at: seconds into the recording, so that a change of loudness goes on at the same word and does not start over.
  const run = async (how: Loud, total: number, parts = pieces, v = speed, at = 0) => {
    const one = parts[0], sings = one?.sings || 1;
    if (!one) return;
    change((q) => pickWay(C, q, id));
    if (isWay(rounds?.tag)) stop(); // one shabad never plays twice at once, whichever way it was begun in
    if (how === 'aloud') {
      if (isWay(silent.quiet?.tag)) await silent.stop(); // the phone's sound mode is set back first, or a call would not stop the shabad
      const x = newRounds(id, parts, total, v);
      if (x) playRounds(x, countOne, at);
      return;
    }
    silent.begin({ tag: id, title: r.line, artist: ct(TEXT.silentOn), url: one.item.url, total, once: Math.max(1, secs(one.item.key) / sings), sings, rate: wordSpeed(one, v), loud: how, at });
  };
  goOn.current = (c) => { run(c.loud, c.nonStop ? NON_STOP : todo, c.kirtan ? sung : whole, c.kirtan ? p.songSpeed : paathSpeed(p, r)); };
  const choose = (way: string) => {
    if (Platform.OS === 'web') waysLine.current?.focus(); // the pressed row goes away with the list
    if (way === id) { setWaysOpen(false); return; }
    carry.current = { play: hush ? !silent.paused : !!mine && phase !== 'paused', loud, nonStop, kirtan: withKirtan };
    change((q) => pickWay(C, q, way));
    router.setParams({ id: way });
  };
  const start = () => run(loud, nonStop ? NON_STOP : todo);
  const place = () => (hush ? silent.where() : currentTime), rest = () => (on_ ? Math.max(1, on_.total - on_.done) : todo);
  // Whatever is chosen while it plays, it goes on playing: with what is left, at the same place when it is the same recording.
  const setLoud = (how: Loud) => { if (how === 'silent' && how !== loud) warn.before(() => putLoud(how)); else putLoud(how); };
  const putLoud = (how: Loud) => {
    setChoseLoud(how);
    if (!on_ || how === loud) return;
    if (how === 'silent' && withKirtan && whole.length) { setVoice('paath'); run(how, rest(), whole, paathSpeed(p, r)); return; }
    if (hush && how !== 'aloud') silent.tune({ loud: how }); else run(how, rest(), pieces, speed, place());
  };
  const changeVoice = (v: 'paath' | 'kirtan') => {
    if (v === (withKirtan ? 'kirtan' : 'paath')) return;
    setVoice(v);
    const parts = v === 'kirtan' ? sung : whole, fast = v === 'kirtan' ? p.songSpeed : paathSpeed(p, r);
    if (mine) changeRounds(id, { pieces: parts, speed: fast }); else if (hush) run(loud, rest(), parts, fast);
  };
  // The number while it plays: as if it had been chosen before it began; the sound is not touched.
  const retotal = (n: number) => { const total = n === NON_STOP ? n : totalFor(n, today, on_?.done || 0); if (mine) changeRounds(id, { total }); else if (hush) silent.tune({ total }); };
  // While a number is typed, the 1 of 125 must not end what plays: it counts when the typing has rested for two seconds.
  latest.current = retotal;
  const waitTyped = (n: number) => { if (typing.current) clearTimeout(typing.current); typing.current = setTimeout(() => latest.current(n), 2000); };
  const setTimes = (n: number) => {
    if (typing.current) clearTimeout(typing.current);
    setTyped(n === OTHER ? String(p.goals[id] || '') : null);
    if (n === OTHER) { setChoseOn(false); if (nonStop) retotal(times); return; }
    const on = n === NON;
    setChoseOn(on);
    if (!on) keepGoal(n === own ? 0 : n);
    retotal(on ? NON_STOP : n);
  };
  const timeText = (n: number) => (pieces.length ? clockOf(timeOf(n, speed)) : '');
  const counts = [...new Set([own, ...COUNTS, ...(p.goals[id] ? [p.goals[id]] : [])])].sort((x, y) => x - y);
  const timesChoices = [
    ...counts.map((n) => ({ value: n, label: ct(n === 1 ? TEXT.timeOne : TEXT.timesN, { n }), detail: r.v && n === own ? ct(TEXT.own) : timeText(n) })),
    ...(pieces.length ? [{ value: NON, label: ct(TEXT.nonStop), detail: ct(TEXT.dayNight) }] : []),
    { value: OTHER, label: ct(TEXT.other), detail: '' },
  ];

  const rem = p.remind[id] || firstReminder(r.v);
  const setRem = async (next: Remind) => {
    change((q) => ({ ...q, remind: { ...q.remind, [id]: next } }));
    const res = await setShabadReminder(id, next, ct(HOME_TITLE), ct(TEXT.remindBody, { need }), id, true).catch(() => 'denied' as Permission);
    setPerm(res);
    if (next.enabled && res !== 'granted') change((q) => ({ ...q, remind: { ...q.remind, [id]: { ...next, enabled: false } } }));
  };
  const clock = twelveHour(ct, rem.hour, rem.minute);
  const heart = savedOnes.find((x) => isWay(x.id)) || r, isSaved = heart !== r || savedOnes.includes(r); // one heart for the shabad, by whichever way it was saved
  const card = [raised(t), { padding: 16, marginTop: 16, gap: 10 }];
  const at = rem.hour * 60 + rem.minute;
  const clocks = [...new Set([...QUARTERS, at])].sort((x, y) => x - y).map((m) => ({ value: m, label: twelveHour(ct, Math.floor(m / 60), m % 60) }));
  // One day of the week or every day; several days, chosen before this list came, stay as they are until another is picked.
  const dayValue = rem.days.length === 7 ? 0 : rem.days.length === 1 ? rem.days[0] : -1;
  const dayChoices = [{ value: 0, label: ct(TEXT.everyDay) }, ...ALL_DAYS.map((d) => ({ value: d, label: ct(WEEKDAYS[d - 1]) })), ...(dayValue < 0 ? [{ value: -1, label: rem.days.map((d) => ct(WEEKDAYS[d - 1])).join(', ') }] : [])];
  const howOf = (l: ReturnType<typeof wayLines>[number]) => ct(l.how, { ...(l.values || {}), ...(l.day ? { day: ct(WEEKDAYS[l.day - 1]) } : {}) });
  const vidhi = (v: Way) => wayLines(v).map((l, i) => (
    <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
      <Text style={[typo('small', ct(l.what)), { color: t.sub, width: 104, paddingTop: 2 }]}>{ct(l.what)}</Text>
      <Text style={[typo('body', howOf(l)), { color: t.ink, flex: 1 }]}>{howOf(l)}</Text>
    </View>
  ));
  // One way of reading in one line, as the list of the ways has it.
  const short = (v?: Way) => (v ? wayLines(v).map((l) => (l.what === 'Begin on' ? ct(TEXT.begin, { day: howOf(l) }) : howOf(l))).join(' · ') : ct(TEXT.noVidhi));
  const keeps = (x: Entry) => {
    const n = p.counts[x.id]?.[localDay()], m = p.remind[x.id];
    const when = m?.enabled ? twelveHour(ct, m.hour, m.minute) : '';
    return [rounds?.tag === x.id || silent.quiet?.tag === x.id ? ct('Playing now') : '', n ? `${ct(TEXT.done)}: ${ct(n === 1 ? TEXT.timeOne : TEXT.timesN, { n })}` : '',
      when && m ? `${ct(TEXT.remind)}: ${m.days.length === 7 ? ct(TEXT.remindOn, { time: when }) : ct(TEXT.remindDay, { day: m.days.map((d) => ct(WEEKDAYS[d - 1])).join(', '), time: when })}` : ''].filter(Boolean).join(' · ');
  };
  const wayRow = (x: Entry, label: string, head: boolean) => {
    const here = x.id === id, book = entryName(x, ct), kept = keeps(x);
    return (
      <Pressable key={x.id} onPress={() => choose(x.id)} accessibilityRole="radio" accessibilityState={{ checked: here }} aria-checked={here} accessibilityLabel={[label, book, short(x.v).replace(/[.।]$/, ''), kept].filter(Boolean).join('. ')}
        style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', gap: 12, paddingVertical: 8, backgroundColor: pressed ? t.sand : 'transparent' })}>
        <Icon name={here ? 'radio-button-on' : 'radio-button-off'} size={24} color={here ? t.primary : t.sub} />
        <View style={{ flex: 1, gap: 2 }}>
          {head ? <Text style={[typo('label', label, 16), { color: t.ink }]}>{label}</Text> : null}
          <Text style={[typo('small', book), { color: t.sub }]}>{x.v?.u ? `${book} · ${ct(TEXT.usual)}` : book}</Text>
          <Text style={[typo('small', short(x.v)), { color: t.ink }]}>{short(x.v)}</Text>
          {kept ? <Text style={[typo('small', kept), { color: t.sub }]}>{kept}</Text> : null}
        </View>
      </Pressable>
    );
  };
  // The closed line tells what the others are: their needs, those for the same need by how they are read, and what is done or playing in them.
  const others = ways.filter((x) => x.id !== id), otherNeeds = byNeed(others).filter(({ n }) => n !== r.n).map(({ n }) => needText(C.needs[n], lang));
  const waysTitle = ct(TEXT.otherWays, { n: others.length }), waysTell = [otherNeeds.join(' · '), ...others.filter((x) => x.n === r.n).map((x) => short(x.v))].filter(Boolean);
  const waysKept = others.filter((x) => keeps(x)).map((x) => `${entryName(x, ct)} · ${keeps(x)}`);
  const small = (s: string) => <Text style={[typo('small', s), { color: t.sub }]}>{s}</Text>;

  // Four choices stand two and two; three leave How loud a row of its own.
  const both = whole.length > 0 && sung.length > 0 && loud !== 'silent';
  const speedBox = pieces.length ? (
    <Dropdown style={{ flex: 1 }} label={ct(TEXT.speed)} value={speed} choices={speeds.map(({ v, time }) => ({ value: v, label: `${v}×`, detail: time }))}
      onChange={(v) => { change((q) => ({ ...q, [withKirtan ? 'songSpeed' : 'paathSpeed']: v })); changeRounds(id, { speed: v }); if (hush) silent.tune({ rate: wordSpeed(pieces[0], v) }); }} />
  ) : null;

  return (
    <Screen>
      <Stack.Screen options={{ title: name }} />
      <Text accessibilityRole="header" style={[typo('title', need), { color: t.ink }]}>{need}</Text>
      <Text style={{ color: t.ink, fontFamily: fonts.gurmukhiBold, fontSize: size, lineHeight: GURMUKHI_LINE(size), marginTop: 6 }}>{keepMark(joinClosingMarks(r.line))}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 }}>
        <Text style={[typo('small', name), { color: t.sub, flex: 1 }]}>{`${name} · ${ct('Ang {n}', { n: r.ang })}`}</Text>
        <Pill label={ct(isSaved ? TEXT.isSaved : TEXT.save)} active={isSaved} icon={isSaved ? 'heart' : 'heart-outline'} onPress={() => save({ key: rakhyaKey(heart.id), ...about(heart) })} />
      </View>

      {r.v || others.length ? (
        <View style={card}>
          <Text accessibilityRole="header" style={[typo('heading', ct(r.v?.u ? TEXT.usual : TEXT.vidhi)), { color: t.ink }]}>{ct(r.v?.u ? TEXT.usual : TEXT.vidhi)}</Text>
          {r.v ? vidhi(r.v) : small(ct(TEXT.noVidhi))}
          {others.length ? (
            <Pressable ref={waysLine} onPress={() => setWaysOpen(!waysOpen)} accessibilityRole="button" accessibilityState={{ expanded: waysOpen }} aria-expanded={waysOpen} accessibilityLabel={[waysTitle, ...waysTell, ...waysKept].join('. ')}
              style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 10, borderTopWidth: 1, borderColor: t.line, backgroundColor: pressed ? t.sand : 'transparent' })}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[typo('label', waysTitle, 16), { color: t.ink }]}>{waysTitle}</Text>
                {waysOpen ? null : <>{[...waysTell, ...waysKept].map((s) => <React.Fragment key={s}>{small(s)}</React.Fragment>)}</>}
              </View>
              <Icon name={waysOpen ? 'chevron-up' : 'chevron-down'} size={22} color={t.icon} />
            </Pressable>
          ) : null}
          {others.length && waysOpen ? (
            <>
              {small(ct(TEXT.waysHow))}
              <View accessibilityRole="radiogroup" accessibilityLabel={ct(TEXT.ways)}>
                {byNeed(ways).map(({ n, ways: same }, i) => (
                  <View key={n} style={i ? { borderTopWidth: 1, borderColor: t.line } : undefined}>{same.map((x, k) => wayRow(x, needText(C.needs[n], lang), !k))}</View>
                ))}
              </View>
            </>
          ) : null}
        </View>
      ) : null}

      <View style={card}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 6 }}>
          <Text accessibilityRole="header" style={[typo('heading', ct(TEXT.practice)), { color: t.ink }]}>{ct(TEXT.practice)}</Text>
          {small(days ? ct(TEXT.dayOf, { d: Math.min(day, days), total: days }) : ct(TEXT.day, { d: day }))}
        </View>
        {/* What is done stands on the left and what is left on the right, each in times and in minutes (owner, 29 Dec 2026). */}
        <View accessible accessibilityLiveRegion="polite" accessibilityLabel={`${ct(TEXT.done)}: ${tally(today, was)}. ${ct(TEXT.left)}: ${toDo}`} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
          {([[TEXT.done, tally(today, was), 'left'], [TEXT.left, toDo, 'right']] as const).map(([word, value, side]) => (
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
        {/* What is chosen stands in two even rows; each opens its own list, with the time it takes (owner, 29 Dec 2026: it was crowded). */}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Dropdown style={{ flex: 1 }} label={ct(TEXT.times)} value={typed !== null ? OTHER : nonStop ? NON : times} choices={timesChoices} onChange={setTimes} searchable={false} />
          {both ? (
            <Dropdown style={{ flex: 1 }} label={ct(TEXT.hear)} value={withKirtan ? 'kirtan' : 'paath'} choices={[{ value: 'paath' as const, label: ct(TEXT.paath) }, { value: 'kirtan' as const, label: ct(TEXT.kirtan) }]} onChange={changeVoice} />
          ) : speedBox}
        </View>
        {typed !== null ? (
          <TextBox value={typed} onChangeText={(v: string) => { const x = typedCount(v), n = Math.min(MAX_GOAL, Number(x)); setTyped(x); keepGoal(n); waitTyped(n || own); }}
            keyboardType="number-pad" inputMode="numeric" placeholder={ct(TEXT.other)} accessibilityLabel={ct(TEXT.other)} placeholderTextColor={t.sub} autoFocus
            style={[typo('body', ct(TEXT.other)), { minHeight: MIN_TOUCH, paddingHorizontal: 14, color: t.ink, borderWidth: 1, borderColor: t.primary, borderRadius: radius.field, backgroundColor: t.bg }]} />
        ) : null}
        {pieces.length ? (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {both ? speedBox : null}
            {volumeSupport === 'full' || CAN_SILENT ? (
              <Dropdown style={{ flex: 1 }} label={ct(TEXT.sound)} value={loud} choices={LOUDS.filter((v) => v === 'aloud' || (v === 'silent' ? CAN_SILENT && whole.length > 0 : volumeSupport === 'full')).map((v) => ({ value: v, label: ct(TEXT.louds[v]), detail: ct(TEXT.loudDetail[v]) }))} onChange={setLoud} />
            ) : null}
          </View>
        ) : null}
        {hush && loud === 'silent' ? (
          <View style={{ gap: 6 }}>
            <SoundBars levels={silent.levels} at={() => (silent.sounding() ? silent.where() : -1)} label={ct(TEXT.bars)} />
            {silent.levels || silent.paused ? null : small(ct(TEXT.making))}
          </View>
        ) : null}
        {hush && silent.paused ? <>{small(ct(TEXT.silentPaused))}<Button title={ct(TEXT.goOn)} icon="play" onPress={silent.goOn} /></> : null}
        {on_ ? <Button title={ct(TEXT.stop)} icon="stop" onPress={hush ? silent.stop : stop} /> : pieces.length ? <Button title={nonStop ? ct(TEXT.playOn) : todo === 1 ? ct(TEXT.playOne) : ct(TEXT.play, { n: todo })} icon="repeat" onPress={start} /> : small(ct(TEXT.noSound))}
        {mine && phase === 'error' ? <P>{ct(TEXT.cannotPlay)}</P> : null}
        {nonStop && loud === 'aloud' ? small(ct(TEXT.nonStopNote)) : null}
        {loud !== 'aloud' ? small(ct(loud === 'silent' ? (Platform.OS === 'web' ? TEXT.mutedWeb : TEXT.mutedNote) : Platform.OS === 'web' ? TEXT.silentWeb : TEXT.silentNote)) : null}
        {loud === 'silent' ? <>{small(ct(TEXT.silentWhat))}<AboutSilent onPress={warn.read} /></> : null}
        {warn.sheet}
        {loud === 'whisper' || loud === 'silent' ? small(ct(TEXT.silentHonest)) : null}
        {nonStop || loud !== 'aloud' || todo > 500 ? <BatteryNote /> : null}
      </View>

      <View style={card}>
        <SwitchRow label={ct(TEXT.remind)} value={rem.enabled} disabled={Platform.OS === 'web'} onChange={(v) => setRem({ ...rem, enabled: v })}
          detail={Platform.OS === 'web' ? ct(TEXT.remindWeb) : rem.days.length === 7 ? ct(TEXT.remindOn, { time: clock }) : ct(TEXT.remindDay, { day: rem.days.map((d) => ct(WEEKDAYS[d - 1])).join(', '), time: clock })} />
        {Platform.OS !== 'web' && rem.enabled ? (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Dropdown style={{ flex: 1 }} label={ct(TEXT.time)} value={at} choices={clocks} searchable={false} onChange={(m) => setRem({ ...rem, hour: Math.floor(m / 60), minute: m % 60 })} />
            <Dropdown style={{ flex: 1 }} label={ct(TEXT.dayField)} value={dayValue} choices={dayChoices} searchable={false} onChange={(d) => { if (d >= 0) setRem({ ...rem, days: d ? [d] : ALL_DAYS }); }} />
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
