// "Tell me when today's Hukamnama comes" (feat_hukamnama_alert): on both Hukamnama pages and in Settings, Reminders. Where
// this phone or browser cannot be told, it says why in place of a switch. With this on, the daily reminder at a fixed time is off.
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { ListGroup, ListItem, SwitchRow, typo, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { AlertRow } from './AlertRow';
import { changeAlerts, useAlerts, type Changed } from './store';
import { whyNot } from './words';

export function HukamAlert({ inSettings, onChanged }: { inSettings?: boolean; onChanged?: (on: boolean) => void }) {
  const t = useTheme(), ct = useChrome();
  const { on } = useContent();
  const a = useAlerts();
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<Changed | null>(null);
  const isOn = a.alerts.hukamnama;
  // Nothing while the server has not said that it sends these, unless it is on already: that can always be switched off.
  if (!a.server || !on('hukamnama_alert') || (!isOn && !a.offer?.hukamnama)) return null;
  const label = ct("Tell me when today's Hukamnama comes");
  const toggle = async (v: boolean) => {
    if (busy) return;
    setBusy(true); setSaid(null);
    const r = await changeAlerts({ hukamnama: v });
    setBusy(false);
    if (r === 'on' || r === 'off') onChanged?.(v); else setSaid(r);
  };
  const cannot = a.can !== 'ok' ? a.can : null;
  const why = ct(whyNot(said ?? cannot ?? 'ok'));
  const body = (
    <>
      {cannot && !isOn ? (inSettings ? <Text style={[typo('body', label), { color: t.ink, fontSize: 16 }]}>{label}</Text> : null) : (
        <SwitchRow label={label} value={isOn} disabled={busy} onChange={toggle}
          detail={ct('One notification a day, also when Sangat Saathi is closed. The daily reminder at a fixed time is switched off with this on, so you never get two.')} />
      )}
      <View accessibilityLiveRegion="polite" aria-live="polite">
        {why ? <Text style={[typo('body', why), { color: t.ink }]}>{why}</Text> : null}
      </View>
      {/* The phone app without alerts from the server still has its own daily reminder. */}
      {cannot === 'build' && !inSettings ? <ListItem icon="notifications-outline" label={ct('Daily Hukamnama reminder')} detail={ct('At a time you choose')} onPress={() => router.push('/settings?page=reminders' as never)} /> : null}
    </>
  );
  if (inSettings) return <ListGroup><View style={{ paddingVertical: 8, gap: 4 }}>{body}</View></ListGroup>;
  return <AlertRow testID="hukam-alert" title={ct('Hukamnama alert')} now={!isOn ? ct('Off') : cannot ? ct('On, but blocked here') : ct('On: once a day, when it comes')} lit={isOn && !cannot}>{body}</AlertRow>;
}
