// "My reminders" on the Calendar screen (feat_reminders_fix): list, add, edit, delete, a test reminder, and the honest note
// about what this device can and cannot do. Drawn only while the switch is on.
import { hasWords, loadWords } from '@/words/words';
import React, { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Modal } from '@/page/Modal';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { confirmAction } from '@/ask';
import { TextBox, KeyboardArea } from '@/keyboard/Keyboard';
import { Button, Card, ListGroup, MIN_TOUCH, P, Pill, SectionTitle, SwitchKnob, column, radius, type, typo, useTheme } from '@/ui';
import { Dropdown } from '@/dropdown/Dropdown';
import { TimePicker } from '@/TimePicker';
import { Icon } from '@/art/Icon';
import { pressedState } from '@/a11y';
import { useAppLang } from '@/onboarding/store';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { type CalEvent, dateCaution, eventTitle, formatDate } from './logic';
import { type DateParts, type Draft, type Reminder, DEFAULT_TIME, TITLE_MAX, dateOf, daysIn, draftForEvent, draftOf, hhmm, nextFires, partsOf, reminderChoices, titleIn, webNoteFor, yearly } from './remind';
import { askPermission, currentPermission, currentWebPush, lookForWebPush, sendTestIn1Minute, setReminderLang, useReminderList, webPermission } from './remindStore';
import { reminderWords } from './remindStrings';

const isWeb = Platform.OS === 'web';
const EMPTY: Draft = { eventId: null, title: '', date: '', yearly: false, hour: DEFAULT_TIME.hour, minute: DEFAULT_TIME.minute, leadDays: 1 };

function useWords() {
  const lang = useAppLang();
  setReminderLang(lang);
  return reminderWords(lang);
}

// What this device can do, said plainly.
export function ReminderNote() {
  const w = useWords();
  const t = useTheme();
  const { webPush, webOffer } = useReminderList();
  // On the web it says whether the server sends this browser its reminders while the page is closed (syncWebPush).
  const canPush = isWeb && typeof window !== 'undefined' && 'PushManager' in window && typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
  const note = isWeb ? webNoteFor(canPush, webPush, webOffer, webPermission()) : null;
  useEffect(() => { if (canPush && note === null) lookForWebPush(); }, [canPush, note]);
  if (isWeb && !note) return null;
  const text = !note ? w.phoneNote : { closed: w.webPushNote, ask: w.webPushAsk, blocked: w.webPushBlocked, later: w.webPushLater, open: w.webNote }[note];
  return <Text style={[typo('small', text), { color: t.sub, marginBottom: 8 }]}>{text}</Text>;
}

function Row({ r, title, onEdit, onToggle, onDelete }: { r: Reminder; title: string; onEdit: () => void; onToggle: () => void; onDelete: () => void }) {
  const w = useWords();
  const lang = useChromeLang();
  const t = useTheme();
  const next = nextFires(r, new Date(), 1)[0];
  const rule = `${r.leadDays === 1 ? w.dayBefore : w.onTheDay}, ${hhmm(r.hour, r.minute)}, ${yearly(r) ? w.yearlyOn : w.yearlyOff}`;
  const nextText = r.on ? (next ? w.nextAt(`${formatDate(next.at, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }, lang)} ${hhmm(r.hour, r.minute)}`) : w.noNext) : w.paused;
  const btn = { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center' as const, justifyContent: 'center' as const };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingRight: 4 }}>
      <Pressable onPress={onEdit} accessibilityRole="button" accessibilityLabel={`${w.edit}: ${title}. ${rule}. ${nextText}`}
        style={({ pressed }) => [{ flex: 1, paddingVertical: 12, paddingLeft: 4, minHeight: 60, borderRadius: radius.chip }, pressed && { backgroundColor: t.sand }]}>
        <Text style={[typo('label', title, 16), { color: t.ink }]}>{title}</Text>
        <Text style={[typo('small', rule), { color: t.sub }]}>{rule}</Text>
        <Text style={[typo('small', nextText), { color: t.sub }]}>{nextText}</Text>
      </Pressable>
      <Pressable onPress={onToggle} accessibilityRole="switch" accessibilityState={{ checked: r.on }} aria-checked={r.on} accessibilityLabel={`${title}, ${w.when}`}
        style={{ minWidth: 56, minHeight: 56, alignItems: 'center', justifyContent: 'center' }}>
        <SwitchKnob value={r.on} />
      </Pressable>
      <Pressable onPress={onDelete} accessibilityRole="button" accessibilityLabel={`${w.remove}: ${title}`} style={btn}>
        <Icon name="trash-outline" size={22} color={t.icon} />
      </Pressable>
    </View>
  );
}

