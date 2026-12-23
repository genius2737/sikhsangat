// Record the letters (feat_gurmukhi_record, with Gurmukhi sound on): the person the owner chose records each letter,
// vowel sign, barakhadi box and word, in the phone app or on the website. Record, hear it back, redo as often as
// needed, then use it. A code that may publish puts the recording straight into the course, where it plays before the
// phone's voice; any other code sends it for the owner's Approve in the dashboard. The code is kept on this device only.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button, GText, MIN_TOUCH, P, radius, Screen, SwitchRow, type, useTheme } from '@/ui';
import { LearnPhatti } from '@/art';
import { StateNote } from '@/page/parts';
import { TextBox } from '@/keyboard/Keyboard';
import { Tabs } from '@/listen/page';
import { useContent } from '@/content';
import { useClipRecorder, MAX_CLIP_MS } from '@/gurmukhi/clipRecorder';
import { useSound, forgetClips } from '@/gurmukhi/useSound';
import { forgetCode, loadRecorder, removeTake, RecordError, saveCode, savedCode, sendTake } from '@/gurmukhi/recordApi';
import { afterRemove, afterSend, cleanCode, counts, KINDS, nextToRecord, ofKind, statusLabel, type RecorderInfo, type RecordItem, type RecordKind, type RecordStatus } from '@/gurmukhi/recorder';
import { HomeButton } from '@/page/WayOn';

const CONSENT_KEY = 'sangat-saathi:gurmukhi:recorder-consent:v1';

export default function RecordScreen() {
  const { on } = useContent();
  const title = <Stack.Screen options={{ title: 'Record the letters' }} />;
  if (!on('gurmukhi_record') || !on('gurmukhi_sound')) return <Screen wide>{title}<StateNote art={LearnPhatti} body="Recording the letters in the app is not switched on."><HomeButton /></StateNote></Screen>;
  return <Screen wide>{title}<Recorder /></Screen>;
}

function Recorder() {
  const [code, setCode] = useState<string | null>(null);
  const [info, setInfo] = useState<RecorderInfo | null>(null);
  const [phase, setPhase] = useState<'start' | 'code' | 'checking' | 'ready'>('start');
  const [problem, setProblem] = useState('');
  const open = useCallback(async (c: string, remember: boolean) => {
    setPhase('checking'); setProblem('');
    try {
      const got = await loadRecorder(c);
      if (remember) await saveCode(c);
      setCode(c); setInfo(got); setPhase('ready');
    } catch (e) {
      const err = e as RecordError;
      if (err.code === 401) await forgetCode();
      setProblem(err.message); setPhase('code');
    }
  }, []);
  useEffect(() => { savedCode().then((c) => (c ? open(c, false) : setPhase('code'))); }, [open]);
  const signOut = async () => { await forgetCode(); setCode(null); setInfo(null); setPhase('code'); };
  if (phase === 'start' || (phase === 'checking' && !problem)) return <StateNote kind="loading" body="Opening the recorder" />;
  if (phase === 'code' || !code || !info) return <CodeForm problem={problem} onCode={(c) => open(c, true)} />;
  return <Recording code={code} info={info} setInfo={setInfo} onSignOut={signOut} />;
}

function CodeForm({ problem, onCode }: { problem: string; onCode: (c: string) => void }) {
  const t = useTheme();
  const [text, setText] = useState('');
  const [bad, setBad] = useState(false);
  const go = () => { const c = cleanCode(text); if (!c) { setBad(true); return; } setBad(false); onCode(c); };
  return (
    <View style={{ gap: 12 }}>
      <P>This is for the person the app's owner chose to record the Gurmukhi letters, vowel signs and words, so learners hear a real voice instead of a computer voice.</P>
      <P muted>Enter the recorder code the owner gave you. It looks like ABCD-EFGH-JKMN. It is kept on this phone or in this browser only, until you sign out here.</P>
      <Text style={[type.label, { color: t.ink }]}>Recorder code</Text>
      <TextBox value={text} onChangeText={setText} accessibilityLabel="Recorder code" autoCapitalize="characters" autoCorrect={false} autoComplete="off" maxLength={20}
        onSubmitEditing={go} returnKeyType="go"
        style={[type.body, { color: t.ink, minHeight: MIN_TOUCH, borderWidth: 1, borderColor: bad || problem ? t.danger : t.line, borderRadius: radius.chip, backgroundColor: t.card, paddingHorizontal: 12, paddingVertical: 10, letterSpacing: 1 }]} />
      {bad ? <P style={{ color: t.danger }}>A code has 12 letters and digits, like ABCD-EFGH-JKMN.</P> : null}
      {problem ? <Text accessibilityLiveRegion="polite" style={[type.body, { color: t.danger }]}>{problem}</Text> : null}
      <Button title="Start recording" icon="mic" onPress={go} disabled={!text.trim()} />
    </View>
  );
}

