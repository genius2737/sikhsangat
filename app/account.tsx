// Save my progress online (feat_accounts): an optional account that carries Learn Harmonium and Learn Gurmukhi / Punjabi progress
// to a new phone. Without it the app works fully and progress stays on this phone.
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { tell } from '@/ask';
import { TextBox } from '@/keyboard/Keyboard';
import * as Clipboard from 'expo-clipboard';
import { Button, Card, fonts, H, ListGroup, ListItem, MIN_TOUCH, P, radius, Screen, type, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { API_URL, useContent } from '@/content';
import { checkCode, checkPassword, checkUsername, PROVIDER_NAMES, summaryNumbers, when, type Message, type Provider, type SocialCredential } from '@/accounts/logic';
import { accountInfo, AccountError, addPhoneProgress, deleteAccount, downloadMyData, linkSocial, recover, saveNow, signIn, signOut, signUp, socialSignIn, unlinkSocial, useAccount } from '@/accounts/sync';
import { useSocial } from '@/accounts/social';
import { SocialButton } from '@/accounts/SocialButtons';
import { PA } from '@/accounts/strings';
import { useAccountWords } from '@/accounts/useAccountWords';
import { whenIn, type AccountWords } from '@/accounts/useAccountWords';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import type { Summary } from '../backend/progress.js';

type Mode = 'start' | 'signup' | 'signin' | 'recover';
const msg = (S: AccountWords, m: Message | '') => (m ? (S[m] as string) : '');
// A line the app made is shown in the app language (its `key` names it in strings.ts); a line from the server stays as sent.
const errText = (S: AccountWords, e: unknown) => (e instanceof AccountError ? ((e.key && typeof S[e.key as keyof AccountWords] === 'string' ? (S[e.key as keyof AccountWords] as string) : e.message)) : S.failed);
const PROVIDERS = Object.keys(PROVIDER_NAMES) as Provider[];

function Field({ label, help, value, onChange, error, secret, autoComplete, latin }: {
  label: string; help?: string; value: string; onChange: (v: string) => void; error?: string; secret?: boolean;
  autoComplete?: 'username' | 'password' | 'new-password' | 'off';
  latin?: boolean; // a code in English letters: the in-app keyboard opens on English
}) {
  const t = useTheme();
  const S = useAccountWords();
  const [shown, setShown] = useState(false);
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={[typo('label', label), { color: t.ink, marginBottom: 6 }]}>{label}</Text>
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
            <Text style={[typo('label', shown ? S.hideShort : S.showShort), { color: t.ink }]}>{shown ? S.hideShort : S.showShort}</Text>
          </Pressable>
        ) : null}
      </View>
      {help ? <P muted style={{ fontSize: 13, marginTop: 4 }}>{help}</P> : null}
      {error ? <Text accessibilityLiveRegion="polite" style={[typo('body', error, 14), { color: t.danger, marginTop: 4 }]}>{error}</Text> : null}
    </View>
  );
}

// The whole privacy policy (app/privacy.tsx). It opens on top of this screen, so what was typed here is still there on Back.
function PolicyLink() {
  const ct = useChrome();
  return <ListGroup><ListItem icon="lock-closed" label={ct('Privacy policy')} detail={ct('What stays on your device, and what is sent')} href="/privacy" /></ListGroup>;
}

