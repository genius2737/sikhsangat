// Gurbani alarm (feat_kirtan_alarm): pure rules, no phone modules, so they can be tested with plain node.
export const ALARM_KEY = 'sangat-saathi:alarm:v1';
export const SNOOZE_MINUTES = [5, 10, 15] as const;
export const DEFAULT_SNOOZE = 10;
// Day numbers match expo-notifications weekly triggers: 1 = Sunday ... 7 = Saturday.
export const DAYS = [
  { n: 2, short: 'Mon', long: 'Monday' }, { n: 3, short: 'Tue', long: 'Tuesday' }, { n: 4, short: 'Wed', long: 'Wednesday' },
  { n: 5, short: 'Thu', long: 'Thursday' }, { n: 6, short: 'Fri', long: 'Friday' }, { n: 7, short: 'Sat', long: 'Saturday' }, { n: 1, short: 'Sun', long: 'Sunday' },
] as const;

// `url`, `artist` and `kind`: what the alarm screen needs to play a Kirtan library recording or a station's stream
// without looking it up again (kept only with an https address). An older alarm saved only key and title.
export type AlarmTrack = { key: string; title: string; url?: string; artist?: string; kind?: 'kirtan' | 'library' | 'radio' };
// `routine`: the alarm also opens the person's Amritvela routine (feat_amritvela_routine, src/amritvela/routine.ts). With it,
// the kirtan is optional: an alarm with no kirtan opens the routine straight away.
export type Alarm = { enabled: boolean; hour: number; minute: number; days: number[]; track: AlarmTrack | null; snooze: number; routine: boolean };
export const DEFAULT_ALARM: Alarm = { enabled: false, hour: 4, minute: 0, days: [1, 2, 3, 4, 5, 6, 7], track: null, snooze: DEFAULT_SNOOZE, routine: false };

