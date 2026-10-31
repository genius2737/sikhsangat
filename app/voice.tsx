import React from 'react';
import { Switch, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Card, P, Pill, Screen, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import * as V from '@/voice/scripts';
import { LANGS, toItems } from '@/voice/logic';
import { useVoice } from '@/voice/engine';
import { NoVoiceNote, VoiceBar } from '@/voice/components';

// Voice Tutor settings, all kept on this phone: on or off, the voice language (Hindi first, Indian English second),
// speed and Auto-read, with a test line. Uses the phone's own voice: nothing is downloaded or sent.
export default function VoiceSettings() {
  const t = useTheme();
  const { on } = useContent();
  const sample = useVoice('sample', (lang) => toItems([V.SAMPLE[lang === 'hi-IN' ? 'hi' : 'en']]));
  const { prefs, setPrefs, status } = sample;
  if (!on('voice')) return <Screen><Stack.Screen options={{ title: 'Voice Tutor' }} /><Card><P>The Voice Tutor is not switched on in this version of the app.</P></Card></Screen>;
  const row = (label: string, detail: string, value: boolean, set: (v: boolean) => void) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 }}>
      <View style={{ flex: 1 }}>
        <Text style={[type.bodyStrong, { color: t.ink }]}>{label}</Text>
        <Text style={[type.small, { color: t.sub }]}>{detail}</Text>
      </View>
      <Switch value={value} onValueChange={set} accessibilityLabel={label} trackColor={{ false: t.line, true: t.accent }} thumbColor={value ? t.onAccent : t.sub} ios_backgroundColor={t.line} />
    </View>
  );
  return (
    <Screen>
      <Stack.Screen options={{ title: 'Voice Tutor' }} />
      <Card>
        <P>The Voice Tutor reads each lesson step aloud in Learn Harmonium (Start here) and Learn Punjabi, and shows the same words on screen with the sentence being spoken lit up.</P>
        <View style={{ marginTop: 10 }}>
          {row('Voice Tutor', 'Off by default. Remembered on this phone.', prefs.on, (v) => setPrefs({ on: v }))}
          {row('Auto-read', 'Reads each step by itself, says what to do next, then waits for you.', prefs.auto, (v) => setPrefs({ auto: v }))}
        </View>
      </Card>
      <Card style={{ marginTop: 12 }}>
        <Text style={[type.overline, { color: t.sub }]}>VOICE LANGUAGE</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
          {LANGS.map((l) => <Pill key={l.id} label={`${l.native} (${l.label})`} active={prefs.lang === l.id} onPress={() => setPrefs({ lang: l.id })} />)}
        </View>
        <Text style={[type.overline, { color: t.sub, marginTop: 14 }]}>SPEED</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
          <Pill label="Normal" active={prefs.speed === 'normal'} onPress={() => setPrefs({ speed: 'normal' })} />
          <Pill label="Slow" active={prefs.speed === 'slow'} onPress={() => setPrefs({ speed: 'slow' })} />
        </View>
        {status === 'missing' ? <NoVoiceNote lang={prefs.lang} onEnglish={() => setPrefs({ lang: 'en-IN' })} /> : null}
        {status === 'ok' ? <Text style={[type.small, { color: t.sub, marginTop: 10 }]}>{prefs.lang === 'hi-IN' ? 'A Hindi voice was found on this phone.' : 'An English voice was found on this phone.'}</Text> : null}
      </Card>
      {prefs.on ? <VoiceBar voice={sample} /> : <P muted style={{ marginTop: 12 }}>Turn on the Voice Tutor above to hear a test line.</P>}
      <Card tone="mint" style={{ marginTop: 12 }}>
        <P>Free and on the phone: it uses the phone's own text-to-speech voice. Nothing is downloaded, recorded, stored or sent to a server.</P>
        <P style={{ marginTop: 8 }}>Gurbani and sacred words are never read by the phone voice. Learn their sound from a Giani or a teacher.</P>
        <P style={{ marginTop: 8 }}>Gurmukhi letter names and Sa Re Ga Ma are said by the Hindi voice from their Hindi spelling, so they are close but not exact. Real Punjabi sounds come only from recordings by a Punjabi speaker (Hear it), when they are added.</P>
        <P muted style={{ marginTop: 8 }}>{`The Hindi and Punjabi text is new: ${V.HI_REVIEW}.`}</P>
      </Card>
    </Screen>
  );
}