type Filter = 'todo' | 'all';
function Recording({ code, info, setInfo, onSignOut }: { code: string; info: RecorderInfo; setInfo: (i: RecorderInfo) => void; onSignOut: () => void }) {
  const t = useTheme();
  const [kind, setKind] = useState<RecordKind>('letter');
  const [filter, setFilter] = useState<Filter>('todo');
  const [open, setOpen] = useState<string | null>(null);
  const [consent, setConsent] = useState<boolean | null>(null);
  useEffect(() => { AsyncStorage.getItem(CONSENT_KEY).then((v) => setConsent(v === code)).catch(() => setConsent(false)); }, [code]);
  const agree = (v: boolean) => { setConsent(v); (v ? AsyncStorage.setItem(CONSENT_KEY, code) : AsyncStorage.removeItem(CONSENT_KEY)).catch(() => {}); };
  const c = counts(info.items);
  const list = useMemo(() => ofKind(info.items, kind).filter((i) => filter === 'all' || i.status === 'none'), [info.items, kind, filter]);
  const item = open ? info.items.find((i) => i.key === open) ?? null : null;
  const update = (items: RecordItem[]) => setInfo({ ...info, items });

  return (
    <View style={{ gap: 12 }}>
      <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 14, gap: 4 }}>
        <Text style={[type.bodyStrong, { color: t.ink }]}>{`Recording as ${info.name}`}</Text>
        <P>{info.canPublish ? 'Your recordings go straight into the course, where learners hear them before the phone\'s voice.' : 'Your recordings go to the owner, who approves each one before learners hear it.'}</P>
        <P muted>{`${c.approved} of ${c.total} in the course · ${c.pending} waiting for Approve · ${c.none} not recorded yet`}</P>
        <Pressable onPress={onSignOut} accessibilityRole="button" style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}>
          <Text style={[type.label, { color: t.ink }]}>Sign out of the recorder on this device</Text>
        </Pressable>
      </View>

      <SwitchRow label="I agree my voice recordings are used in Sangat Saathi" detail="Learners of the app hear them. You can take your own recordings out here at any time." value={consent === true} onChange={agree} />

      {item ? (
        <ItemCard key={item.key} code={code} item={item} info={info} consent={consent === true}
          onSent={(status) => { forgetClips(); update(afterSend(info.items, item.key, status, info.name)); }}
          onRemoved={() => { forgetClips(); update(afterRemove(info.items, item.key)); }}
          onNext={(k) => setOpen(k)} onClose={() => setOpen(null)} />
      ) : null}

      <Tabs items={KINDS.map((k) => ({ key: k.id, label: `${k.label} (${ofKind(info.items, k.id).filter((i) => i.status === 'none').length} left)` }))} value={kind} onChange={(k) => { setKind(k); setOpen(null); }} />
      <Tabs items={[{ key: 'todo' as Filter, label: 'Not recorded yet' }, { key: 'all' as Filter, label: 'All' }]} value={filter} onChange={setFilter} role="button" />
      {list.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {list.map((i) => (
            <Pressable key={i.key} onPress={() => setOpen(i.key)} accessibilityRole="button" accessibilityLabel={`${i.name || i.text}. ${statusLabel(i)}`}
              style={({ pressed }) => ({ minWidth: kind === 'word' ? 110 : 76, minHeight: 76, flexGrow: kind === 'word' ? 1 : 0, paddingHorizontal: 10, borderRadius: radius.chip, borderWidth: open === i.key ? 2 : 1, borderColor: open === i.key ? t.primary : t.line, backgroundColor: pressed ? t.sand : i.status === 'approved' ? t.mint : t.card, alignItems: 'center', justifyContent: 'center' })}>
              <GText size={kind === 'word' ? 24 : 34}>{i.text}</GText>
              <Text style={[type.small, { color: t.sub }]}>{i.status === 'approved' ? 'In the course' : i.status === 'pending' ? 'Waiting' : i.name || ' '}</Text>
            </Pressable>
          ))}
        </View>
      ) : <P muted>{filter === 'todo' ? 'Everything here has a recording. Choose All to hear or redo one.' : 'Nothing here.'}</P>}
    </View>
  );
}

