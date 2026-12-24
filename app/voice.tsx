import React from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Card, P, Pill, Screen, SwitchRow, typo, useTheme } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptySaved } from '@/art';
import { useContent } from '@/content';
import * as V from '@/voice/scripts';
import { LANGS, toItems } from '@/voice/logic';
import { useVoice } from '@/voice/engine';
import { NoVoiceNote, VoiceBar } from '@/voice/components';
import { HomeButton } from '@/page/WayOn';
import { useChrome, useHeaderTitle } from '@/chrome/useChrome';

// Voice Tutor settings, all kept on this phone: on or off, the voice language (the app's own until one is chosen here),
// speed and Auto-read, with a test line. Uses the phone's own voice: nothing is downloaded or sent.
export default function VoiceSettings() {
  const t = useTheme();
  const ct = useChrome();
  const tr = useHeaderTitle();
  const { on } = useContent();
  const sample = useVoice('sample', (lang) => toItems([V.SAMPLE[lang === 'hi-IN' ? 'hi' : 'en']]));
  const { prefs, setPrefs, status } = sample;
  if (!on('voice')) return <Screen wide><Stack.Screen options={{ title: tr('Voice Tutor') }} /><StateNote art={EmptySaved} body={ct('The Voice Tutor is not switched on in this version of the app.')}><HomeButton /></StateNote></Screen>;
  const row = (label: string, detail: string, value: boolean, set: (v: boolean) => void) => (
    <SwitchRow label={label} detail={detail} value={value} onChange={set} labelStyle={typo('bodyStrong', label)} />
  );
  return (
    <Screen wide>
      <Stack.Screen options={{ title: tr('Voice Tutor') }} />
      <Card>
        <P>{ct('The Voice Tutor reads each lesson step aloud in Learn Harmonium (Start here) and Learn Gurmukhi / Punjabi, and shows the same words on screen with the sentence being spoken lit up.')}</P>
        <View style={{ marginTop: 10 }}>
          {row(ct('Voice Tutor'), ct('Off by default. Remembered on this phone.'), prefs.on, (v) => setPrefs({ on: v }))}
          {row(ct('Auto-read'), ct('Reads each step by itself, says what to do next, then waits for you.'), prefs.auto, (v) => setPrefs({ auto: v }))}
        </View>
      </Card>
      <Card style={{ marginTop: 12 }}>
        <Text style={[typo('overline', ct('VOICE LANGUAGE')), { color: t.sub }]}>{ct('VOICE LANGUAGE')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
          {LANGS.map((l) => <Pill key={l.id} label={l.native.startsWith('English') ? l.native : (ct(l.label) === l.native ? l.native : `${l.native} (${ct(l.label)})`)} active={prefs.lang === l.id} onPress={() => setPrefs({ lang: l.id })} />)}
        </View>
        <Text style={[typo('small', ct('The voice follows the app language until you choose one here. For Punjabi it is Hindi, the nearest voice.')), { color: t.sub, marginTop: 8 }]}>{ct('The voice follows the app language until you choose one here. For Punjabi it is Hindi, the nearest voice.')}</Text>
        <Text style={[typo('overline', ct('SPEED')), { color: t.sub, marginTop: 14 }]}>{ct('SPEED')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
          <Pill label={ct('Normal')} active={prefs.speed === 'normal'} onPress={() => setPrefs({ speed: 'normal' })} />
          <Pill label={ct('Slow')} active={prefs.speed === 'slow'} onPress={() => setPrefs({ speed: 'slow' })} />
        </View>
        {status === 'missing' ? <NoVoiceNote lang={prefs.lang} onEnglish={() => setPrefs({ lang: 'en-IN' })} /> : null}
        {status === 'ok' ? <Text style={[typo('small', ct('A Hindi voice was found on this phone.')), { color: t.sub, marginTop: 10 }]}>{ct(prefs.lang === 'hi-IN' ? 'A Hindi voice was found on this phone.' : 'An English voice was found on this phone.')}</Text> : null}
      </Card>
      {prefs.on ? <VoiceBar voice={sample} onSettings /> : <P muted style={{ marginTop: 12 }}>{ct('Turn on the Voice Tutor above to hear a test line.')}</P>}
      <Card tone="mint" style={{ marginTop: 12 }}>
        <P>{ct("Free and on the phone: it uses the phone's own text-to-speech voice. Nothing is downloaded, recorded, stored or sent to a server.")}</P>
        <P style={{ marginTop: 8 }}>{ct('Gurbani and sacred words are never read by the phone voice. Learn their sound from a Giani or a teacher.')}</P>
        <P style={{ marginTop: 8 }}>{ct('Gurmukhi letter names and Sa Re Ga Ma are said by the Hindi voice from their Hindi spelling, so they are close but not exact. Real Punjabi sounds come only from recordings by a Punjabi speaker (Hear it), when they are added.')}</P>
      </Card>
    </Screen>
  );
}