// The day, the month and the year from three lists: nobody has to type a date. The year waits for the day and the month, and
// is not asked for a reminder that comes every year.
function DateChoice({ parts, yearly: everyYear, onChange }: { parts: DateParts; yearly: boolean; onChange: (p: DateParts) => void }) {
  const w = useWords();
  const lang = useChromeLang();
  const date = dateOf(parts), shown = partsOf(date), thisYear = new Date().getFullYear(), from = Math.min(thisYear, shown.year ?? thisYear);
  const box = { flexGrow: 1, flexBasis: 96 };
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      <Dropdown style={box} label={w.day} placeholder={parts.day ? undefined : w.day} value={shown.day ?? parts.day} searchable={false}
        choices={Array.from({ length: daysIn(parts) }, (_, i) => ({ value: i + 1, label: String(i + 1) }))} onChange={(day) => onChange({ ...parts, day })} />
      <Dropdown style={box} label={w.month} placeholder={parts.month ? undefined : w.month} value={parts.month} searchable={false}
        choices={Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: formatDate(new Date(2000, i, 1), { month: 'long' }, lang) }))} onChange={(month) => onChange({ ...parts, month })} />
      {date && !everyYear ? (
        <Dropdown style={box} label={w.year} value={shown.year} searchable={false}
          choices={Array.from({ length: thisYear + 10 - from + 1 }, (_, i) => ({ value: from + i, label: String(from + i) }))} onChange={(year) => onChange({ ...parts, year })} />
      ) : null}
    </View>
  );
}

