// Record the letters (feat_gurmukhi_record, with Gurmukhi sound on): the person the owner chose records each letter,
// vowel sign, Painti Akhri box and word, in the phone app or on the website. Record, hear it back, redo as often as
// needed, then use it. A code that may publish puts the recording straight into the course, where it plays before the
// phone's voice; any other code sends it for the owner's Approve in the dashboard. The code is kept on this device only.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button, GText, MIN_TOUCH, P, radius, Screen, SwitchRow, typo, useTheme } from '@/ui';
import { useChrome, useLesson, useSaid } from '@/chrome/useChrome';
import { LearnPhatti } from '@/art';
import { StateNote } from '@/page/parts';
import { TextBox } from '@/keyboard/Keyboard';
import { Tabs } from '@/listen/page';
import { useContent } from '@/content';
import { useClipRecorder } from '@/gurmukhi/clipRecorder';
import { useSound, forgetClips } from '@/gurmukhi/useSound';
import { forgetCode, loadRecorder, removeTake, RecordError, saveCode, savedCode, sendTake } from '@/gurmukhi/recordApi';
import { afterRemove, afterSend, cleanCode, counts, KINDS, nextToRecord, ofKind, statusLabel, takeMs, type RecorderInfo, type RecordItem, type RecordKind, type RecordStatus } from '@/gurmukhi/recorder';
import { HomeButton } from '@/page/WayOn';
import { FloorLink } from '@/voice/FloorLink';

const CONSENT_KEY = 'sangat-saathi:gurmukhi:recorder-consent:v1';

export default function RecordScreen() {
  const { on } = useContent();
  const ct = useChrome();
  // Only the screen's own words are drafted. Messages from the server, the kind names and the status words (src/gurmukhi/recorder.ts) are not.
  const title = <Stack.Screen options={{ title: ct('Record the letters') }} />;
  if (!on('gurmukhi_record') || !on('gurmukhi_sound')) return <Screen>{title}<StateNote art={LearnPhatti} body={ct('Recording the letters in the app is not switched on.')}><HomeButton /></StateNote></Screen>;
  return <Screen><FloorLink />{title}<Recorder /></Screen>;
}

function Recorder() {
  const ct = useChrome();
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
  if (phase === 'start' || (phase === 'checking' && !problem)) return <StateNote kind="loading" body={ct('Opening the recorder')} />;
  if (phase === 'code' || !code || !info) return <CodeForm problem={problem} onCode={(c) => open(c, true)} />;
  return <Recording code={code} info={info} setInfo={setInfo} onSignOut={signOut} />;
}

function CodeForm({ problem, onCode }: { problem: string; onCode: (c: string) => void }) {
  const t = useTheme();
  const ct = useChrome();
  const [text, setText] = useState('');
  const [bad, setBad] = useState(false);
  const go = () => { const c = cleanCode(text); if (!c) { setBad(true); return; } setBad(false); onCode(c); };
  const forWho = ct("This is for the person the app's owner chose to record the Gurmukhi letters, vowel signs and words, so learners hear a real voice instead of a computer voice.");
  const enterLine = ct('Enter the recorder code the owner gave you. It looks like ABCD-EFGH-JKMN. It is kept on this phone or in this browser only, until you sign out here.');
  const codeWord = ct('Recorder code');
  const badLine = ct('A code has 12 letters and digits, like ABCD-EFGH-JKMN.');
  return (
    <View style={{ gap: 12 }}>
      <P style={typo('body', forWho)}>{forWho}</P>
      <P muted style={typo('body', enterLine)}>{enterLine}</P>
      <Text style={[typo('label', codeWord), { color: t.ink }]}>{codeWord}</Text>
      <TextBox value={text} onChangeText={setText} accessibilityLabel={codeWord} autoCapitalize="characters" autoCorrect={false} autoComplete="off" maxLength={20}
        onSubmitEditing={go} returnKeyType="go"
        style={[typo('body'), { color: t.ink, minHeight: MIN_TOUCH, borderWidth: 1, borderColor: bad || problem ? t.danger : t.line, borderRadius: radius.chip, backgroundColor: t.card, paddingHorizontal: 12, paddingVertical: 10, letterSpacing: 1 }]} />
      {bad ? <P style={{ ...typo('body', badLine), color: t.danger }}>{badLine}</P> : null}
      {problem ? <Text accessibilityLiveRegion="polite" style={[typo('body', problem), { color: t.danger }]}>{problem}</Text> : null}
      <Button title={ct('Start recording')} icon="mic" onPress={go} disabled={!text.trim()} />
    </View>
  );
}

