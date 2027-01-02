import React, { useCallback, useEffect, useState } from 'react';
import { AppState, Platform, Pressable, Text, View } from 'react-native';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { confirmAction, tell } from '@/ask';
import { TextBox } from '@/keyboard/Keyboard';
import Constants from 'expo-constants';
import { VersionRows } from '@/updates/VersionRows';
import { useUpdateNews } from '@/updates/useNews';
import { Button, Card, fonts, GURMUKHI_LINE, ListBlock, ListGroup, ListItem, MIN_TOUCH, P, Pill, radius, Row, Screen, SectionTitle, SwitchRow, useTheme, type, typo } from '@/ui';
import { Icon } from '@/art/Icon';
import { TimePicker, twelveHour } from '@/TimePicker';
import { Fold } from '@/reader/Fold';
import { DisplaySection } from '@/display/DisplaySection';
import { EasySwitch } from '@/easy/EasySwitch';
import { useDisplay } from '@/display/context';
import { FixedText } from '@/display/Text';
import { useApp } from '@/store';
import { useAppLang, useOnboarding } from '@/onboarding/store';
import { LangNote } from '@/onboarding/LangNote';
import { reminderWords } from '@/calendar/remindStrings';
import { LANGS, LANG_NAMES } from '@/onboarding/logic';
import { useContent, API_URL } from '@/content';
import { CONTENT_TIMEOUT_MS } from '@/offline/load';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { TEXT as OWNER_TEXT } from '@/locallibrary/logic';
import { useEverywhere, useBackgroundLines } from '@/affirmations/everywhereStore';
import { statusOf, STATUS_TEXT } from '@/affirmations/everywhere';
import { EVERYWHERE, VOICE_TITLE, t3 } from '@/affirmations/notice';
import { clearReaderState } from '@/readerState';
import { clearLastAng } from '@/sggsState';
import { clearResume } from '@/listen/resumeStore';
import { clearUsed, useUsed } from '@/more/usedStore';
import { isEmpty } from '@/more/used';
import { GoalBox } from '@/simran/GoalBox';
import { DEFAULT_SETTINGS, FONT_STEP, MAX_FONT, MIN_FONT, SETTINGS_PAGES, UPDATED_FOR_MS, clampFont, contentRow, settingsPage, shownPages } from '@/settings';
import { applyAlarm, forgetAlarmStopped, loadAlarm, loadAlarmStopped, testAlarm } from '@/alarm/schedule';
import { openExact, readExact } from '@/alarm/exact';
import { DAYS, LIMITS, SNOOZE_MINUTES, alarmSummary, cleanAlarm, pickedTrack, type Alarm } from '@/alarm/logic';
import { useAlarmChoices } from '@/alarm/choices';
import type { ListenItem } from '@/listen/logic';
import { useAlarmText } from '@/alarm/useAlarmText';
import { DEFAULT_AMRIT_MESSAGE, MESSAGE_MAX, formatTime, loadTurnedOff, permissionHelp, sendTestNotification, useReminders, type DailyKey, type Permission } from '@/notifications';
import { LanguageChips } from '@/reading/LanguageChooser';
import { MeaningSettings } from '@/dailyquote/MeaningSettings';
import { SettingsAlerts } from '@/alerts/SettingsAlerts';

// The whole row is the switch, so the words can be tapped too (audit M10).
const Toggle = ({ label, detail, value, onChange }: { label: string; detail?: string; value: boolean; onChange: (v: boolean) => void }) => <SwitchRow label={label} detail={detail} value={value} onChange={onChange} />;

// One daily reminder: the switch with its time, and the dials to change the time, folded until the reminder is on or they are asked for.
function DailyReminder({ name, label, time, enabled, onToggle, onTime, children }: { name: string; label: string; time: { hour: number; minute: number }; enabled: boolean; onToggle: (v: boolean) => void; onTime: (hour: number, minute: number) => void; children?: React.ReactNode }) {
  const ct = useChrome();
  return (
    <>
      <SectionTitle title={name} />
      <ListGroup>
        <Toggle label={ct('Remind me at {time}', { time: formatTime(time.hour, time.minute) })} detail={twelveHour(ct, time.hour, time.minute)} value={enabled} onChange={onToggle} />
        <Fold label={ct('Change the time')} startOpen={enabled} style={{ borderTopWidth: 0, borderBottomWidth: 0, marginBottom: 0 }}>
          <TimePicker label={label} hour={time.hour} minute={time.minute} onChange={onTime} />
          {children}
        </Fold>
      </ListGroup>
    </>
  );
}