function ItemCard({ code, item, info, consent, onSent, onRemoved, onNext, onClose }: {
  code: string; item: RecordItem; info: RecorderInfo; consent: boolean;
  onSent: (s: RecordStatus) => void; onRemoved: () => void; onNext: (key: string) => void; onClose: () => void;
}) {
  const t = useTheme();
  const rec = useClipRecorder();
  const sound = useSound();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [left, setLeft] = useState(0);
  const next = nextToRecord(info.items, item.key);
  // A countdown while recording, so the recorder knows when it stops by itself.
  useEffect(() => {
    if (rec.state !== 'recording') return;
    const t0 = Date.now();
    setLeft(Math.ceil(MAX_CLIP_MS / 1000));
    const id = setInterval(() => setLeft(Math.max(0, Math.ceil((MAX_CLIP_MS - (Date.now() - t0)) / 1000))), 250);
    return () => clearInterval(id);
  }, [rec.state]);
  const send = async () => {
    if (!consent) { setMsg('Tick that you agree first (above), then use the recording.'); return; }
    setBusy(true); setMsg('');
    try {
      const audio = await rec.base64();
      if (!audio) throw new RecordError('The recording could not be read. Record it again.', 0);
      const status = await sendTake(code, item.key, audio);
      onSent(status);
      rec.discard();
      sound.refresh(); // so Hear it now plays the recording that is now in the course
      setMsg(status === 'approved' ? 'Saved. Learners now hear your recording in the course.' : 'Sent. It waits for the owner\'s Approve.');
    } catch (e) { setMsg((e as Error).message); } finally { setBusy(false); }
  };
  const remove = async () => {
    setBusy(true); setMsg('');
    const was = item.status;
    try { await removeTake(code, item.key); onRemoved(); sound.refresh(); setMsg(was === 'approved' ? 'Taken out of the course. Learners hear the computer voice for it again, where there is one.' : 'Taken out. It is no longer waiting for Approve.'); } catch (e) { setMsg((e as Error).message); } finally { setBusy(false); }
  };
  // Matches the server: a recorder who may not publish changes only their own recording that is still waiting.
  const blocked = !info.canPublish && item.status !== 'none' && (!item.mine || item.status === 'approved');
  const src = sound.source(item.text);
  return (
    <View style={{ borderRadius: radius.card, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, padding: 16, gap: 10 }}>
      <View style={{ alignItems: 'center', gap: 4 }}>
        <GText size={item.kind === 'word' ? 44 : 72}>{item.text}</GText>
        <Text style={[type.bodyStrong, { color: t.ink, textAlign: 'center' }]}>{[item.name, item.roman].filter(Boolean).join(' · ')}</Text>
        {item.english ? <P muted style={{ textAlign: 'center' }}>{item.english}</P> : null}
        <P muted style={{ textAlign: 'center' }}>{statusLabel(item)}</P>
      </View>
      {sound.enabled && src.kind !== 'none' ? (
        <Button title={`Hear it now (${src.kind === 'recording' ? 'the course\'s recording' : src.kind === 'hindi' ? 'Hindi computer voice' : 'computer voice'})`} tone="ghost" icon="volume-high" onPress={() => sound.play(item.text)} />
      ) : null}
      {blocked ? <P>{item.mine ? 'Your recording of this one is approved and in the course. To record it again, ask the owner to send it back to pending first.' : 'This one already has a recording by someone else. Only the owner can replace it.'}</P> : rec.state === 'unavailable' ? (
        <P>This device cannot record here. On a computer, use a browser with a microphone and allow it when asked.</P>
      ) : (
        <>
          {rec.state === 'denied' ? <P>The microphone was not allowed. Allow it in the phone's or browser's settings, then try again.</P> : null}
          {rec.state === 'silent' ? <P>No voice was heard. Check that the microphone is on, then record again.</P> : null}
          {rec.state === 'recording' ? (
            <Button title={`Stop (stops by itself in ${left} s)`} tone="accent" icon="stop" onPress={rec.stop} />
          ) : (
            <Button title={rec.state === 'ready' ? 'Redo: record again' : item.status === 'none' ? 'Record' : 'Record a new one'} tone={rec.state === 'ready' ? 'ghost' : 'primary'} icon="mic" onPress={() => { setMsg(''); rec.start(); }} disabled={busy} />
          )}
          {rec.state === 'idle' ? <P muted>Say it once, clearly, as you would teach it. Recording stops by itself after 5 seconds.</P> : null}
          {rec.state === 'ready' ? (
            <>
              <Button title={rec.playing ? 'Stop' : 'Hear my recording'} tone="ghost" icon={rec.playing ? 'stop' : 'play'} onPress={rec.playing ? rec.stopPlaying : rec.play} />
              <Button title={busy ? 'Sending' : info.canPublish ? 'Use this recording' : 'Send for approval'} icon="checkmark" onPress={send} disabled={busy} />
            </>
          ) : null}
        </>
      )}
      {msg ? <Text accessibilityLiveRegion="polite" style={[type.body, { color: t.ink }]}>{msg}</Text> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {next ? <Button title="Next not recorded" tone="ghost" icon="arrow-forward" onPress={() => onNext(next.key)} /> : null}
        {item.mine && item.status !== 'none' && (info.canPublish || item.status === 'pending') ? <Button title="Take my recording out" tone="ghost" icon="trash-outline" onPress={remove} disabled={busy} /> : null}
        <Button title="Close" tone="ghost" onPress={onClose} />
      </View>
    </View>
  );
}