type Filter = 'todo' | 'all';
function Recording({ code, info, setInfo, onSignOut }: { code: string; info: RecorderInfo; setInfo: (i: RecorderInfo) => void; onSignOut: () => void }) {
  const t = useTheme();
  const ct = useChrome();
  const say = useSaid('learn');
  const [kind, setKind] = useState<RecordKind>('letter');
  const [filter, setFilter] = useState<Filter>('todo');
  const [open, setOpen] = useState<string | null>(null);
  const [consent, setConsent] = useState<boolean | null>(null);
  useEffect(() => { AsyncStorage.getItem(CONSENT_KEY).then((v) => setConsent(v === code)).catch(() => setConsent(false)); }, [code]);
  const agree = (v: boolean) => { setConsent(v); (v ? AsyncStorage.setItem(CONSENT_KEY, code) : AsyncStorage.removeItem(CONSENT_KEY)).catch(() => {}); };
  const c = counts(info.items);
  const wide = kind === 'word' || kind === 'gurbani';
  const list = useMemo(() => ofKind(info.items, kind).filter((i) => filter === 'all' || i.status === 'none'), [info.items, kind, filter]);
  const item = open ? info.items.find((i) => i.key === open) ?? null : null;
  const update = (items: RecordItem[]) => setInfo({ ...info, items });
  // The recorder's own name is a person's name and is not changed.
  const asLine = ct('Recording as {name}', { name: info.name });
  const goesLine = info.canPublish ? ct("Your recordings go straight into the course, where learners hear them before the phone's voice.") : ct('Your recordings go to the owner, who approves each one before learners hear it.');
  const countLine = ct('{approved} of {total} in the course · {pending} waiting for Approve · {none} not recorded yet', { approved: c.approved, total: c.total, pending: c.pending, none: c.none });
  const signOutLine = ct('Sign out of the recorder on this device');

  return (
    <View style={{ gap: 12 }}>
      <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 14, gap: 4 }}>
        <Text style={[typo('bodyStrong', asLine), { color: t.ink }]}>{asLine}</Text>
        <P style={typo('body', goesLine)}>{goesLine}</P>
        <P muted style={typo('body', countLine)}>{countLine}</P>
        <Pressable onPress={onSignOut} accessibilityRole="button" style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}>
          <Text style={[typo('label', signOutLine), { color: t.ink }]}>{signOutLine}</Text>
        </Pressable>
      </View>

      <SwitchRow label={ct('I agree my voice recordings are used in Sangat Saathi')} detail={ct('Learners of the app hear them. You can take your own recordings out here at any time.')} value={consent === true} onChange={agree} />

      {item ? (
        <ItemCard key={item.key} code={code} item={item} info={info} consent={consent === true}
          onSent={(status) => { forgetClips(); update(afterSend(info.items, item.key, status, info.name)); }}
          onRemoved={() => { forgetClips(); update(afterRemove(info.items, item.key)); }}
          onNext={(k) => setOpen(k)} onClose={() => setOpen(null)} />
      ) : null}

      <Tabs items={KINDS.map((k) => ({ key: k.id, label: ct('{kind} ({n} left)', { kind: ct(k.label), n: ofKind(info.items, k.id).filter((i) => i.status === 'none').length }) }))} value={kind} onChange={(k) => { setKind(k); setOpen(null); }} />
      <Tabs items={[{ key: 'todo' as Filter, label: ct('Not recorded yet') }, { key: 'all' as Filter, label: ct('All') }]} value={filter} onChange={setFilter} role="button" />
      {list.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {list.map((i) => (
            <Pressable key={i.key} onPress={() => setOpen(i.key)} accessibilityRole="button" accessibilityLabel={`${i.name ? say(i.name) : i.text}. ${say(statusLabel(i))}`}
              style={({ pressed }) => ({ minWidth: wide ? 110 : 76, minHeight: 76, flexGrow: wide ? 1 : 0, paddingHorizontal: 10, borderRadius: radius.chip, borderWidth: open === i.key ? 2 : 1, borderColor: open === i.key ? t.primary : t.line, backgroundColor: pressed ? t.sand : i.status === 'approved' ? t.mint : t.card, alignItems: 'center', justifyContent: 'center' })}>
              <GText size={wide ? 24 : 34}>{i.text}</GText>
              <Text style={[typo('small', say(i.name || ' ')), { color: t.sub }]}>{i.status === 'approved' ? ct('In the course') : i.status === 'pending' ? ct('Waiting') : say(i.name || ' ')}</Text>
            </Pressable>
          ))}
        </View>
      ) : <P muted>{filter === 'todo' ? ct('Everything here has a recording. Choose All to hear or redo one.') : ct('Nothing here.')}</P>}
    </View>
  );
}