// The row to the background affirmations, saying what they are doing now, or why nothing shows.
AffirmRow.padsItself = true; // it is a ListItem (src/ui.tsx ListGroup)
function AffirmRow() {
  const ct = useChrome();
  const lang = useChromeLang();
  const p = useEverywhere();
  const { pool } = useBackgroundLines(p);
  return <ListItem icon="leaf" label={t3(EVERYWHERE.title, lang)} detail={ct(STATUS_TEXT[statusOf(p, pool.length, '/settings')])} onPress={() => router.push('/affirmations/background')} />;
}

function ReminderSettings() {
  const t = useTheme();
  const ct = useChrome();
  const { state, setSetting } = useApp();
  const s = state.settings;
  const remindersFix = useContent().on('reminders_fix'); // feat_reminders_fix
  const words = reminderWords(useAppLang());
  const { reminders: r, update, turnedOff, leaveOff } = useReminders({ hukam: { enabled: s.hukamReminder, hour: s.reminderHour, minute: s.reminderMinute } });
  const [draft, setDraft] = useState<string | null>(null);
  // Keep the store's copy of the Hukamnama reminder in step.
  useEffect(() => {
    if (!r) return;
    if (s.hukamReminder !== r.hukam.enabled) setSetting('hukamReminder', r.hukam.enabled);
    if (s.reminderHour !== r.hukam.hour) setSetting('reminderHour', r.hukam.hour);
    if (s.reminderMinute !== r.hukam.minute) setSetting('reminderMinute', r.hukam.minute);
  }, [r, s.hukamReminder, s.reminderHour, s.reminderMinute, setSetting]);
  if (!r) return null;
  const explain = (p: Permission) => {
    if (p === 'granted') return;
    if (Platform.OS === 'web') tell(ct('Notifications are off'), p === 'blocked' ? words.blocked : words.notAllowed);
    // Written steps only: the app never opens another app, the phone's Settings included (owner, 30 Nov 2026).
    else tell(ct('Notifications are off'), ct(permissionHelp()));
  };
  const toggle = async (which: 'hukam' | 'amrit' | 'nitnem', v: boolean) => {
    const p = await update({ ...r, [which]: { ...r[which], enabled: v } }, { ask: v });
    if (v) explain(p);
  };
  const test = async () => {
    const p = await sendTestNotification();
    if (p === 'granted') tell(ct('Test sent'), ct('It should arrive in about 5 seconds. You can lock your phone to see it.'));
    else explain(p);
  };
  const saveMessage = () => {
    if (draft === null) return;
    update({ ...r, amrit: { ...r.amrit, message: draft } }, { debounce: true });
    setDraft(null);
  };
  // The phone or browser stopped allowing notifications, so the app had to switch reminders off (critique M48): say which and why.
  const names = { hukam: ct('Hukamnama reminder'), amrit: ct('Amrit Vela reminder'), nitnem: ct('Nitnem reminder') };
  const onAgain = async () => {
    const back = (k: DailyKey) => r[k].enabled || turnedOff.includes(k);
    explain(await update({ hukam: { ...r.hukam, enabled: back('hukam') }, amrit: { ...r.amrit, enabled: back('amrit') }, nitnem: { ...r.nitnem, enabled: back('nitnem') } }, { ask: true }));
  };
  const stopped = ct('Turned off: {names}', { names: turnedOff.map((k) => names[k]).join(', ') });
  const why = ct('Notifications are not allowed for Sangat Saathi, so these reminders could not reach you and were switched off.');
  return (
    <>
      {turnedOff.length ? (
        <Card tone="sand">
          <Text accessibilityRole="header" style={[typo('bodyStrong', stopped), { color: t.ink }]}>{stopped}</Text>
          <Text style={[typo('body', why), { color: t.ink, marginTop: 4 }]}>{why}</Text>
          <Text style={[typo('small', why), { color: t.sub, marginTop: 4 }]}>{Platform.OS === 'web' ? words.blocked : ct(permissionHelp())}</Text>
          <Row style={{ marginTop: 12, flexWrap: 'wrap' }}>
            <Button title={ct('Turn on again')} icon="notifications" onPress={onAgain} />
            <Button title={ct('Leave off')} tone="ghost" onPress={leaveOff} />
          </Row>
        </Card>
      ) : null}
      <DailyReminder name={ct('Daily Hukamnama reminder')} label={ct('Hukamnama reminder')} time={r.hukam} enabled={r.hukam.enabled} onToggle={(v) => toggle('hukam', v)}
        onTime={(hour, minute) => update({ ...r, hukam: { ...r.hukam, hour, minute } }, { debounce: true })} />
      <DailyReminder name={ct('Amrit Vela reminder')} label={ct('Amrit Vela reminder')} time={r.amrit} enabled={r.amrit.enabled} onToggle={(v) => toggle('amrit', v)}
        onTime={(hour, minute) => update({ ...r, amrit: { ...r.amrit, hour, minute } }, { debounce: true })}>
          <Text style={[typo('label', ct('Message')), { color: t.ink, marginTop: 8 }]}>{ct('Message')}</Text>
          <TextBox
            value={draft ?? r.amrit.message}
            onChangeText={setDraft}
            onEndEditing={saveMessage}
            onBlur={saveMessage}
            placeholder={ct(DEFAULT_AMRIT_MESSAGE)}
            placeholderTextColor={t.sub}
            maxLength={MESSAGE_MAX}
            multiline
            accessibilityLabel={ct('Amrit Vela reminder message')}
            style={[type.body, { color: t.ink, backgroundColor: t.card, minHeight: MIN_TOUCH, borderWidth: 1, borderColor: t.line, borderRadius: radius.chip, paddingHorizontal: 12, paddingVertical: 10, marginTop: 6 }]}
          />
          <P muted style={{ fontSize: 13, marginTop: 6 }}>{ct('Leave empty to use the message shown.')}</P>
      </DailyReminder>
      {remindersFix || r.nitnem.enabled ? (
        <DailyReminder name={ct('Daily Nitnem reminder')} label={ct('Nitnem reminder')} time={r.nitnem} enabled={r.nitnem.enabled} onToggle={(v) => toggle('nitnem', v)}
          onTime={(hour, minute) => update({ ...r, nitnem: { ...r.nitnem, hour, minute } }, { debounce: true })} />
      ) : null}
      {/* Does a reminder reach this phone at all: one try for all of them. */}
      <Button title={ct('Send test notification')} tone="ghost" icon="notifications-outline" onPress={test} style={{ marginTop: 16, alignSelf: 'flex-start' }} />
      {Platform.OS === 'web' ? <P muted style={{ fontSize: 13, marginTop: 8 }}>{words.webDaily}</P> : null}
      <SettingsAlerts title={ct('When something new comes')} onHukam={() => { update({ ...r, hukam: { ...r.hukam, enabled: false } }); }} />
    </>
  );
}