function Privacy({ agreed, onAgree }: { agreed: boolean; onAgree: (v: boolean) => void }) {
  const t = useTheme();
  const { on } = useContent();
  const S = useAccountWords();
  // Saved items and Simran (feat_sync_saved_simran): said beside what is kept, only while it is on.
  const lines = on('sync_saved_simran') ? [S.privacy[0], S.privacySavedSimran, ...S.privacy.slice(1)] : S.privacy;
  return (
    <>
    <Card tone="sand">
      <Text style={[typo('label', S.privacyTitle), { color: t.ink, marginBottom: 6 }]}>{S.privacyTitle}</Text>
      {lines.map((line) => <P key={line} style={{ fontSize: 15, marginBottom: 6 }}>{`•  ${line}`}</P>)}
      <Pressable onPress={() => onAgree(!agreed)} accessibilityRole="checkbox" accessibilityState={{ checked: agreed }} aria-checked={agreed} accessibilityLabel={S.agree}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: MIN_TOUCH }}>
        <View style={{ width: 24, height: 24, borderRadius: radius.mark, borderWidth: 2, borderColor: t.ink, backgroundColor: agreed ? t.accent : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
          {agreed ? <Icon name="checkmark" size={18} color={t.onAccent} /> : null}
        </View>
        <Text style={[typo('body', S.agree), { color: t.ink, flex: 1 }]}>{S.agree}</Text>
      </Pressable>
    </Card>
    <PolicyLink />
    </>
  );
}