const clampInt = (v: unknown, min: number, max: number, fb: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fb;

// Anything read from storage or typed in goes through here. A bad value falls back; an alarm with no day, or with neither a
// track nor the routine, is off.
export function cleanAlarm(v: any): Alarm {
  const days = Array.isArray(v?.days) ? [...new Set(v.days.filter((d: unknown) => Number.isInteger(d) && (d as number) >= 1 && (d as number) <= 7))].sort() as number[] : DEFAULT_ALARM.days;
  const key = typeof v?.track?.key === 'string' ? v.track.key.slice(0, 200) : '';
  const title = typeof v?.track?.title === 'string' ? v.track.title.replace(/\s+/g, ' ').trim().slice(0, 160) : '';
  const url = typeof v?.track?.url === 'string' && /^https:\/\/\S+$/i.test(v.track.url) && v.track.url.length <= 2000 ? v.track.url : '';
  const artist = typeof v?.track?.artist === 'string' ? v.track.artist.replace(/\s+/g, ' ').trim().slice(0, 160) : '';
  const kind = ['kirtan', 'library', 'radio'].includes(v?.track?.kind) ? (v.track.kind as 'kirtan' | 'library' | 'radio') : undefined;
  const track: AlarmTrack | null = key ? { key, title, ...(url && kind ? { url, kind, ...(artist ? { artist } : {}) } : {}) } : null;
  const snooze = (SNOOZE_MINUTES as readonly number[]).includes(v?.snooze) ? v.snooze : DEFAULT_SNOOZE;
  const routine = v?.routine === true;
  return {
    enabled: v?.enabled === true && days.length > 0 && (!!track || routine),
    hour: clampInt(v?.hour, 0, 23, DEFAULT_ALARM.hour), minute: clampInt(v?.minute, 0, 59, DEFAULT_ALARM.minute), days, track, snooze, routine,
  };
}

export function parseAlarm(raw: string | null): Alarm {
  try { return raw ? cleanAlarm(JSON.parse(raw)) : { ...DEFAULT_ALARM }; } catch { return { ...DEFAULT_ALARM }; }
}

export const alarmId = (day: number) => `kirtan-alarm-${day}`;
export const SNOOZE_ID = 'kirtan-alarm-snooze';
export const ALARM_IDS = [1, 2, 3, 4, 5, 6, 7].map(alarmId);

// Android 12 and later ring at the exact minute only while the person allows "Alarms & reminders" for the app; Android 14 and
// later start with it off. `allowed` is what the phone answered (null: this build cannot ask).
export type ExactState = 'ok' | 'late' | 'unknown';
export const exactState = (allowed: boolean | null): ExactState => (allowed === null ? 'unknown' : allowed ? 'ok' : 'late');

// What the alarm page shows. `key`: the kirtan named by the notification that opened it. Opened any other way it does not start
// anything: it says which alarm is set, or that none is (L8). On the website, where no alarm can be set, it says that.
export type AlarmPage = 'loading' | 'ring' | 'set' | 'none' | 'web';
export const alarmPage = (a: Alarm | null, key: string | undefined, web = false): AlarmPage => (!a ? 'loading' : key ? 'ring' : a.enabled ? 'set' : web ? 'web' : 'none');

export const snoozeDate = (now: number, minutes: number) => new Date(now + clampInt(minutes, 1, 60, DEFAULT_SNOOZE) * 60000);

// `tr` turns an English word into the app language (src/alarm/strings.ts); plain English without it.
type Tr = (en: string) => string;
const same: Tr = (en) => en;

export function describeDays(days: number[], tr: Tr = same) {
  if (days.length === 7) return tr('Every day');
  if (!days.length) return tr('No days chosen');
  return DAYS.filter((d) => days.includes(d.n)).map((d) => tr(d.short)).join(', ');
}

export const alarmSummary = (a: Alarm, tr: Tr = same) =>
  !a.enabled ? tr('Off') : `${String(a.hour).padStart(2, '0')}:${String(a.minute).padStart(2, '0')}, ${describeDays(a.days, tr)}${a.track ? `, ${a.track.title}` : ''}${a.routine ? `, ${tr('then your Amritvela routine')}` : ''}`;

// What the alarm does when tapped: start the kirtan, open the routine, or both (kirtan first, with a button to the routine).
// `routineOn`: feat_amritvela_routine is on now; while it is off the routine part does nothing.
export type AlarmPlan = { kirtan: boolean; routine: 'none' | 'open' | 'button' | 'off' };
export function alarmPlan(a: Alarm, routineOn: boolean): AlarmPlan {
  const kirtan = !!a.track;
  if (!a.routine) return { kirtan, routine: 'none' };
  if (!routineOn) return { kirtan, routine: 'off' };
  return { kirtan, routine: kirtan ? 'button' : 'open' };
}

// Plain words about what a normal app cannot do. Shown next to the alarm, never hidden.
export const LIMITS = [
  'This is a notification alarm, not the phone\'s own clock alarm. It cannot ring through silent mode or Do Not Disturb unless you allow Sangat Saathi in those settings.',
  'Battery saver or "optimised battery" can delay or stop it. Keep this app out of battery restrictions for the alarm to be on time.',
  'The kirtan plays from the internet when you open the alarm. If you are offline it will not play, so keep your phone\'s own alarm as a back-up.',
  'The kirtan starts after you tap the alarm notification, not by itself while the phone sleeps.',
];

// The player item for a saved choice, from what was kept with it (null: an older alarm that kept only key and title).
export function trackItem(t: AlarmTrack | null) {
  if (!t || !t.url || !t.kind) return null;
  const id = t.key.slice(t.key.indexOf(':') + 1);
  return { key: t.key, id, kind: t.kind, title: t.title, artist: t.artist ?? '', theme: '', note: t.kind === 'radio' ? 'Live radio' : '', url: t.url, license: '' };
}
// A choice from the picker: its key, title and how to play it again.
export const pickedTrack = (i: { key: string; title: string; url: string; artist?: string; kind: string }): AlarmTrack =>
  cleanAlarm({ track: { key: i.key, title: i.title, url: i.url, artist: i.artist, kind: i.kind === 'radio' ? 'radio' : i.kind } }).track as AlarmTrack;