// The alarm's picker: live stations and the Kirtan library's recordings, searched as you type. Mounted only while open,
// so the Kirtan library is asked only then.
function AlarmPicker({ onPick }: { onPick: (i: ListenItem) => void }) {
  const t = useTheme();
  const at = useAlarmText();
  const [q, setQ] = useState('');
  const { items, loading, offline } = useAlarmChoices(q, true);
  return (
    <View style={{ marginTop: 8 }}>
      <TextBox value={q} onChangeText={setQ} placeholder={at('Search kirtan or radio')} placeholderTextColor={t.sub} accessibilityLabel={at('Search kirtan or radio')}
        style={[type.body, { color: t.ink, minHeight: MIN_TOUCH, borderWidth: 1, borderColor: t.line, borderRadius: radius.chip, paddingHorizontal: 12 }]} />
      {loading && !items.length ? <P muted>{at('Looking for your kirtan…')}</P> : null}
      {!loading && !items.length ? <P muted>{q.trim() && !offline ? at('Nothing matches your search.') : at('No kirtan is loaded yet. Check your internet and open Settings again.')}</P> : null}
      {items.map((i) => (
        <Pressable key={i.key} accessibilityRole="button" accessibilityLabel={at('Use {title}', { title: i.title })} style={{ minHeight: MIN_TOUCH, justifyContent: 'center', paddingVertical: 4 }}
          onPress={() => onPick(i)}>
          <Text style={[typo('body', i.title), { color: t.ink }]}>{i.title}</Text>
          {i.artist || i.kind === 'radio' ? <Text style={[typo('small', i.kind === 'radio' ? i.note : i.artist), { color: t.sub }]}>{i.kind === 'radio' ? i.note : i.artist}</Text> : null}
        </Pressable>
      ))}
    </View>
  );
}

