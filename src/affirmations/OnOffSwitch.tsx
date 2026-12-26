// The one On/Off for Positive affirmations (feat_bg_voice + feat_affirm_everywhere). On starts the session the background
// voice and the words over other apps run in (the voice itself can stay off); Off ends everything, the same as Turn off in
// the Android notification. It runs all day until Off. Before the first On, the photosensitivity notice must be accepted.
// Android also offers "Start again after the phone restarts" (only in a build that has it) and what the person can do
// themselves so the phone does not stop it: the phone's own battery setting for this app (or Android's own question, in a build
// with "askBattery", plugins/withBgVoice.js), with the reason shown first. On the web and on iPhone it says plainly that the all-day,
// over-other-apps part needs the Android app.
import React, { useCallback, useEffect, useState } from 'react';
import { AppState, Platform, Text, View } from 'react-native';
import { Button, Card, typo, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useOnboarding } from '@/onboarding/store';
import { Help, Toggle } from './components';
import { setEverywhere, useBackgroundLines, useEverywhere } from './everywhereStore';
import { mayStart } from './bgvoice';
import { setBgVoice, startSession, stopSession, useBgVoice, useSession } from './bgvoiceStore';
import { ASK_BATTERY, native, openPermission, readPermissions } from './bgvoiceNative';
import { TEXT } from './everywhereText';
import { V } from './bgvoiceText';
import { A, t3 } from './allDayText';
import { onOffNote } from './allDay';

const os = Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web';

export default function OnOffSwitch() {
  const t = useTheme();
  const { on } = useContent();
  const lang = useOnboarding().saved.lang;
  const L = (x: Parameters<typeof t3>[0]) => t3(x, lang);
  const ev = useEverywhere();
  const vp = useBgVoice();
  const session = useSession();
  const { pool } = useBackgroundLines(ev);
  const [asking, setAsking] = useState(false);
  const [batteryOk, setBatteryOk] = useState<boolean | null>(null);
  const recheck = useCallback(() => { const p = readPermissions(); setBatteryOk(p ? p.battery : null); }, []);
  useEffect(() => {
    recheck();
    // Back from the phone's settings: look again.
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') recheck(); });
    return () => sub.remove();
  }, [recheck]);

  if (!(on('bg_voice') && on('affirm_everywhere'))) return null;
  let restartInBuild = false;
  try { restartInBuild = !!native?.restartInBuild(); } catch {}
  const note = onOffNote(os, !!native);

  const begin = () => { setAsking(false); setEverywhere({ on: true, paused: false }); startSession(); };
  const turn = (v: boolean) => {
    if (!v) { setAsking(false); stopSession('user'); setEverywhere({ on: false }); return; }
    const ok = mayStart(true, pool.length, ev.noticeAccepted);
    if (ok.ok) begin();
    else if (ok.why === 'notice') setAsking(true);
  };

  return (
    <Card tone={session.running ? 'mint' : undefined}>
      <Toggle label={L(A.switchLabel)} detail={L(session.running ? A.onDetail : A.offDetail)} value={session.running} onChange={turn} />
      {!pool.length && !session.running ? <Help>{L(V.cantStart.noLines)}</Help> : null}
      {session.stopped === 'battery' && !session.running ? <Text accessibilityLiveRegion="polite" style={[typo('body', L(V.stoppedBattery)), { color: t.ink }]}>{L(V.stoppedBattery)}</Text> : null}
      {asking && !session.running ? (
        <View style={{ marginTop: 8 }}>
          <Text accessibilityRole="header" style={[typo('bodyStrong', L(TEXT.noticeTitle)), { color: t.ink }]}>{L(TEXT.noticeTitle)}</Text>
          <Text style={[typo('body', L(TEXT.notice)), { color: t.ink, marginTop: 4 }]}>{L(TEXT.notice)}</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
            <Button title={L(TEXT.accept)} onPress={() => { setEverywhere({ noticeAccepted: true }); begin(); }} />
            <Button title={L(TEXT.cancel)} tone="ghost" onPress={() => setAsking(false)} />
          </View>
        </View>
      ) : null}
      {note === 'needsAndroid' ? <Help>{L(A.needsAndroid)}</Help> : note === 'noHelper' ? <Help>{L(A.noHelper)}</Help> : (
        <>
          {!vp.overOtherApps ? <Help>{L(A.overNeeded)}</Help> : null}
          {restartInBuild ? (
            <Toggle label={L(A.restart)} detail={L(A.restartDetail)} value={vp.restartAfterBoot} onChange={(v) => setBgVoice({ restartAfterBoot: v })} />
          ) : null}
          {batteryOk === false ? (
            <View style={{ marginTop: 8 }}>
              <Text accessibilityRole="header" style={[typo('bodyStrong', L(A.batteryTitle)), { color: t.ink }]}>{L(A.batteryTitle)}</Text>
              <Text style={[typo('body', L(ASK_BATTERY ? A.batteryWhy : A.batteryHow)), { color: t.ink, marginTop: 4 }]}>{L(ASK_BATTERY ? A.batteryWhy : A.batteryHow)}</Text>
              <View style={{ marginTop: 10, alignSelf: 'flex-start' }}><Button title={L(ASK_BATTERY ? A.batteryButton : A.batterySettings)} tone="ghost" onPress={() => openPermission('battery')} /></View>
            </View>
          ) : batteryOk ? <Help>{L(A.batteryDone)}</Help> : null}
        </>
      )}
      <Help>{L(A.ownKept)}</Help>
    </Card>
  );
}
