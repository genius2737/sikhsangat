// "Also show words over other apps" (Android only), shared by the Positive affirmations screen and Background voice.
// Plain words first: what the permission is, why, what it does not do. Only then does the button open Android's own screen
// for "Display over other apps"; the app never turns it on by itself. On the web and on iPhone it says plainly that this
// works only in the Android app, and offers nothing to press.
import React, { useCallback, useEffect, useState } from 'react';
import { AppState, Platform, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, SectionTitle, type, typo, useTheme } from '@/ui';
import { useOnboarding } from '@/onboarding/store';
import { Help, Toggle } from './components';
import { useEverywhere } from './everywhereStore';
import { setBgVoice, useBgVoice } from './bgvoiceStore';
import { native, openPermission, readPermissions } from './bgvoiceNative';
import { overlayState } from './overlay';
import { O, t3 } from './overlayText';

const os = Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web';

export function useOverlayAllowed(): { granted: boolean; inBuild: boolean; recheck: () => void } {
  const [granted, setGranted] = useState(false);
  const recheck = useCallback(() => { setGranted(!!readPermissions()?.overlay); }, []);
  useEffect(() => {
    recheck();
    // Back from Android's settings screen: look again.
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') recheck(); });
    return () => sub.remove();
  }, [recheck]);
  let inBuild = false;
  try { inBuild = !!native?.overlayInBuild(); } catch {}
  return { granted, inBuild, recheck };
}

export default function OverOtherApps({ showStartLink = false }: { showStartLink?: boolean }) {
  const t = useTheme();
  const lang = useOnboarding().saved.lang;
  const L = (x: Parameters<typeof t3>[0]) => t3(x, lang);
  const vp = useBgVoice();
  const ev = useEverywhere();
  const { granted, inBuild, recheck } = useOverlayAllowed();
  const [asking, setAsking] = useState(false);
  const state = overlayState({ os, hasNative: !!native, inBuild, wanted: vp.overOtherApps, noticeAccepted: ev.noticeAccepted, granted });

  if (state === 'notAndroid' || state === 'noModule' || state === 'notInBuild') {
    return (
      <>
        <SectionTitle title={L(O.title)} />
        <Help>{L(state === 'notAndroid' ? O.androidOnly : state === 'noModule' ? O.noModule : O.notInBuild)}</Help>
      </>
    );
  }

  const turn = (v: boolean) => {
    setBgVoice({ overOtherApps: v });
    // Asked only when it is switched on and Android has not been given the permission yet, with the reason shown first.
    setAsking(v && !granted);
    if (v) recheck();
  };
  const needs = vp.overOtherApps && !granted;
  return (
    <>
      <SectionTitle title={L(O.title)} />
      <Toggle label={L(O.toggle)} detail={L(O.toggleDetail)} value={vp.overOtherApps} onChange={turn} />
      {(asking || needs) && vp.overOtherApps ? (
        <Card tone="sand">
          <Text accessibilityRole="header" style={[typo('bodyStrong', L(O.whyTitle)), { color: t.ink }]}>{L(O.whyTitle)}</Text>
          <Text style={[typo('body', L(O.why)), { color: t.ink, marginTop: 4 }]}>{L(O.why)}</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
            <Button title={L(O.allow)} onPress={() => { openPermission('overlay'); setAsking(false); }} />
            <Button title={L(O.notNow)} tone="ghost" onPress={() => { setBgVoice({ overOtherApps: false }); setAsking(false); }} />
          </View>
        </Card>
      ) : null}
      {vp.overOtherApps ? <Text accessibilityLiveRegion="polite" style={[typo('body', L(granted ? O.allowed : O.notAllowed)), { color: t.ink }]}>{L(granted ? O.allowed : O.notAllowed)}</Text> : null}
      <Help>{L(O.how)}</Help>
      <Help>{L(O.limits)}</Help>
      {showStartLink ? <Button title={L(O.openStart)} tone="ghost" onPress={() => router.push('/affirmations/voice')} /> : null}
    </>
  );
}