// Gurbani alarm (feat_kirtan_alarm): time, days, a kirtan or radio station, snooze, Off and Test. Plain words about the phone's limits.
// The website shows only a note: a web page cannot wake anyone while it is closed, so it offers no switch that would not work.
function AlarmSettings() {
  const t = useTheme();
  const at = useAlarmText();
  const ct = useChrome();
  const { on } = useContent();
  // "Open my Amritvela routine" (feat_amritvela_routine): with it the alarm can ring with no kirtan chosen.
  const routineOn = on('amritvela_routine');
  const [a, setA] = useState<Alarm | null>(null);
  const [picking, setPicking] = useState(false);
  const [note, setNote] = useState('');
  const [stopped, setStopped] = useState(false); // the app had to switch the alarm off
  const [exact, setExact] = useState(readExact); // may it ring at the exact minute (Android)
  useEffect(() => { if (Platform.OS !== 'web') { loadAlarm().then(setA); loadAlarmStopped().then(setStopped); } }, []);
  // Back from the phone's own settings: look again, and set the alarm once more when exact alarms have just been allowed.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') return;
      const now = readExact();
      if (exact === 'late' && now === 'ok') loadAlarm().then((saved) => (saved.enabled ? applyAlarm(saved, false, at, true) : null)).catch(() => {});
      setExact(now);
    });
    return () => sub.remove();
  }, [exact, at]);
  if (Platform.OS === 'web') {
    return (
      <>
        <SectionTitle title={at('Gurbani alarm')} />
        <ListGroup><P muted style={{ paddingVertical: 8 }}>{at('The Gurbani alarm works in the Sangat Saathi app on your phone. A web page cannot wake you while it is closed.')}</P></ListGroup>
      </>
    );
  }
  if (!a) return <P muted>{at('Starting…')}</P>;
  const apply = async (next: Alarm, ask = false) => {
    const clean = cleanAlarm(next);
    setA(clean);
    const res = await applyAlarm(clean, ask, at);
    setA(res.alarm);
    setStopped(await loadAlarmStopped());
    if (res.permission !== 'granted') tell(at('Notifications are off'), ct(permissionHelp()));
    return res;
  };
  const turnOn = async (v: boolean) => {
    if (v && !a.track && !(routineOn && a.routine)) { setNote(at(routineOn ? 'Choose a kirtan, or switch on "Open my Amritvela routine".' : 'Choose a kirtan first.')); setPicking(true); return; }
    if (v && !a.days.length) { setNote(at('Choose at least one day.')); return; }
    setNote('');
    await apply({ ...a, enabled: v }, v);
  };
  const toggleDay = (n: number) => apply({ ...a, days: a.days.includes(n) ? a.days.filter((d) => d !== n) : [...a.days, n] });
  const test = async () => {
    const r = await testAlarm(routineOn ? a : { ...a, routine: false }, at);
    if (r === 'no-track') { setNote(at(routineOn ? 'Choose a kirtan, or switch on "Open my Amritvela routine".' : 'Choose a kirtan first.')); setPicking(true); }
    else if (r === 'granted') tell(at('Test sent'), at(a.track ? 'The alarm notification arrives in about 5 seconds. Tap it to start the kirtan.' : 'The alarm notification arrives in about 5 seconds. Tap it to open your Amritvela routine.'));
    else tell(at('Notifications are off'), ct(permissionHelp()));
  };
  const time = formatTime(a.hour, a.minute);
  return (
    <>
      <SectionTitle title={at('Gurbani alarm')} />
      {stopped && !a.enabled ? (
        <Card tone="sand">
          <Text accessibilityRole="header" style={[typo('bodyStrong', at('The Gurbani alarm was turned off')), { color: t.ink }]}>{at('The Gurbani alarm was turned off')}</Text>
          <Text style={[typo('body', at('The Gurbani alarm was turned off')), { color: t.ink, marginTop: 4 }]}>{at('Notifications are not allowed for Sangat Saathi, so the alarm could not ring and was switched off. Your time, days and kirtan are kept.')}</Text>
          <Text style={[typo('small', ct(permissionHelp())), { color: t.sub, marginTop: 4 }]}>{ct(permissionHelp())}</Text>
          <Row style={{ marginTop: 12, flexWrap: 'wrap' }}>
            <Button title={ct('Turn on again')} icon="notifications" onPress={() => turnOn(true)} />
            <Button title={ct('Leave off')} tone="ghost" onPress={() => { setStopped(false); forgetAlarmStopped(); }} />
          </Row>
        </Card>
      ) : null}
      {a.enabled && exact === 'late' ? (
        <Card tone="sand">
          <Text accessibilityRole="header" style={[typo('bodyStrong', at('This alarm may ring late')), { color: t.ink }]}>{at('This alarm may ring late')}</Text>
          <Text style={[typo('body', at('This alarm may ring late')), { color: t.ink, marginTop: 4 }]}>{at("Your phone does not let Sangat Saathi ring at an exact minute. To allow it, open your phone's Settings, then Apps, then Special app access, then Alarms & reminders, choose Sangat Saathi and turn it on. The names can differ a little between phones. Until then, set your phone's own alarm too.")}</Text>
          <Row style={{ marginTop: 12 }}><Button title={at('Open Settings')} icon="alarm" onPress={openExact} /></Row>
        </Card>
      ) : null}
      <ListGroup>
        <Toggle label={a.enabled ? at('Alarm at {time}', { time }) : at('Alarm at {time} (off)', { time })} value={a.enabled} onChange={turnOn} />
        <View style={{ paddingVertical: 8 }}>
        <TimePicker label={at('Gurbani alarm')} hour={a.hour} minute={a.minute} onChange={(hour, minute) => apply({ ...a, hour, minute })} />
        <Text style={[typo('label', at('Days')), { color: t.ink, marginTop: 8 }]}>{at('Days')}</Text>
        <Row style={{ flexWrap: 'wrap', marginTop: 6 }}>{DAYS.map((d) => <Pill key={d.n} label={at(d.short)} accessibilityLabel={at(d.long)} active={a.days.includes(d.n)} onPress={() => toggleDay(d.n)} />)}</Row>
        <Text style={[typo('label', at('Kirtan')), { color: t.ink, marginTop: 8 }]}>{at('Kirtan')}</Text>
        <Button title={a.track ? a.track.title : at('Choose a kirtan')} tone="ghost" icon="musical-notes-outline" onPress={() => setPicking(!picking)} style={{ marginTop: 6 }} />
        {picking ? <AlarmPicker onPick={(i) => { setPicking(false); setNote(''); apply({ ...a, track: pickedTrack(i) }); }} /> : null}
        {a.track && routineOn && a.routine ? <Button title={at('Wake with no kirtan')} tone="ghost" icon="close-outline" onPress={() => apply({ ...a, track: null })} style={{ marginTop: 6 }} /> : null}
        {routineOn ? (
          <View style={{ marginTop: 8 }}>
            <SwitchRow label={at('Open my Amritvela routine')} value={a.routine} onChange={(v) => { setNote(!v && !a.track && a.enabled ? at('The alarm is off: choose a kirtan to switch it on again.') : ''); apply({ ...a, routine: v }); }} />
            <P muted style={{ fontSize: 13 }}>{at(a.track ? 'Tapping the alarm starts the kirtan, with a button to your Amritvela routine.' : 'Tapping the alarm opens your Amritvela routine. A kirtan is optional.')}</P>
            <Button title={at('Change my Amritvela routine')} tone="ghost" icon="list" onPress={() => router.push('/amritvela-routine')} style={{ marginTop: 6 }} />
          </View>
        ) : null}
        <Text style={[typo('label', at('Snooze')), { color: t.ink, marginTop: 8 }]}>{at('Snooze')}</Text>
        <Row style={{ marginTop: 6 }}>{SNOOZE_MINUTES.map((m) => <Pill key={m} label={at('{n} min', { n: m })} active={a.snooze === m} onPress={() => apply({ ...a, snooze: m })} />)}</Row>
        {note ? <Text accessibilityLiveRegion="polite" style={[typo('body', note), { color: t.ink, marginTop: 8 }]}>{note}</Text> : null}
        <P muted style={{ fontSize: 13, marginTop: 8 }}>{alarmSummary(a, at)}</P>
        <Button title={at('Test the alarm')} tone="ghost" icon="notifications-outline" onPress={test} style={{ marginTop: 8 }} />
        {a.enabled ? <Button title={at('Turn alarm off')} tone="ghost" icon="close-circle-outline" onPress={() => turnOn(false)} style={{ marginTop: 8 }} /> : null}
        {LIMITS.map((l) => <P key={l} muted style={{ fontSize: 13, marginTop: 6 }}>{at(l)}</P>)}
        </View>
      </ListGroup>
    </>
  );
}

