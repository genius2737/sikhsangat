import React from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Card, ListGroup, ListItem, P, Pill, Screen, SectionTitle, SwitchRow, typo, useTheme } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptySaved } from '@/art';
import { useContent } from '@/content';
import { LEARN_TITLE, learnOn } from '@/learn/section';
import * as V from '@/voice/notes';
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
  if (!on('voice')) return <Screen><Stack.Screen options={{ title: tr('Voice Tutor') }} /><StateNote art={EmptySaved} body={ct('The Voice Tutor is not switched on in this version of the app.')}><HomeButton /></StateNote></Screen>;
  const row = (label: string, detail: string, value: boolean, set: (v: boolean) => void) => (
    <SwitchRow label={label} detail={detail} value={value} onChange={set} labelStyle={typo('bodyStrong', label)} />
  );
  return (
    <Screen>
      <Stack.Screen options={{ title: tr('Voice Tutor') }} />
      <Card>
        <P>{ct('Your speaking teacher: it reads your Punjabi and Harmonium lessons aloud, one step at a time, in Hindi or English.')}</P>
        <View style={{ marginTop: 10 }}>
          {row(ct('Voice Tutor'), ct('Turn it on to hear the lessons.'), prefs.on, (v) => setPrefs({ on: v }))}
          {row(ct('Read each step by itself'), ct('It reads a step, says what to do next, then waits for you.'), prefs.auto, (v) => setPrefs({ auto: v }))}
        </View>
      </Card>
      {/* The lessons it reads, and the page that teaches speaking, each a press away (owner, 29 Dec 2026). */}
      {learnOn(on) || on('harmonium') ? (
        <>
          <SectionTitle title={ct('Where it helps you')} />
          <ListGroup>
            {learnOn(on) ? <ListItem icon="text" label={ct(LEARN_TITLE)} detail={ct('Tells you each letter and word lesson')} href="/learn" /> : null}
            {on('harmonium') ? <ListItem icon="vaja" label={ct('Learn Harmonium')} detail={ct('Tells you each step, then you play the keys')} href="/harmonium" /> : null}
            {on('games') && on('speak') ? <ListItem icon="mic-outline" label={ct('Speak Punjabi')} detail={ct('Punjabi speaking tutor: hear a line, say it, then answer')} href={'/learn/speak' as never} /> : null}
          </ListGroup>
        </>
      ) : null}
      <Card style={{ marginTop: 12 }}>
        <Text style={[typo('overline', ct('VOICE LANGUAGE')), { color: t.sub }]}>{ct('VOICE LANGUAGE')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
          {LANGS.map((l) => <Pill key={l.id} label={l.native.startsWith('English') ? l.native : (ct(l.label) === l.native ? l.native : `${l.native} (${ct(l.label)})`)} active={prefs.lang === l.id} onPress={() => setPrefs({ lang: l.id })} />)}
        </View>
        <Text style={[typo('small', ct('For Punjabi, choose Hindi: it is the nearest voice a phone has.')), { color: t.sub, marginTop: 8 }]}>{ct('For Punjabi, choose Hindi: it is the nearest voice a phone has.')}</Text>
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
        <P>{ct("It is your phone's own voice. It is free, and nothing is recorded or sent.")}</P>
        <P style={{ marginTop: 8 }}>{ct('Gurbani and sacred words are never read by the phone voice. Learn their sound from a Giani or a teacher.')}</P>
        <P style={{ marginTop: 8 }}>{ct('It says letter names and Sa Re Ga Ma nearly right, not exactly. For the true sound, press Hear it where a lesson has it.')}</P>
      </Card>
    </Screen>
  );
}