// Add or edit. `start` is the prefilled draft; `editId` is set when editing; `only`: the day is chosen already (Remind me on it).
export function ReminderEditor({ start, editId, events, only, onClose, onDone }: { start: Draft | null; editId?: string; events: CalEvent[]; only?: boolean; onClose: () => void; onDone: (message: string) => void }) {
  const w = useWords();
  const ct = useChrome();
  const lang = useChromeLang();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { save } = useReminderList();
  const [d, setD] = useState<Draft>(EMPTY);
  const [parts, setParts] = useState<DateParts>(partsOf(''));
  const [mode, setMode] = useState<'event' | 'custom'>('custom');
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [perm, setPerm] = useState<string>('granted');
  useEffect(() => {
    if (!start) return;
    setD(start); setParts(partsOf(start.date)); setMode(start.eventId ? 'event' : 'custom'); setQ(''); setError('');
    currentPermission().then(setPerm);
  }, [start]);
  // The Hindi names are in the word file, which an English page has not read yet: read it once, then look again.
  const [named, setNamed] = useState(() => hasWords('hi'));
  useEffect(() => { if (start && !named) loadWords('hi').then(() => setNamed(true), () => {}); }, [start, named]);
  // Only days still ahead, the next one first (H12).
  const matches = useMemo(() => reminderChoices(events, new Date(), q, (e) => `${(['en', 'pa', 'hi'] as const).map((l) => eventTitle(e, l)).join(' ')} ${ct(e.category)}`), [events, q, start, lang, ct, named]);
  const title = titleIn(d, events, lang);
  const put = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }));
  const submit = async () => {
    setBusy(true); setError('');
    const r = await save(d, editId).catch(() => null);
    setBusy(false);
    if (!r) return setError(w.errSave);
    if (!r.ok) return setError({ title: w.errTitle, date: w.errDate, past: w.errPast, full: w.errFull }[r.error]);
    onDone(r.permission === 'granted' ? w.saved : `${w.saved} ${r.permission === 'unsupported' ? w.unsupported : r.permission === 'blocked' ? w.blocked : w.denied}`);
  };
  const chip = (label: string, active: boolean, onPress: () => void) => <Pill key={label} label={label} active={active} onPress={onPress} />;
  return (
    <Modal visible={!!start} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardArea>
        <ScrollView style={{ flex: 1, backgroundColor: t.bg }} keyboardShouldPersistTaps="handled" contentContainerStyle={[column, { padding: 20, paddingTop: Platform.OS === 'ios' ? 20 : insets.top + 12, paddingBottom: insets.bottom + 32, gap: 12 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text accessibilityRole="header" style={[typo('title', editId ? w.edit : w.add), { color: t.ink, flex: 1 }]}>{editId ? w.edit : w.add}</Text>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={w.close} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="close" size={24} color={t.icon} />
            </Pressable>
          </View>
          {perm !== 'granted' && perm !== 'blocked' ? <Card tone="sand"><P>{w.why}</P></Card> : null}
          {perm === 'blocked' ? <Card tone="sand"><P>{w.blocked}</P></Card> : null}
          {only ? null : <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {chip(w.fromCalendar, mode === 'event', () => { setMode('event'); put({ eventId: null }); })}
            {chip(w.custom, mode === 'custom', () => { setMode('custom'); setParts(partsOf(d.date)); put({ eventId: null }); })}
          </View>}
          {only ? <Text style={[typo('heading', title), { color: t.ink }]}>{title}</Text> : mode === 'event' ? (
            <View style={{ gap: 8 }}>
              <TextBox value={q} onChangeText={setQ} placeholder={w.search} accessibilityLabel={w.search} style={{ minHeight: MIN_TOUCH, fontFamily: typo('body', q || w.search).fontFamily, borderWidth: 1, borderColor: t.line, borderRadius: radius.chip, paddingHorizontal: 12, color: t.ink }} placeholderTextColor={t.sub} />
              {matches.length === 0 ? <P muted>{w.noMatch}</P> : (
                <ListGroup>
                  {matches.map(({ event: e, date }) => {
                    const when = formatDate(date, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }, lang);
                    const caution = dateCaution(e) ? ct(dateCaution(e)) : '';
                    const line = [ct(e.category), when, caution].filter(Boolean).join(' · ');
                    return (
                      <Pressable key={e.id} onPress={() => setD(draftForEvent(e, new Date()))} accessibilityRole="button" accessibilityState={{ selected: d.eventId === e.id }} {...pressedState(d.eventId === e.id)}
                        accessibilityLabel={[eventTitle(e, lang), ct(e.category), when, caution].filter(Boolean).join(', ')}
                        style={({ pressed }) => [{ minHeight: MIN_TOUCH, justifyContent: 'center', paddingVertical: 8, paddingHorizontal: 8, borderRadius: radius.chip }, (pressed || d.eventId === e.id) && { backgroundColor: t.sand }]}>
                        <Text style={[typo('label', eventTitle(e, lang)), { color: t.ink }]}>{eventTitle(e, lang)}</Text>
                        <Text style={[typo('small', line), { color: t.sub }]}>{line}</Text>
                      </Pressable>
                    );
                  })}
                </ListGroup>
              )}
            </View>
          ) : (
            <View style={{ gap: 8 }}>
              <Text style={[typo('label', w.name), { color: t.ink }]}>{w.name}</Text>
              <TextBox value={d.title} onChangeText={(v) => put({ title: v.slice(0, TITLE_MAX) })} placeholder={w.namePlaceholder} accessibilityLabel={w.name} maxLength={TITLE_MAX}
                style={{ minHeight: MIN_TOUCH, fontFamily: typo('body', d.title || w.namePlaceholder).fontFamily, borderWidth: 1, borderColor: t.line, borderRadius: radius.chip, paddingHorizontal: 12, color: t.ink }} placeholderTextColor={t.sub} />
              <Text style={[typo('label', w.date), { color: t.ink }]}>{w.date}</Text>
              <DateChoice parts={parts} yearly={d.yearly} onChange={(p) => { setParts(p); put({ date: dateOf(p) }); setError(''); }} />
            </View>
          )}
          {!only && mode === 'event' && d.eventId ? <Text style={[typo('label', title), { color: t.ink }]}>{title}</Text> : null}
          <Text style={[typo('label', w.time), { color: t.ink }]}>{w.time}</Text>
          <TimePicker label={w.time} hour={d.hour} minute={d.minute} onChange={(hour, minute) => put({ hour, minute })} />
          <Text style={[typo('label', w.when), { color: t.ink }]}>{w.when}</Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {chip(w.dayBefore, d.leadDays === 1, () => put({ leadDays: 1 }))}
            {chip(w.onTheDay, d.leadDays === 0, () => put({ leadDays: 0 }))}
          </View>
          <Pressable onPress={() => put({ yearly: !d.yearly })} accessibilityRole="switch" accessibilityState={{ checked: d.yearly }} aria-checked={d.yearly} accessibilityLabel={w.yearly}
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 56 }}>
            <Text style={[typo('body', w.yearly), { color: t.ink, flex: 1 }]}>{w.yearly}</Text>
            <SwitchKnob value={d.yearly} />
          </Pressable>
          {error ? <Text accessibilityLiveRegion="polite" style={[typo('body', error), { color: t.danger ?? t.ink }]}>{error}</Text> : null}
          <Button title={w.save} onPress={submit} disabled={busy} />
          <Button title={w.cancel} tone="ghost" onPress={onClose} />
        </ScrollView>
      </KeyboardArea>
    </Modal>
  );
}