// Gurbani text size, the same setting as A− / A+ in the reader, with a sample line so the size can be judged here.
function TextSize() {
  const t = useTheme();
  const ct = useChrome();
  const { state, setSetting } = useApp();
  const size = state.settings.fontSize;
  const by = (d: number) => setSetting('fontSize', clampFont(size + d));
  // With Display on, the box is also the live preview: translation size and line spacing.
  const display = useDisplay();
  const sub = Math.max(14, size * 0.6 * display.translationSize);
  const spaced = (line: number) => Math.ceil(line * display.lineSpacing);
  // The sample sits on the reading page, as the text will look in a reader.
  return (
    <View style={{ backgroundColor: t.reader, borderRadius: radius.card, borderWidth: 1, borderColor: t.line, padding: 16, marginBottom: 12 }}>
      <Text style={[typo('label', ct('Gurbani text size')), { color: t.ink }]}>{ct('Gurbani text size')}</Text>
      <FixedText>
        <Text
          accessibilityLabel={ct('Sample text at size {size}', { size })}
          style={{ color: t.ink, fontFamily: fonts.gurmukhi, fontSize: size, lineHeight: spaced(GURMUKHI_LINE(size)), marginVertical: 8, textAlign: 'center' }}
        >
          ਵਾਹਿਗੁਰੂ
        </Text>
        {display.enabled ? (
          <Text style={{ color: t.sub, fontFamily: fonts.body, fontSize: sub, lineHeight: spaced(Math.ceil(sub * 1.65)), marginBottom: 8, textAlign: 'center' }}>
            {ct('The translation is shown like this, under each line of Gurbani.')}
          </Text>
        ) : null}
      </FixedText>
      <Row style={{ justifyContent: 'center' }}>
        <Pill label="A−" accessibilityLabel={ct('Smaller text, now {size}', { size })} disabled={size <= MIN_FONT} onPress={() => by(-FONT_STEP)} />
        <Pill label="A+" accessibilityLabel={ct('Larger text, now {size}', { size })} disabled={size >= MAX_FONT} onPress={() => by(FONT_STEP)} />
        {size !== DEFAULT_SETTINGS.fontSize ? <Pill label={ct('Normal size')} onPress={() => setSetting('fontSize', DEFAULT_SETTINGS.fontSize)} /> : null}
      </Row>
    </View>
  );
}

