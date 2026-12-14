// The reminder switch on the welcome tour: on -> the two times, why permission is needed, the phone's or browser's own
// question, then a plain result. It saves the same daily reminders that Settings > Reminders shows.
import React, { useState } from 'react';
import { AccessibilityInfo, Platform, Text, View } from 'react-native';
import { Button, SwitchRow, type, useTheme } from '@/ui';
import { TimePicker } from '@/TimePicker';
import { useApp } from '@/store';
import { useChrome } from '@/chrome/useChrome';
import { formatTime, useReminders, type Reminders } from '@/notifications';
import { askPermission, currentPermission } from '@/calendar/remindStore';
import { reminderWords } from '@/calendar/remindStrings';
import { useOnboarding } from './store';

type Stage = 'idle' | 'ask' | 'set' | 'blocked' | 'notAllowed' | 'noBrowser';

const isWeb = Platform.OS === 'web';

export function ReminderStep() {
  const th = useTheme();
  const ct = useChrome();
  const { t, saved } = useOnboarding();
  const s = useApp().state.settings;
  // The same seed as Settings, so an older Hukamnama reminder is not lost when the tour is repeated.
  const { reminders: r, update } = useReminders({ hukam: { enabled: s.hukamReminder, hour: s.reminderHour, minute: s.reminderMinute } });
  const [stage, setStage] = useState<Stage>('idle');
  if (!r) return null;
  const w = reminderWords(saved.lang);
  const enabled = r.amrit.enabled || r.nitnem.enabled;
  const open = enabled || stage !== 'idle';
  const times = `${formatTime(r.amrit.hour, r.amrit.minute)}, ${formatTime(r.nitnem.hour, r.nitnem.minute)}`;
  const both = (on: boolean): Reminders => ({ ...r, amrit: { ...r.amrit, enabled: on }, nitnem: { ...r.nitnem, enabled: on } });
  const message = stage === 'blocked' ? w.blocked : stage === 'notAllowed' ? w.notAllowed : stage === 'noBrowser' ? w.noBrowser
    : enabled ? w.setFor(times) : '';

  const show = (next: Stage, said: string) => {
    setStage(next);
    // Android and the web read the live region below; iOS has none.
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(said);
  };
  const turnOn = async () => {
    await update(both(true), { ask: false });
    show('set', w.setFor(times));
  };
  const toggle = async (on: boolean) => {
    if (!on) { setStage('idle'); await update(both(false), { ask: false }); return; }
    setStage('ask');
    const p = await currentPermission();
    if (p === 'granted') await turnOn();
    else if (p === 'unsupported') show('noBrowser', w.noBrowser);
    else if (isWeb && p === 'blocked') show('blocked', w.blocked);
  };
  // A tap of its own, so the reason above is read before the question appears.
  const allow = async () => {
    let p = await askPermission(false);
    // A browser that was told no will not ask again, so "switch it on again" would be wrong there.
    if (isWeb && p === 'denied' && (await currentPermission()) === 'blocked') p = 'blocked';
    if (p === 'granted') await turnOn();
    else if (p === 'unsupported') show('noBrowser', w.noBrowser);
    else if (p === 'blocked') show('blocked', w.blocked);
    else show('notAllowed', w.notAllowed);
  };
  const setTime = (key: 'amrit' | 'nitnem') => (hour: number, minute: number) =>
    update({ ...r, [key]: { ...r[key], hour, minute } }, { debounce: true });
  const refused = stage === 'blocked' || stage === 'notAllowed' || stage === 'noBrowser';

  return (
    <View style={{ gap: 12 }}>
      <SwitchRow label={t('reminders_amritvela')} value={enabled || stage === 'ask'} onChange={toggle} />
      {open ? (
        <>
          {(['amrit', 'nitnem'] as const).map((key) => {
            const label = key === 'amrit' ? ct('Amrit Vela reminder') : t('tour_nitnem_title');
            return (
              <View key={key}>
                <Text style={[type.label, { color: th.ink }]}>{label}</Text>
                <TimePicker label={label} hour={r[key].hour} minute={r[key].minute} onChange={setTime(key)} />
              </View>
            );
          })}
          <Text style={[type.small, { color: th.sub }]}>{w.why}</Text>
          {isWeb ? <Text style={[type.small, { color: th.sub }]}>{w.webNote}</Text> : null}
          {stage === 'ask' ? <Button title={t('perm_continue')} onPress={allow} /> : null}
        </>
      ) : null}
      {/* Always in the page, so a screen reader hears the result when it appears. */}
      <View accessibilityLiveRegion="polite" aria-live="polite">
        {stage !== 'ask' && message ? <Text style={[type.body, { color: refused ? th.ink : th.accent, fontWeight: '600' }]}>{message}</Text> : null}
      </View>
    </View>
  );
}