// A reminder that came due while the page is open or was closed (website): first on the calendar, not in the list far below,
// because a browser with notifications off shows it nowhere else.
export function DueReminders() {
  const w = useWords();
  const t = useTheme();
  const { alerts, dismissAlert } = useReminderList();
  return (
    <>
      {alerts.map((a) => (
        <Card key={a.key} tone="sand" style={{ marginBottom: 8 }}>
          <Text accessibilityLiveRegion="polite" style={[typo('label', `${w.missed}${a.title}`), { color: t.ink }]}>{a.missed ? `${w.missed}: ` : ''}{a.title}</Text>
          <Text style={[typo('small', a.body), { color: t.sub }]}>{a.body}</Text>
          <Pressable onPress={() => dismissAlert(a.key)} accessibilityRole="button" accessibilityLabel={`${w.dismiss}: ${a.title}`} style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}>
            <Text style={[typo('label', w.dismiss), { color: t.primary }]}>{w.dismiss}</Text>
          </Pressable>
        </Card>
      ))}
    </>
  );
}

// The whole panel. `events` are the calendar's events (for the picker).
export function RemindersPanel({ events }: { events: CalEvent[] }) {
  const w = useWords();
  const lang = useChromeLang();
  const t = useTheme();
  const { list, ready, setOn, remove } = useReminderList();
  const [editing, setEditing] = useState<{ draft: Draft; id?: string } | null>(null);
  const [message, setMessage] = useState('');
  const test = async () => {
    const p = await sendTestIn1Minute();
    setMessage(p === 'granted' || (isWeb && p === 'unsupported') ? w.testSent(isWeb && currentWebPush() !== 'on') : p === 'blocked' ? w.blocked : p === 'unsupported' ? w.unsupported : w.denied);
  };
  return (
    <View accessibilityLabel={w.heading}>
      <SectionTitle title={w.heading} />
      {!ready ? <P muted>{w.loading}</P> : list.length === 0 ? <P muted>{w.empty}</P> : (
        <ListGroup>
          {list.map((r) => (
            <Row key={r.id} r={r} title={titleIn(r, events, lang)} onEdit={() => setEditing({ draft: draftOf(r), id: r.id })} onToggle={() => setOn(r.id, !r.on)}
              onDelete={() => confirmAction(w.remove, w.confirmDelete(titleIn(r, events, lang)), w.remove, () => { remove(r.id); setMessage(w.deleted); }, { destructive: true, cancelText: w.cancel })} />
          ))}
        </ListGroup>
      )}
      <View style={{ gap: 8, marginTop: 8, marginBottom: 8, alignItems: 'flex-start' }}>
        <Button title={w.add} icon="add" onPress={() => setEditing({ draft: { ...EMPTY } })} />
        <Button title={w.test} tone="ghost" icon="notifications-outline" onPress={test} />
      </View>
      {message ? <Text accessibilityLiveRegion="polite" style={[typo('body', message), { color: t.ink, marginBottom: 8 }]}>{message}</Text> : null}
      <ReminderNote />
      <ReminderEditor start={editing?.draft ?? null} editId={editing?.id} events={events} onClose={() => setEditing(null)} onDone={(m) => { setEditing(null); setMessage(m); }} />
    </View>
  );
}

// Used by the event sheet: opens the editor already filled for that event.
export function RemindMeButton({ event }: { event: CalEvent }) {
  const w = useWords();
  const t = useTheme();
  const [open, setOpen] = useState<Draft | null>(null);
  const [message, setMessage] = useState('');
  return (
    <View>
      <Button title={w.addForEvent} icon="notifications-outline" onPress={() => setOpen(draftForEvent(event, new Date()))} />
      {message ? <Text accessibilityLiveRegion="polite" style={[typo('body', message), { color: t.ink, marginTop: 6 }]}>{message}</Text> : null}
      <ReminderEditor only start={open} events={[event]} onClose={() => setOpen(null)} onDone={(m) => { setOpen(null); setMessage(m); }} />
    </View>
  );
}