// Forgets every saved reader position and "read today" mark, and the old-build scroll offsets in the store
// (the Reader falls back to those), so banis, Angs and Hukamnama start from the beginning and Home shows no progress bar.
function confirmResetReading(clearProgress: () => void, ct: ReturnType<typeof useChrome>) {
  confirmAction(ct('Reset reading progress?'), ct('Every bani and Ang will open from the start, and the "Read today" ticks are cleared. The Continue listening position is forgotten. Saved items and Simran counts are not changed.'), ct('Reset'),
    () => { clearProgress(); Promise.all([clearReaderState(), clearLastAng(), clearResume()]).then(() => tell(ct('Reading progress reset')), () => tell(ct('Reading progress was not fully reset'), ct('Please try again.'))); }, { destructive: true });
}

// The row that asks the server for new content (src/settings.ts contentRow): it says "Checking the server…", then what happened.
function ContentRow({ refresh, online }: { refresh: () => Promise<void>; online: boolean }) {
  const ct = useChrome();
  const [checking, setChecking] = useState(false);
  const [updated, setUpdated] = useState(false);
  useEffect(() => {
    if (!updated) return;
    const id = setTimeout(() => setUpdated(false), UPDATED_FOR_MS);
    return () => clearTimeout(id);
  }, [updated]);
  // The first answer after the app was opened may still be on its way: that is no missing connection yet.
  const [waited, setWaited] = useState(false);
  useEffect(() => { const id = setTimeout(() => setWaited(true), CONTENT_TIMEOUT_MS); return () => clearTimeout(id); }, []);
  const row = contentRow(!!API_URL, online || !(waited || updated), checking, updated);
  if (!row) return null;
  const ask = () => { setUpdated(false); setChecking(true); refresh().finally(() => { setChecking(false); setUpdated(true); }); };
  const detail = row.detail ? ct(row.detail) : undefined;
  return (
    <ListGroup>
      <ListBlock accessibilityLiveRegion="polite">
        <ListItem icon="refresh" onPress={row.canRefresh ? ask : undefined} label={ct(row.label)} detail={detail} a11y={detail ? `${ct(row.label)}. ${detail}` : undefined} />
      </ListBlock>
    </ListGroup>
  );
}

