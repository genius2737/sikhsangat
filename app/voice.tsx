import React from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Dropdown } from '@/dropdown/Dropdown';
import { Card, ListGroup, ListItem, P, Pill, Screen, SectionTitle, SwitchRow, typo, useTheme } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptySaved } from '@/art';
import { useContent } from '@/content';
import { LEARN_TITLE } from '@/learn/section';
import * as V from '@/voice/notes';
import { LANGS, toItems } from '@/voice/logic';
import { useVoice } from '@/voice/engine';
import { NoVoiceNote, VoiceBar } from '@/voice/components';
import { HomeButton } from '@/page/WayOn';
import { useChrome, useHeaderTitle } from '@/chrome/useChrome';

// Hear your lessons (Voice Tutor until 29 Dec 2026): what it is, step by step, and its settings, all kept on this phone: on or off, the voice language (the app's own until one is chosen here),
// speed and Auto-read, with a test line. Uses the phone's own voice: nothing is downloaded or sent.
export default function VoiceSettings() {
  const t = useTheme();
  const ct = useChrome();
  const tr = useHeaderTitle();
  const { on } = useContent();
  const sample = useVoice('sample', (lang) => toItems([V.SAMPLE[lang === 'hi-IN' ? 'hi' : 'en']]));
  const { prefs, setPrefs, status } = sample;
  if (!on('voice')) return <Screen><Stack.Screen options={{ title: tr('Hear your lessons') }} /><StateNote art={EmptySaved} body={ct('Hear your lessons is not switched on in this version of the app.')}><HomeButton /></StateNote></Screen>;
  const row = (label: string, detail: string, value: boolean, set: (v: boolean) => void) => (
    <SwitchRow label={label} detail={detail} value={value} onChange={set} labelStyle={typo('bodyStrong', label)} />
  );
  const steps = [ct('Turn it on here.'), ct('Open a lesson listed below and press Play.'), ct('Listen, follow the same words on the screen, then do the step.')];
  return (
    <Screen>
      <Stack.Screen options={{ title: tr('Hear your lessons') }} />
      <Card>
        <P>{ct('A voice reads your Punjabi and Harmonium lessons aloud, in Hindi or English. You learn by listening, even if reading is hard.')}</P>
        <View style={{ marginTop: 6 }}>
          {steps.map((s, i) => (
            <View key={s} style={{ flexDirection: 'row', gap: 8 }}>
              <Text style={[typo('bodyStrong', s), { color: t.icon }]}>{i + 1}.</Text>
              <Text style={[typo('body', s), { color: t.ink, flex: 1 }]}>{s}</Text>
            </View>
          ))}
        </View>
        <View style={{ marginTop: 10 }}>
          {row(ct('Hear your lessons'), ct('Shows a Play button in the lessons below.'), prefs.on, (v) => setPrefs({ on: v }))}
          {row(ct('Auto-read'), ct('Each step starts by itself, without pressing Play. Then the voice waits for you.'), prefs.auto, (v) => setPrefs({ auto: v }))}
        </View>
      </Card>
      {/* The lessons it reads, each a press away. With only the letters on (feat_gurmukhi without feat_games) Learn has none of them. */}
      {on('games') || on('harmonium') ? (
        <>
          <SectionTitle title={ct('What it reads')} />
          <ListGroup>
            {on('games') ? <ListItem icon="text" label={ct(LEARN_TITLE)} detail={ct('The Step by step lessons, how to play each game, and hints after a mistake')} href="/learn" /> : null}
            {on('harmonium') ? <ListItem icon="vaja" label={ct('Learn Harmonium')} detail={ct('The Start here lessons, and which key to press next')} href="/harmonium" /> : null}
          </ListGroup>
        </>
      ) : null}
      <Card style={{ marginTop: 12 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Dropdown style={{ flex: 1, minWidth: 150 }} label={ct('Voice language')} value={prefs.lang} onChange={(l) => setPrefs({ lang: l })}
            choices={LANGS.map((l) => ({ value: l.id, label: l.id === 'en-IN' ? 'English' : ct(l.label) === l.native ? l.native : `${l.native} (${ct(l.label)})` }))} />
          <Dropdown style={{ flex: 1, minWidth: 120 }} label={ct('Speed')} value={prefs.speed} onChange={(v) => setPrefs({ speed: v })}
            choices={[{ value: 'normal', label: ct('Normal') }, { value: 'slow', label: ct('Slow') }]} />
        </View>
        <Text style={[typo('small', ct('For Punjabi, choose Hindi: it is the nearest voice a phone has.')), { color: t.sub, marginTop: 8 }]}>{ct('For Punjabi, choose Hindi: it is the nearest voice a phone has.')}</Text>
        {status === 'missing' ? <NoVoiceNote lang={prefs.lang} onEnglish={() => setPrefs({ lang: 'en-IN' })} /> : null}
        {status === 'ok' ? <Text style={[typo('small', ct('A Hindi voice was found on this phone.')), { color: t.sub, marginTop: 10 }]}>{ct(prefs.lang === 'hi-IN' ? 'A Hindi voice was found on this phone.' : 'An English voice was found on this phone.')}</Text> : null}
      </Card>
      {prefs.on ? <VoiceBar voice={sample} onSettings /> : <P muted style={{ marginTop: 12 }}>{ct('Turn it on above to try the voice.')}</P>}
      <Card tone="mint" style={{ marginTop: 12 }}>
        <P>{ct("It is your phone's own voice. It is free, and nothing is recorded or sent.")}</P>
        <P style={{ marginTop: 8 }}>{ct('Gurbani and sacred words are never read by the phone voice. Learn their sound from a Giani or a teacher.')}</P>
        <P style={{ marginTop: 8 }}>{ct('It says letter names and Sa Re Ga Ma nearly right, not exactly. Learn their exact sound from a Punjabi speaker or a teacher.')}</P>
      </Card>
      {on('games') && on('speak') ? (
        <>
          <SectionTitle title={ct('To practise speaking')} />
          <ListGroup><ListItem icon="mic-outline" label={ct('Speak Punjabi')} detail={ct('A different page: hear a line, say it, then answer')} href={'/learn/speak' as never} /></ListGroup>
        </>
      ) : null}
    </Screen>
  );
}