// Shown once, right after signing up or using a recovery code.
function CodeCard({ code, onDone }: { code: string; onDone: () => void }) {
  const t = useTheme();
  const S = useAccountWords();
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
  const S = useAccountWords();
  const lang = useChromeLang();
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState('');
  const [summary, setSummary] = useState<Summary | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [methods, setMethods] = useState<('password' | Provider)[]>(session?.via ? [session.via] : ['password']);
  const [linking, setLinking] = useState<Provider | null>(null);
  const live = on('accounts');
  const paused = !!session?.paused;
  const social = useSocial(on('social_login') || methods.some((m) => m !== 'password'));
  const refreshInfo = useCallback(() => { accountInfo().then((i) => { if (i) { setSummary(i.summary); setMethods(i.methods ?? ['password']); } }).catch(() => {}); }, []);
  const run = async (what: string, fn: () => Promise<unknown>, done?: string) => {
    setBusy(what); setNote(''); setErr('');
    try { await fn(); if (done) setNote(done); } catch (e) { setErr(errText(S, e)); } finally { setBusy(''); }
  };
  // Opening this screen saves straight away.
  useEffect(() => { if (live) run('save', saveNow).then(refreshInfo); else refreshInfo(); }, [live, refreshInfo]);
  if (!session) return null;
  const n = summaryNumbers(summary);
  const hasPassword = methods.includes('password');
  const socialErr = (e: unknown) => setErr(e instanceof AccountError ? errText(S, e) : S.socialFailed);
  const remove = (proof: Parameters<typeof deleteAccount>[0]) => run('delete', async () => { await deleteAccount(proof); tell(S.deleteTitle, S.deleted); });
  // Ending Apple's permission needs a fresh Apple sign-in; closing it still deletes the account.
  const removeWithPassword = async () => {
    const apple = methods.includes('apple') ? await social.start.apple?.().catch(() => null) : null;
    await remove({ password: pw, appleCode: apple?.appleCode });
  };
  const link = async (c: SocialCredential) => {
    await run('link', () => linkSocial(c, pw), S.linked(PROVIDER_NAMES[c.provider]));
    setLinking(null); setPw(''); refreshInfo();
  };
  const linkButton = (p: Provider) => (
    <SocialButton provider={p} title={S.continueWith(PROVIDER_NAMES[p])} start={social.start[p]!} disabled={hasPassword && !pw}
      onCredential={link} onError={socialErr} onDone={social.refresh} />
  );
  const addable = on('social_login') ? PROVIDERS.filter((p) => !methods.includes(p) && social.start[p]) : [];
  const linked = PROVIDERS.filter((p) => methods.includes(p));
  const proofBy = linked.find((p) => social.start[p]);
  return (
    <>
      <View style={{ marginBottom: 20 }}>
        <Text accessibilityRole="header" style={[typo('heading', session.via ? S.signedInWith(PROVIDER_NAMES[session.via]) : S.signedInAs(session.username)), { color: t.ink }]}>{session.via ? S.signedInWith(PROVIDER_NAMES[session.via]) : S.signedInAs(session.username)}</Text>
        {paused ? (
          <Card tone="sand">
            <Text style={[typo('label', on('sync_saved_simran') ? S.guestTitleMore : S.guestTitle), { color: t.ink, marginBottom: 6 }]}>{on('sync_saved_simran') ? S.guestTitleMore : S.guestTitle}</Text>
            <P style={{ marginBottom: 10 }}>{on('sync_saved_simran') ? S.guestBodyMore : S.guestBody}</P>
            <Button title={busy === 'add' ? S.saving : S.guestAdd} disabled={!!busy || !live} onPress={() => run('add', addPhoneProgress, S.saved).then(refreshInfo)} />
          </Card>
        ) : null}
        <P muted style={{ marginTop: 4 }}>{session.syncedAt ? S.savedAt(whenIn(session.syncedAt, lang)) : S.neverSaved}</P>
        {session.tooBig?.length ? <P style={{ marginTop: 6 }}>{S.tooBig(session.tooBig.map((x) => (x === 'saved' ? S.tooBigSaved : S.tooBigSimran)).join(' and '))}</P> : null}
        {summary ? <P muted style={{ fontSize: 14 }}>{S.whatSaved(n.harmonium, n.punjabi)}</P> : null}
        {paused ? null : live ? <Button title={busy === 'save' ? S.saving : S.saveNow} icon="cloud-upload-outline" disabled={!!busy} style={{ marginTop: 12 }}
          onPress={() => run('save', saveNow, S.saved).then(refreshInfo)} accessibilityLabel={S.saveNow} /> : <P style={{ marginTop: 8 }}>{S.off}</P>}
        {note ? <Text accessibilityLiveRegion="polite" style={[typo('body', note), { color: t.ink, marginTop: 8 }]}>{note}</Text> : null}
        {err && !deleting && !linking ? <Text accessibilityLiveRegion="polite" style={[typo('body', err), { color: t.danger, marginTop: 8 }]}>{err}</Text> : null}
        <P muted style={{ fontSize: 13, marginTop: 10 }}>{S.autoNote}</P>
      </View>
      {addable.length || linked.length ? (
        <>
          <Text accessibilityRole="header" style={[typo('label', S.methodsTitle), { color: t.ink, marginBottom: 4 }]}>{S.methodsTitle}</Text>
          <P muted style={{ fontSize: 14, marginBottom: 8 }}>{[hasPassword ? S.methodPassword : '', ...linked.map((p) => PROVIDER_NAMES[p])].filter(Boolean).join(', ')}</P>
          {addable.length || methods.length > 1 ? <ListGroup>
            {addable.map((p) => <ListItem key={p} icon="person-add-outline" label={S.link(PROVIDER_NAMES[p])} onPress={() => { setLinking(p); setDeleting(false); setPw(''); setErr(''); }} />)}
            {/* The only way in is never offered for removal. */}
            {methods.length > 1 ? linked.map((p) => <ListItem key={p} icon="trash-outline" label={S.unlink(PROVIDER_NAMES[p])}
              onPress={() => run('unlink', () => unlinkSocial(p), S.unlinked(PROVIDER_NAMES[p])).then(refreshInfo)} />) : null}
          </ListGroup> : null}
        </>
      ) : null}
      {linking && social.start[linking] ? (
        <Card>
          <Text style={[typo('label', S.link(PROVIDER_NAMES[linking])), { color: t.ink, marginBottom: 6 }]}>{S.link(PROVIDER_NAMES[linking])}</Text>
          <P style={{ marginBottom: 10 }}>{S.socialNote}</P>
          {hasPassword ? <><P style={{ marginBottom: 10 }}>{S.linkAsk}</P><Field label={S.password} value={pw} onChange={setPw} secret autoComplete="password" /></> : null}
          {err ? <Text accessibilityLiveRegion="polite" style={[typo('body', err), { color: t.danger, marginBottom: 8 }]}>{err}</Text> : null}
          {linkButton(linking)}
          <Button title={S.cancel} tone="ghost" style={{ marginTop: 8 }} onPress={() => { setLinking(null); setPw(''); setErr(''); }} />
        </Card>
      ) : null}
      <ListGroup>
        {on('points') ? <ListItem icon="diya" label={S.sevaLabel} detail={S.sevaDetail} href="/seva" /> : null}
        <ListItem icon="download" label={S.download} detail={S.downloadHelp} onPress={() => run('download', downloadMyData)} />
        <ListItem icon="arrow-forward" label={S.signOut} detail={S.signOutHelp} onPress={() => run('out', signOut)} />
        {deleting ? null : <ListItem icon="trash-outline" label={S.deleteTitle} detail={S.deleteHelp} onPress={() => { setDeleting(true); setLinking(null); setPw(''); setErr(''); }} />}
      </ListGroup>
      <PolicyLink />
      {deleting ? (
        <Card>
          <Text style={[typo('label', S.deleteTitle), { color: t.ink, marginBottom: 6 }]}>{S.deleteTitle}</Text>
          {hasPassword ? (
            <>
              <P style={{ marginBottom: 10 }}>{S.deleteAsk}</P>
              <Field label={S.password} value={pw} onChange={setPw} secret autoComplete="password" error={err} />
              <Button title={busy === 'delete' ? S.working : S.deleteYes} tone="accent" disabled={!!busy || !pw} onPress={removeWithPassword} />
            </>
          ) : proofBy ? (
            <>
              <P style={{ marginBottom: 10 }}>{S.deleteAskSocial(PROVIDER_NAMES[proofBy])}</P>
              {err ? <Text accessibilityLiveRegion="polite" style={[typo('body', err), { color: t.danger, marginBottom: 8 }]}>{err}</Text> : null}
              <SocialButton provider={proofBy} title={S.continueWith(PROVIDER_NAMES[proofBy])} start={social.start[proofBy]!} disabled={!!busy}
                onCredential={remove} onError={socialErr} onDone={social.refresh} />
            </>
          ) : <ActivityIndicator />}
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
  const S = useAccountWords();
  const lang = useChromeLang();
  const [mode, setMode] = useState<Mode>(session ? 'signin' : 'start');
  const [name, setName] = useState(session?.username ?? '');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [code, setCode] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const live = on('accounts');
  const social = useSocial(on('social_login') || !!session?.via);
  const go = (m: Mode) => { setMode(m); setErrs({}); setPw(''); setPw2(''); setCode(''); };
  const socialButtons = PROVIDERS.some((p) => social.start[p]) ? (
    <View style={{ marginTop: 10, gap: 10 }}>
      {PROVIDERS.map((p) => (social.start[p] ? (
        <SocialButton key={p} provider={p} title={S.continueWith(PROVIDER_NAMES[p])} start={social.start[p]!} disabled={busy}
          onCredential={socialSignIn} onError={(e) => setErrs({ social: e instanceof AccountError ? errText(S, e) : S.socialFailed })} onDone={social.refresh} />
      ) : null))}
      {errs.social ? <Text accessibilityLiveRegion="polite" style={[typo('body', errs.social), { color: t.danger }]}>{errs.social}</Text> : null}
      <P muted style={{ fontSize: 13 }}>{S.socialNote}</P>
    </View>
  ) : null;
  const submit = async () => {
    const e: Record<string, string> = {};
    e.name = msg(S, checkUsername(name));
    if (mode === 'signin') e.pw = pw ? '' : S.pwShort;
    else e.pw = msg(S, checkPassword(pw, mode === 'signup' ? pw2 : undefined));
    if (mode === 'recover') e.code = msg(S, checkCode(code));
    if (mode === 'signup' && !agreed) e.form = S.mustAgree;
    if (Object.values(e).some(Boolean)) return setErrs(e);
    setErrs({}); setBusy(true);
    try {
      if (mode === 'signup') onCode(await signUp(name, pw));
      else if (mode === 'recover') onCode(await recover(name, code, pw));
      else await signIn(name, pw);
    } catch (x) { setErrs({ form: errText(S, x) }); } finally { setBusy(false); }
  };
  if (mode === 'start') {
    return (
      <>
        {session ? <Card><P>{S.expired}</P></Card> : (
          <>
            <P style={{ marginBottom: 12 }}>{S.intro}</P>
            {on('sync_saved_simran') ? <P style={{ marginBottom: 12 }}>{S.introSavedSimran}</P> : null}
          </>
        )}
        {live ? <Button title={S.newAccount} icon="person-add-outline" onPress={() => go('signup')} style={{ marginTop: 8 }} /> : <Card><P>{S.notOn}</P></Card>}
        <Button title={S.haveAccount} tone="ghost" icon="log-in-outline" onPress={() => go('signin')} style={{ marginTop: 10 }} />
        {socialButtons}
        <View style={{ marginTop: 16 }}><PolicyLink /></View>
      </>
    );
  }
  const title = mode === 'signup' ? S.newAccount : mode === 'recover' ? S.forgot : S.signIn;
  return (
    <>
      <H>{title}{mode === 'signin' && lang === 'en' ? `  ${PA.signIn}` : ''}</H>
      {mode === 'signup' ? <Privacy agreed={agreed} onAgree={setAgreed} /> : null}
      {session && mode === 'signin' ? <P style={{ marginBottom: 10 }}>{S.expired}</P> : null}
      <View>
        <Field label={S.username} help={mode === 'signup' ? S.usernameHelp : undefined} value={name} onChange={setName} error={errs.name} autoComplete="username" />
        {mode === 'recover' ? <Field label={S.code} help={S.codeHelp} value={code} onChange={setCode} error={errs.code} autoComplete="off" latin /> : null}
        <Field label={mode === 'recover' ? S.newPassword : S.password} help={mode === 'signin' ? undefined : S.passwordHelp} value={pw} onChange={setPw} error={errs.pw} secret
          autoComplete={mode === 'signin' ? 'password' : 'new-password'} />
        {mode === 'signup' ? <Field label={S.passwordAgain} value={pw2} onChange={setPw2} secret autoComplete="new-password" /> : null}
        {errs.form ? <Text accessibilityLiveRegion="polite" style={[typo('body', errs.form), { color: t.danger, marginBottom: 10 }]}>{errs.form}</Text> : null}
        <Button title={busy ? S.working : mode === 'signup' ? S.signUp : mode === 'recover' ? S.reset : S.signIn} disabled={busy} onPress={submit} />
      </View>
      {mode === 'signin' ? <Button title={S.forgot} tone="ghost" onPress={() => go('recover')} style={{ marginTop: 10 }} /> : null}
      {mode === 'signin' ? socialButtons : null}
      <Button title={S.back} tone="ghost" onPress={() => go(mode === 'recover' ? 'signin' : 'start')} style={{ marginTop: 10 }} />
    </>
  );
}

export default function Account() {
  const { ready, signedIn: inNow } = useAccount();
  const [code, setCode] = useState('');
  const S = useAccountWords();
  return (
    <Screen>
      {/* One name, in the top bar (critique L11). What this is for is said once, on the first screen (Forms). */}
      <Stack.Screen options={{ title: S.title }} />
      {!API_URL ? <Card><P>{S.noServer}</P></Card>
        : !ready ? <ActivityIndicator />
          : code ? <CodeCard code={code} onDone={() => setCode('')} />
            : inNow ? <SignedIn />
              : <Forms onCode={setCode} />}
    </Screen>
  );
}