// Settings opens as a short list of pages; each page is this same screen with ?page=<id> (SETTINGS_PAGES in src/settings.ts), so
// a link to /settings still works and Back goes to the list.
export default function Settings() {
  const ct = useChrome();
  const { on } = useContent();
  const tour = useOnboarding();
  const has = { language: tour.flagOn || on('keyboard') };
  const page = settingsPage((useLocalSearchParams() as { page?: string | string[] }).page, has);
  if (!page) return <SettingsList has={has} />;
  const title = ct(SETTINGS_PAGES.find((p) => p.id === page)!.title);
  return (
    <Screen>
      <Stack.Screen options={{ title }} />
      {page === 'display' ? <DisplayPage /> : page === 'reading' ? <ReadingPage /> : page === 'language' ? <LanguagePage />
        : page === 'reminders' ? <ReminderPage /> : <AboutPage />}
    </Screen>
  );
}

function SettingsList({ has }: { has: { language: boolean } }) {
  const ct = useChrome();
  const { on } = useContent();
  const alarmOn = on('kirtan_alarm') && Platform.OS !== 'web';
  // A reminder or the alarm that the app had to switch off is said here too, where it is seen first.
  const [stopped, setStopped] = useState(false);
  useFocusEffect(useCallback(() => { let alive = true; Promise.all([loadTurnedOff(), alarmOn ? loadAlarmStopped() : false]).then(([k, alarm]) => { if (alive) setStopped(k.length > 0 || alarm); }); return () => { alive = false; }; }, [alarmOn]));
  const lang = useChromeLang();
  const news = useUpdateNews(); // a new version is ready, or a new app file is there
  return (
    <Screen grid>
      <ListGroup>
        {shownPages(has).map((p) => <ListItem key={p.id} icon={p.icon} label={ct(p.title)} detail={p.id === 'reminders' && stopped ? ct('A reminder was turned off. Tap to see why.') : ct(p.id === 'about' && news ? news : p.detail)} onPress={() => router.push({ pathname: '/settings', params: { page: p.id } })} />)}
      </ListGroup>
      {on('affirm_everywhere') ? (
        <ListGroup>
          <AffirmRow />
          {on('bg_voice') ? <ListItem icon="volume-low" label={t3(VOICE_TITLE, lang)} detail={ct('A calm voice reads your lines quietly. Start, voice, volume and Run all day.')} onPress={() => router.push('/affirmations/voice')} /> : null}
        </ListGroup>
      ) : null}
      {on('accounts') && API_URL ? (
        <>
          <SectionTitle title={ct('Your progress')} />
          <ListGroup>
            <ListItem icon="cloud-upload" label={ct('Save my progress online')} detail={ct('Optional. Carry your harmonium and Punjabi lessons to a new phone.')} href="/account" />
          </ListGroup>
        </>
      ) : null}
      {on('local_library') && API_URL ? (
        <>
          <SectionTitle title={ct(OWNER_TEXT.section)} />
          <ListGroup>
            <ListItem icon="musical-notes" label={ct(OWNER_TEXT.rowTitle)} detail={ct(OWNER_TEXT.rowDetail)} href="/my-library" />
          </ListGroup>
        </>
      ) : null}
    </Screen>
  );
}

// The alarm first on the phone. The website cannot ring one, so its note stands last there.
function ReminderPage() {
  const alarm = useContent().on('kirtan_alarm') ? <AlarmSettings /> : null;
  return Platform.OS === 'web' ? <><ReminderSettings />{alarm}</> : <>{alarm}<ReminderSettings /></>;
}

// "You open most" in More (feat_more_used): the way to put the tiles back in their usual places. With nothing counted it is no button.
function MostRow() {
  const ct = useChrome();
  const used = useUsed();
  const some = !!used && !isEmpty(used);
  const ask = () => confirmAction(ct('Put More back in its usual order?'), ct('The pages at the top of More go back to their usual places, and the counting starts again.'), ct('Reset to default'),
    () => { clearUsed().then((ok) => (ok ? tell(ct('More is in its usual order again')) : tell(ct('More could not be put back'), ct('Please try again.')))); }, { destructive: true, cancelText: ct('Cancel') });
  return (
    <ListGroup>
      <ListItem icon="grid" label={ct('Put More back in its usual order')} detail={ct(some ? 'Forgets what you open most' : 'Nothing has been counted yet')} onPress={some ? ask : undefined} />
    </ListGroup>
  );
}

