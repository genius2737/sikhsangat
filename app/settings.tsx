import React from 'react';
import { Alert, Switch, Text, View } from 'react-native';
import { Card, H, P, Pill, Row, Screen, useTheme, type } from '@/ui';
import { useApp } from '@/store';
import { useContent, API_URL } from '@/content';
import { setHukamReminder } from '@/notifications';

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  const t = useTheme();
  return (<View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48, gap: 12 }}><Text style={[type.body, { color: t.ink, fontSize: 16, flex: 1 }]}>{label}</Text><Switch value={value} onValueChange={onChange} accessibilityLabel={label} trackColor={{ false: t.line, true: t.accent }} thumbColor={value ? t.onAccent : t.sub} ios_backgroundColor={t.line} /></View>);
}

export default function Settings() {
  const { state, setSetting } = useApp();
  const { refresh, online } = useContent();
  const s = state.settings;
  const reminder = async (v: boolean) => {
    const ok = await setHukamReminder(v, s.reminderHour, s.reminderMinute);
    if (!ok) { Alert.alert('Notifications are off', 'Allow notifications in system settings to get reminders.'); return; }
    setSetting('hukamReminder', v);
  };
  return (
    <Screen>
      <H>Reading</H>
      <Card>
        <Toggle label="English translation" value={s.english} onChange={(v) => setSetting('english', v)} />
        <Toggle label="Roman transliteration" value={s.translit} onChange={(v) => setSetting('translit', v)} />
        <Toggle label="Larivaar" value={s.larivaar} onChange={(v) => setSetting('larivaar', v)} />
      </Card>
      <H>Appearance</H>
      <Card><Toggle label="Dark mode" value={s.dark} onChange={(v) => setSetting('dark', v)} /></Card>
      <H>Daily Hukamnama reminder</H>
      <Card>
        <Toggle label={`Remind me at ${String(s.reminderHour).padStart(2, '0')}:${String(s.reminderMinute).padStart(2, '0')}`} value={s.hukamReminder} onChange={reminder} />
        <Row style={{ marginTop: 8 }}>
          {[5, 6, 7, 8].map((h) => (<Pill key={h} label={`${h}:00`} active={s.reminderHour === h} onPress={() => { setSetting('reminderHour', h); if (s.hukamReminder) setHukamReminder(true, h, s.reminderMinute); }} />))}
        </Row>
      </Card>
      <H>Simran goal</H>
      <Row style={{ marginBottom: 8 }}>{[11, 108, 324, 1008].map((n) => (<Pill key={n} label={String(n)} active={s.simranGoal === n} onPress={() => setSetting('simranGoal', n)} />))}</Row>
      <H>Content</H>
      <Card onPress={refresh}>
        <P>{API_URL ? (online ? 'Connected. Tap to refresh.' : 'Server unreachable. Using saved content. Tap to retry.') : 'No server configured. Using built-in content.'}</P>
      </Card>
      <P muted style={{ fontSize: 12, marginTop: 16 }}>Gurbani text from BaniDB. Gurdwara data © OpenStreetMap contributors.</P>
    </Screen>
  );
}