function ItemCard({ code, item, info, consent, onSent, onRemoved, onNext, onClose }: {
  code: string; item: RecordItem; info: RecorderInfo; consent: boolean;
  onSent: (s: RecordStatus) => void; onRemoved: () => void; onNext: (key: string) => void; onClose: () => void;
}) {
  const t = useTheme();
  const ct = useChrome();
  const say = useSaid('learn');
  const { meaning } = useLesson();
  const most = takeMs(item);
  const rec = useClipRecorder(most);
  const sound = useSound();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [left, setLeft] = useState(0);
  const next = nextToRecord(info.items, item.key);
  // A countdown while recording, so the recorder knows when it stops by itself.
  useEffect(() => {
    if (rec.state !== 'recording') return;
    const t0 = Date.now();
    setLeft(Math.ceil(most / 1000));
    const id = setInterval(() => setLeft(Math.max(0, Math.ceil((most - (Date.now() - t0)) / 1000))), 250);
    return () => clearInterval(id);
  }, [rec.state, most]);
  const send = async () => {
    if (!consent) { setMsg(ct('Tick that you agree first (above), then use the recording.')); return; }
    setBusy(true); setMsg('');
    try {
      const audio = await rec.base64();
      if (!audio) throw new RecordError('The recording could not be read. Record it again.', 0);
      const status = await sendTake(code, item.key, audio);
      onSent(status);
      rec.discard();
      sound.refresh(); // so Hear it now plays the recording that is now in the course
      setMsg(status === 'approved' ? ct('Saved. Learners now hear your recording in the course.') : ct("Sent. It waits for the owner's Approve."));
    } catch (e) { setMsg(say((e as Error).message)); } finally { setBusy(false); }
  };
  const remove = async () => {
    setBusy(true); setMsg('');
    const was = item.status;
    try { await removeTake(code, item.key); onRemoved(); sound.refresh(); setMsg(was === 'approved' ? ct('Taken out of the course. Learners hear the computer voice for it again, where there is one.') : ct('Taken out. It is no longer waiting for Approve.')); } catch (e) { setMsg(say((e as Error).message)); } finally { setBusy(false); }
  };
  // Matches the server: a recorder who may not publish changes only their own recording that is still waiting.
  const blocked = !info.canPublish && item.status !== 'none' && (!item.mine || item.status === 'approved');
  const src = sound.source(item.text);
  const nameLine = [say(item.name), item.roman].filter(Boolean).join(' · ');
  const blockedLine = item.mine ? ct('Your recording of this one is approved and in the course. To record it again, ask the owner to send it back to pending first.') : ct('This one already has a recording by someone else. Only the owner can replace it.');
  const sayLine = ct('Say it once, clearly, as you would teach it. Recording stops by itself after {n} seconds.', { n: most / 1000 });
  return (
    <View style={{ borderRadius: radius.card, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, padding: 16, gap: 10 }}>
      <View style={{ alignItems: 'center', gap: 4 }}>
        <GText size={item.text.length > 20 ? 30 : item.kind === 'word' || item.kind === 'gurbani' ? 44 : 72} style={{ textAlign: 'center' }}>{item.text}</GText>
        <Text style={[typo('bodyStrong', nameLine), { color: t.ink, textAlign: 'center' }]}>{nameLine}</Text>
        {item.english ? <P muted style={{ textAlign: 'center' }}>{meaning(item.english)}</P> : null}
        <P muted style={{ textAlign: 'center' }}>{say(statusLabel(item))}</P>
      </View>
      {sound.enabled && src.kind !== 'none' ? (
        <Button title={ct('Hear it now ({kind})', { kind: ct(src.kind === 'recording' ? 'the course\'s recording' : src.kind === 'hindi' ? 'Hindi computer voice' : 'computer voice') })} tone="ghost" icon="volume-high" onPress={() => sound.play(item.text)} />
      ) : null}
      {blocked ? <P style={typo('body', blockedLine)}>{blockedLine}</P> : rec.state === 'unavailable' ? (
        <P>{ct('This device cannot record here. On a computer, use a browser with a microphone and allow it when asked.')}</P>
      ) : (
        <>
          {rec.state === 'denied' ? <P>{ct("The microphone was not allowed. Allow it in the phone's or browser's settings, then try again.")}</P> : null}
          {rec.state === 'silent' ? <P>{ct('No voice was heard. Check that the microphone is on, then record again.')}</P> : null}
          {rec.state === 'recording' ? (
            <Button title={ct('Stop (stops by itself in {n} s)', { n: left })} tone="accent" icon="stop" onPress={rec.stop} />
          ) : (
            <Button title={rec.state === 'ready' ? ct('Redo: record again') : item.status === 'none' ? ct('Record') : ct('Record a new one')} tone={rec.state === 'ready' ? 'ghost' : 'primary'} icon="mic" onPress={() => { setMsg(''); rec.start(); }} disabled={busy} />
          )}
          {rec.state === 'idle' ? <P muted style={typo('body', sayLine)}>{sayLine}</P> : null}
          {rec.state === 'ready' ? (
            <>
              <Button title={rec.playing ? ct('Stop') : ct('Hear my recording')} tone="ghost" icon={rec.playing ? 'stop' : 'play'} onPress={rec.playing ? rec.stopPlaying : rec.play} />
              <Button title={busy ? ct('Sending') : info.canPublish ? ct('Use this recording') : ct('Send for approval')} icon="checkmark" onPress={send} disabled={busy} />
            </>
          ) : null}
        </>
      )}
      {msg ? <Text accessibilityLiveRegion="polite" style={[typo('body', msg), { color: t.ink }]}>{msg}</Text> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {next ? <Button title={ct('Next not recorded')} tone="ghost" icon="arrow-forward" onPress={() => onNext(next.key)} /> : null}
        {item.mine && item.status !== 'none' && (info.canPublish || item.status === 'pending') ? <Button title={ct('Take my recording out')} tone="ghost" icon="trash-outline" onPress={remove} disabled={busy} /> : null}
        <Button title={ct('Close')} tone="ghost" onPress={onClose} />
      </View>
    </View>
  );
}