function DisplayPage() {
  const ct = useChrome();
  const { state, setSetting } = useApp();
  const { on } = useContent();
  // Display (feat_display_settings) holds the text sizes and the theme; off, the Gurbani text size and dark mode show alone.
  const easy = <ListGroup><EasySwitch /></ListGroup>;
  const most = on('more_used') ? <MostRow /> : null;
  if (on('display_settings')) return <>{easy}<DisplaySection gurbani={<TextSize />} />{most}</>;
  return (
    <>
      {easy}
      <TextSize />
      <SectionTitle title={ct('Appearance')} />
      <ListGroup>
        <Toggle label={ct('Dark mode')} value={state.settings.dark} onChange={(v) => setSetting('dark', v)} />
      </ListGroup>
      {most}
    </>
  );
}

function ReadingPage() {
  const ct = useChrome();
  const { state, setSetting, clearProgress } = useApp();
  const { on } = useContent();
  const s = state.settings;
  return (
    <>
      <SectionTitle title={ct('Reading')} />
      {/* The letters and meanings of the Gurbani: the same chips as on every Gurbani page (src/reading), one choice. */}
      <View style={{ marginBottom: 12 }}><LanguageChips /></View>
      <ListGroup>
        <Toggle label={ct('Larivaar')} detail={ct('The words of a line written together, with no space between them.')} value={s.larivaar} onChange={(v) => setSetting('larivaar', v)} />
        {on('keep_awake') ? <Toggle label={ct('Keep screen on while reading')} value={s.keepAwake} onChange={(v) => setSetting('keepAwake', v)} /> : null}
        <ListItem label={ct('Reset reading progress')} detail={ct('Start every bani and Ang from the beginning.')} onPress={() => confirmResetReading(clearProgress, ct)} />
      </ListGroup>
      {/* Meaning language by section (feat_meaning_by_section, off): the Pangti of the day and Nitnem apart from the rest. */}
      {on('meaning_by_section') ? <MeaningSettings /> : null}
      <SectionTitle title={ct('Simran goal')} />
      <GoalBox goal={s.simranGoal} onSave={(n) => setSetting('simranGoal', n)} />
    </>
  );
}

function LanguagePage() {
  const ct = useChrome();
  const { state, setSetting } = useApp();
  const { on } = useContent();
  const tour = useOnboarding();
  return (
    <>
      {tour.flagOn ? (
        <>
        <SectionTitle title={ct('App language')} />
        <Row style={{ marginBottom: 8 }}>{LANGS.map((l) => <Pill key={l} label={LANG_NAMES[l]} active={tour.saved.lang === l} icon={tour.saved.lang === l ? 'checkmark' : undefined} onPress={() => tour.setLang(l)} />)}</Row>
        <LangNote />
        <ListGroup>
          <ListItem icon="repeat" label={ct('Repeat the welcome tour')} detail={ct('Language, text size, reminders and a short tour of the app.')} onPress={tour.restart} />
        </ListGroup>
        </>
      ) : null}
      {on('keyboard') ? (
        <>
          <SectionTitle title={ct('Typing')} />
          <ListGroup>
            <SwitchRow label={ct('Use the in-app keyboard on every text box')} value={state.settings.keyboard === 'app'} onChange={(v) => setSetting('keyboard', v ? 'app' : 'device')}
              detail={ct('Punjabi, Hindi and English keys. When this is off, press the globe in any text box to use them.')} />
          </ListGroup>
        </>
      ) : null}
    </>
  );
}

function AboutPage() {
  const ct = useChrome();
  const { refresh, online, on } = useContent();
  return (
    <>
      <VersionRows />
      <ListGroup>
        <ListItem icon="lock-closed" label={ct('Privacy policy')} detail={ct('What stays on your device, and what is sent')} href="/privacy" />
        {on('credits_page') ? <ListItem icon="information-circle" label={ct('Credits')} detail={ct('Pictures, fonts, text and audio sources')} href="/credits" /> : null}
      </ListGroup>
      <ContentRow refresh={refresh} online={online} />
    </>
  );
}
