// Save my progress online (feat_accounts): an optional account that carries Learn Harmonium and Learn Gurmukhi / Punjabi progress
// to a new phone. Without it the app works fully and progress stays on this phone.
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { tell } from '@/ask';
import { TextBox } from '@/keyboard/Keyboard';
import * as Clipboard from 'expo-clipboard';
import { Button, Card, fonts, H, ListGroup, ListItem, MIN_TOUCH, P, radius, Screen, type, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { API_URL, useContent } from '@/content';
import { checkCode, checkPassword, checkUsername, summaryNumbers, when, type Message } from '@/accounts/logic';
import { accountInfo, AccountError, deleteAccount, downloadMyData, recover, saveNow, signIn, signOut, signUp, useAccount } from '@/accounts/sync';
import { PA, S } from '@/accounts/strings';
import type { Summary } from '../backend/progress.js';

type Mode = 'start' | 'signup' | 'signin' | 'recover';
const msg = (m: Message | '') => (m ? (S[m] as string) : '');
const errText = (e: unknown) => (e instanceof AccountError ? e.message : S.failed);

function Field({ label, help, value, onChange, error, secret, autoComplete, latin }: {
  label: string; help?: string; value: string; onChange: (v: string) => void; error?: string; secret?: boolean;
  autoComplete?: 'username' | 'password' | 'new-password' | 'off';
  latin?: boolean; // a code in English letters: the in-app keyboard opens on English
}) {
  const t = useTheme();
  const [shown, setShown] = useState(false);
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={[type.label, { color: t.ink, marginBottom: 6 }]}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <TextBox
          value={value}
          onChangeText={onChange}
          accessibilityLabel={label}
          accessibilityHint={help}
          secureTextEntry={secret && !shown}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete={autoComplete}
          keyboardType={latin ? 'ascii-capable' : undefined}
          maxLength={secret ? 200 : 100}
          style={[type.body, { flex: 1, color: t.ink, minHeight: MIN_TOUCH, borderWidth: 1, borderColor: error ? t.danger : t.line, borderRadius: radius.chip, backgroundColor: t.card, paddingHorizontal: 12, paddingVertical: 10 }]}
        />
        {secret ? (
          <Pressable onPress={() => setShown(!shown)} accessibilityRole="button" accessibilityLabel={shown ? S.hide : S.show}
            style={{ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}>
            <Text style={[type.label, { color: t.ink }]}>{shown ? 'Hide' : 'Show'}</Text>
          </Pressable>
        ) : null}
      </View>
      {help ? <P muted style={{ fontSize: 13, marginTop: 4 }}>{help}</P> : null}
      {error ? <Text accessibilityLiveRegion="polite" style={[type.body, { color: t.danger, fontSize: 14, marginTop: 4 }]}>{error}</Text> : null}
    </View>
  );
}

function Privacy({ agreed, onAgree }: { agreed: boolean; onAgree: (v: boolean) => void }) {
  const t = useTheme();
  return (
    <Card tone="sand">
      <Text style={[type.label, { color: t.ink, marginBottom: 6 }]}>{S.privacyTitle}</Text>
      {S.privacy.map((line) => <P key={line} style={{ fontSize: 15, marginBottom: 6 }}>{`•  ${line}`}</P>)}
      <Pressable onPress={() => onAgree(!agreed)} accessibilityRole="checkbox" accessibilityState={{ checked: agreed }} aria-checked={agreed} accessibilityLabel={S.agree}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: MIN_TOUCH }}>
        <View style={{ width: 24, height: 24, borderRadius: radius.mark, borderWidth: 2, borderColor: t.ink, backgroundColor: agreed ? t.accent : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
          {agreed ? <Icon name="checkmark" size={18} color={t.onAccent} /> : null}
        </View>
        <Text style={[type.body, { color: t.ink, flex: 1 }]}>{S.agree}</Text>
      </Pressable>
    </Card>
  );
}

// Shown once, right after signing up or using a recovery code.
function CodeCard({ code, onDone }: { code: string; onDone: () => void }) {
  const t = useTheme();
  const [copied, setCopied] = useState(false);
  return (
    <>
      <H>{S.codeTitle}</H>
      <Card>
        <Text selectable accessibilityLabel={`${S.codeTitle}: ${code.split('').join(' ')}`}
          style={{ fontFamily: fonts.serif, fontSize: 26, letterSpacing: 2, color: t.ink, textAlign: 'center', marginVertical: 12 }}>{code}</Text>
        <P>{S.codeOnce}</P>
        <Button title={copied ? S.codeCopied : S.codeCopy} tone="ghost" icon="copy-outline" style={{ marginTop: 10 }}
          onPress={() => { Clipboard.setStringAsync(code).then(() => setCopied(true)).catch(() => {}); }} />
        <Button title={S.codeSaved} onPress={onDone} style={{ marginTop: 10 }} />
      </Card>
    </>
  );
}

function SignedIn() {
  const t = useTheme();
  const { session } = useAccount();
  const { on } = useContent();
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState('');
  const [summary, setSummary] = useState<Summary | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const live = on('accounts');
  const refreshInfo = useCallback(() => { accountInfo().then((i) => i && setSummary(i.summary)).catch(() => {}); }, []);
  const run = async (what: string, fn: () => Promise<unknown>, done?: string) => {
    setBusy(what); setNote(''); setErr('');
    try { await fn(); if (done) setNote(done); } catch (e) { setErr(errText(e)); } finally { setBusy(''); }
  };
  // Opening this screen saves straight away.
  useEffect(() => { if (live) run('save', saveNow).then(refreshInfo); else refreshInfo(); }, [live, refreshInfo]);
  if (!session) return null;
  const n = summaryNumbers(summary);
  return (
    <>
      <View style={{ marginBottom: 20 }}>
        <Text accessibilityRole="header" style={[type.heading, { color: t.ink }]}>{S.signedInAs(session.username)}</Text>
        <P muted style={{ marginTop: 4 }}>{session.syncedAt ? S.savedAt(when(session.syncedAt)) : S.neverSaved}</P>
        {summary ? <P muted style={{ fontSize: 14 }}>{S.whatSaved(n.harmonium, n.punjabi)}</P> : null}
        {live ? <Button title={busy === 'save' ? S.saving : S.saveNow} icon="cloud-upload-outline" disabled={!!busy} style={{ marginTop: 12 }}
          onPress={() => run('save', saveNow, S.saved).then(refreshInfo)} accessibilityLabel={S.saveNow} /> : <P style={{ marginTop: 8 }}>{S.off}</P>}
        {note ? <Text accessibilityLiveRegion="polite" style={[type.body, { color: t.ink, marginTop: 8 }]}>{note}</Text> : null}
        {err && !deleting ? <Text accessibilityLiveRegion="polite" style={[type.body, { color: t.danger, marginTop: 8 }]}>{err}</Text> : null}
        <P muted style={{ fontSize: 13, marginTop: 10 }}>{S.autoNote}</P>
      </View>
      <ListGroup>
        {on('points') ? <ListItem icon="diya" label="Seva and streak" detail="Your diya, points and the sangat board" href="/seva" /> : null}
        <ListItem icon="download" label={S.download} detail={S.downloadHelp} onPress={() => run('download', downloadMyData)} />
        <ListItem icon="arrow-forward" label={S.signOut} detail={S.signOutHelp} onPress={() => run('out', signOut)} />
        {deleting ? null : <ListItem icon="trash-outline" label={S.deleteTitle} detail={S.deleteHelp} onPress={() => { setDeleting(true); setErr(''); }} />}
      </ListGroup>
      {deleting ? (
        <Card>
          <Text style={[type.label, { color: t.ink, marginBottom: 6 }]}>{S.deleteTitle}</Text>
          <P style={{ marginBottom: 10 }}>{S.deleteAsk}</P>
          <Field label={S.password} value={pw} onChange={setPw} secret autoComplete="password" error={err} />
          <Button title={busy === 'delete' ? S.working : S.deleteYes} tone="accent" disabled={!!busy || !pw} onPress={() => run('delete', async () => {
            await deleteAccount(pw); tell(S.deleteTitle, S.deleted);
          })} />
          <Button title={S.cancel} tone="ghost" style={{ marginTop: 8 }} onPress={() => { setDeleting(false); setPw(''); setErr(''); }} />
        </Card>
      ) : null}
      {busy && busy !== 'save' && busy !== 'delete' ? <ActivityIndicator style={{ marginTop: 8 }} /> : null}
    </>
  );
}

function Forms({ onCode }: { onCode: (c: string) => void }) {
  const t = useTheme();
  const { session } = useAccount();
  const { on } = useContent();
  const [mode, setMode] = useState<Mode>(session ? 'signin' : 'start');
  const [name, setName] = useState(session?.username ?? '');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [code, setCode] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const live = on('accounts');
  const go = (m: Mode) => { setMode(m); setErrs({}); setPw(''); setPw2(''); setCode(''); };
  const submit = async () => {
    const e: Record<string, string> = {};
    e.name = msg(checkUsername(name));
    if (mode === 'signin') e.pw = pw ? '' : S.pwShort;
    else e.pw = msg(checkPassword(pw, mode === 'signup' ? pw2 : undefined));
    if (mode === 'recover') e.code = msg(checkCode(code));
    if (mode === 'signup' && !agreed) e.form = S.mustAgree;
    if (Object.values(e).some(Boolean)) return setErrs(e);
    setErrs({}); setBusy(true);
    try {
      if (mode === 'signup') onCode(await signUp(name, pw));
      else if (mode === 'recover') onCode(await recover(name, code, pw));
      else await signIn(name, pw);
    } catch (x) { setErrs({ form: errText(x) }); } finally { setBusy(false); }
  };
  if (mode === 'start') {
    return (
      <>
        {session ? <Card><P>{S.expired}</P></Card> : null}
        {live ? <Button title={S.newAccount} icon="person-add-outline" onPress={() => go('signup')} style={{ marginTop: 8 }} /> : <Card><P>{S.notOn}</P></Card>}
        <Button title={S.haveAccount} tone="ghost" icon="log-in-outline" onPress={() => go('signin')} style={{ marginTop: 10 }} />
      </>
    );
  }
  const title = mode === 'signup' ? S.newAccount : mode === 'recover' ? S.forgot : S.signIn;
  return (
    <>
      <H>{title}{mode === 'signin' ? `  ${PA.signIn}` : ''}</H>
      {mode === 'signup' ? <Privacy agreed={agreed} onAgree={setAgreed} /> : null}
      {session && mode === 'signin' ? <P style={{ marginBottom: 10 }}>{S.expired}</P> : null}
      <View>
        <Field label={S.username} help={mode === 'signup' ? S.usernameHelp : undefined} value={name} onChange={setName} error={errs.name} autoComplete="username" />
        {mode === 'recover' ? <Field label={S.code} help={S.codeHelp} value={code} onChange={setCode} error={errs.code} autoComplete="off" latin /> : null}
        <Field label={mode === 'recover' ? S.newPassword : S.password} help={mode === 'signin' ? undefined : S.passwordHelp} value={pw} onChange={setPw} error={errs.pw} secret
          autoComplete={mode === 'signin' ? 'password' : 'new-password'} />
        {mode === 'signup' ? <Field label={S.passwordAgain} value={pw2} onChange={setPw2} secret autoComplete="new-password" /> : null}
        {errs.form ? <Text accessibilityLiveRegion="polite" style={[type.body, { color: t.danger, marginBottom: 10 }]}>{errs.form}</Text> : null}
        <Button title={busy ? S.working : mode === 'signup' ? S.signUp : mode === 'recover' ? S.reset : S.signIn} disabled={busy} onPress={submit} />
      </View>
      {mode === 'signin' ? <Button title={S.forgot} tone="ghost" onPress={() => go('recover')} style={{ marginTop: 4 }} /> : null}
      <Button title={S.back} tone="ghost" onPress={() => go(mode === 'recover' ? 'signin' : 'start')} style={{ marginTop: 4 }} />
    </>
  );
}

export default function Account() {
  const { ready, signedIn: inNow } = useAccount();
  const [code, setCode] = useState('');
  return (
    <Screen>
      <H>{S.title}</H>
      <P muted style={{ marginBottom: 4 }}>{PA.title}</P>
      <P style={{ marginBottom: 12 }}>{S.intro}</P>
      {!API_URL ? <Card><P>{S.noServer}</P></Card>
        : !ready ? <ActivityIndicator />
          : code ? <CodeCard code={code} onDone={() => setCode('')} />
            : inNow ? <SignedIn />
              : <Forms onCode={setCode} />}
    </Screen>
  );
}
