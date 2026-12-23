import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { LangHint } from '@/keyboard/LangSwitcher';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Button, MIN_TOUCH, P, Pill, radius, Row, Screen, type, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { Divider, EmptyOffline } from '@/art';
import { StateNote } from '@/page/parts';
import { API_URL, useContent } from '@/content';
import { LIMITS, TEXT, TYPES, buildPayload, categoriesOf, draftError, draftFromPost, emptyDraft, endsNoteFor, isType, ownerFailText, parseMineReply, parseSent, shapeOf, type Draft, type FieldName, type MineEntry } from '@/kirat/logic';
import { addMine, loadMine, retitleMine } from '@/kirat/mine';
import { HomeButton } from '@/page/WayOn';

// The Kirat post form (feat_kirat). Sends exactly the payload built in src/kirat/logic.ts. The server keeps the post
// hidden until an admin approves it, and checks everything again; its messages are shown next to the field they name.
// With ?edit=<id> it changes a post sent from this phone (My posts): the words load into the form, and the changed post
// waits for approval again. The owner key for it is kept on this phone (src/kirat/mine.ts).
export default function KiratPost() {
  const t = useTheme();
  const { on } = useContent();
  const { type: startType, edit } = useLocalSearchParams<{ type?: string; edit?: string }>();
  const editId = typeof edit === 'string' && edit ? edit : '';
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(isType(startType) ? startType : 'hiring'));
  const [error, setError] = useState<{ field: string; msg: string } | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [mine, setMine] = useState<MineEntry | null>(null);
  const [editState, setEditState] = useState<'loading' | 'ready' | 'failed' | 'gone'>(editId ? 'loading' : 'ready');
  const [editFailText, setEditFailText] = useState<string>(TEXT.editFailed);
  const enabled = on('kirat') && !!API_URL;
  const title = <Stack.Screen options={{ title: editId ? TEXT.editTitle : TEXT.formTitle }} />;

  const loadEdit = async () => {
    setEditState('loading');
    const entry = (await loadMine()).find((e) => e.id === editId);
    if (!entry) { setEditState('gone'); return; }
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch(`${API_URL}/api/kirat/mine`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal, body: JSON.stringify({ posts: [{ id: entry.id, key: entry.key }] }) });
      if (!r.ok) { setEditFailText(ownerFailText(r.status, TEXT.editFailed)); setEditState('failed'); return; }
      const item = parseMineReply(await r.json(), [entry.id])[0];
      if (!item || !item.post) { setEditState('gone'); return; }
      setMine(entry); setDraft(draftFromPost(item.post)); setEditState('ready');
    } catch { setEditFailText(TEXT.editFailed); setEditState('failed'); } finally { clearTimeout(timer); }
  };
  useEffect(() => { if (enabled && editId) loadEdit(); }, [enabled, editId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!on('kirat')) return <Screen>{title}<StateNote art={EmptyOffline} body={TEXT.off}><HomeButton /></StateNote></Screen>;
  if (!API_URL) return <Screen>{title}<StateNote art={EmptyOffline} body={TEXT.noServer}><HomeButton /></StateNote></Screen>;
  const toMine = () => router.replace('/kirat/mine' as never);
  if (editState === 'loading') return <Screen>{title}<StateNote kind="loading" body={TEXT.editLoading} /></Screen>;
  if (editState === 'failed') return <Screen>{title}<StateNote kind="error" art={EmptyOffline} body={editFailText} action={TEXT.retry} onAction={loadEdit} /></Screen>;
  if (editState === 'gone') return <Screen>{title}<StateNote art={EmptyOffline} body={TEXT.editGone} action={TEXT.mine} onAction={toMine} /></Screen>;

  if (state === 'sent') {
    return (
      <Screen>
        {title}
        <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[type.heading, { color: t.ink, textAlign: 'center', marginTop: 24 }]}>{editId ? TEXT.editedTitle : TEXT.sentTitle}</Text>
        <P style={{ textAlign: 'center', marginTop: 8 }}>{editId ? TEXT.editedBody : TEXT.sentBody}</P>
        <Divider />
        <Row style={{ justifyContent: 'center' }}>
          {editId ? null : <Button title={TEXT.another} tone="ghost" onPress={() => { setDraft(emptyDraft(draft.type)); setState('idle'); }} />}
          <Button title={TEXT.mine} tone="ghost" icon="list-outline" onPress={toMine} />
          <Button title={TEXT.done} onPress={() => (router.canGoBack() ? router.back() : router.replace('/kirat' as never))} />
        </Row>
      </Screen>
    );
  }

  const shape = shapeOf(draft.type);
  const set = <K extends keyof Draft>(k: K) => (v: Draft[K]) => {
    // A new kind may have other categories: keep the chosen one only if the new kind has it.
    setDraft((d) => ({ ...d, [k]: v, ...(k === 'type' && !categoriesOf(String(v)).some((c) => c.id === d.category) ? { category: '' } : {}) }));
    if (error?.field === k) setError(null);
  };
  const send = async () => {
    const e = draftError(draft);
    if (e) { setError(e); return; }
    setError(null); setState('sending');
    try {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 15000);
      const payload = buildPayload(draft);
      const r = editId && mine
        ? await fetch(`${API_URL}/api/kirat/posts/${encodeURIComponent(mine.id)}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal, body: JSON.stringify({ ...payload, key: mine.key }) })
        : await fetch(`${API_URL}/api/kirat/posts`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal, body: JSON.stringify(payload) });
      clearTimeout(timer);
      const j = await r.json().catch(() => ({}));
      if (r.ok) {
        // Kept on this phone so the author can change or delete the post later (My posts). A storage failure does not
        // undo the post: it was sent and will be read.
        if (editId && mine) await retitleMine(mine.id, payload.title, payload.type).catch(() => {});
        else { const sent = parseSent(j); if (sent) await addMine({ ...sent, title: payload.title, type: payload.type, sentAt: Date.now() }).catch(() => {}); }
        setState('sent'); return;
      }
      setError({ field: j.field || 'form', msg: r.status === 429 ? (editId ? TEXT.mineLimited : TEXT.limited) : r.status === 503 ? TEXT.busy : r.status === 404 ? (editId ? TEXT.editGone : TEXT.off) : j.error || TEXT.failedSend });
    } catch {
      setError({ field: 'form', msg: TEXT.failedSend });
    }
    setState('idle');
  };

  const input = (bad: boolean) => [type.body, { color: t.ink, minHeight: MIN_TOUCH, borderWidth: 1, borderColor: bad ? t.danger : t.line, borderRadius: radius.chip, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: t.card }];
  const fieldError = (k: FieldName | 'form') => (error?.field === k ? <Text accessibilityLiveRegion="polite" style={[type.small, { color: t.danger, marginTop: 6 }]}>{error.msg}</Text> : null);
  const bad = (k: FieldName) => error?.field === k;
  const label = (s: string, first = false) => <Text style={[type.label, { color: t.ink, marginTop: first ? 20 : 16, marginBottom: 6 }]}>{s}</Text>;
  const count = (v: string, max: number) => <Text style={[type.small, { color: t.sub, marginTop: 4, textAlign: 'right' }]}>{`${v.length} / ${max}`}</Text>;

  return (
    <Screen>
      {title}
      <P>{editId ? TEXT.editIntro : TEXT.formIntro}</P>

      <Text accessibilityRole="header" style={[type.label, { color: t.ink, marginTop: 20, marginBottom: 8 }]}>{TEXT.kind}</Text>
      <Row gap={8}>
        {TYPES.map((x) => <Pill key={x.id} label={x.pick} active={draft.type === x.id} onPress={() => set('type')(x.id)} />)}
      </Row>
      {fieldError('type')}

      {label(TEXT.titleLabel)}
      <TextBox value={draft.title} onChangeText={set('title')} accessibilityLabel={TEXT.titleLabel} accessibilityHint={TEXT.titleHintFor(shape)} placeholder={TEXT.titleHintFor(shape)} placeholderTextColor={t.sub} maxLength={LIMITS.title} style={input(bad('title'))} />
      {count(draft.title, LIMITS.title)}
      {fieldError('title')}

      {label(TEXT.descriptionLabel)}
      <TextBox value={draft.description} onChangeText={set('description')} accessibilityLabel={TEXT.descriptionLabel} accessibilityHint={TEXT.descriptionHintFor(shape)} placeholder={TEXT.descriptionHintFor(shape)} placeholderTextColor={t.sub} multiline maxLength={LIMITS.description} textAlignVertical="top" style={[...input(bad('description')), { minHeight: 140 }]} />
      <LangHint />
      {count(draft.description, LIMITS.description)}
      {fieldError('description')}

      {shape === 'work' || shape === 'seva' ? (
        <>
          <Text accessibilityRole="header" style={[type.label, { color: t.ink, marginTop: 16, marginBottom: 8 }]}>{TEXT.category}</Text>
          <Row gap={8}>
            {categoriesOf(draft.type).map((c) => <Pill key={c.id} label={c.label} active={draft.category === c.id} onPress={() => set('category')(c.id)} />)}
          </Row>
          {fieldError('category')}
        </>
      ) : null}
      {shape === 'seva' ? <Text style={[type.small, { color: t.sub, marginTop: 8 }]}>{TEXT.sevaNote}</Text> : null}

      {shape === 'satsang' ? (
        <>
          {label(TEXT.venue)}
          <TextBox value={draft.venue} onChangeText={set('venue')} accessibilityLabel={TEXT.venue} accessibilityHint={TEXT.venueHint} placeholder={TEXT.venueHint} placeholderTextColor={t.sub} maxLength={LIMITS.venue} style={input(bad('venue'))} />
          {fieldError('venue')}
          {label(TEXT.startsOn)}
          <TextBox value={draft.startsOn} onChangeText={set('startsOn')} accessibilityLabel={TEXT.startsOn} accessibilityHint={TEXT.startsOnHint} placeholder={TEXT.startsOnHint} placeholderTextColor={t.sub} keyboardType="numbers-and-punctuation" autoCorrect={false} maxLength={10} style={input(bad('startsOn'))} />
          {fieldError('startsOn')}
          {label(TEXT.startTime)}
          <TextBox value={draft.startTime} onChangeText={set('startTime')} accessibilityLabel={TEXT.startTime} accessibilityHint={TEXT.startTimeHint} placeholder={TEXT.startTimeHint} placeholderTextColor={t.sub} keyboardType="numbers-and-punctuation" autoCorrect={false} maxLength={5} style={input(bad('startTime'))} />
          {fieldError('startTime')}
        </>
      ) : null}

      {shape === 'ardas' ? (
        <>
          <Text style={[type.small, { color: t.sub, marginTop: 8 }]}>{TEXT.ardasNote}</Text>
          <Pressable
            onPress={() => set('anonymous')(!draft.anonymous)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: draft.anonymous }}
            aria-checked={draft.anonymous}
            accessibilityLabel={TEXT.anonymous}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'flex-start', gap: 12, minHeight: MIN_TOUCH, marginTop: 16, paddingVertical: 8, opacity: pressed ? 0.7 : 1 })}
          >
            <View style={{ width: 28, height: 28, borderRadius: radius.chip, borderWidth: 2, borderColor: t.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: draft.anonymous ? t.primary : 'transparent' }}>
              {draft.anonymous ? <Icon name="checkmark" size={18} color={t.onPrimary} /> : null}
            </View>
            <Text style={[type.body, { color: t.ink, flex: 1 }]}>{TEXT.anonymous}</Text>
          </Pressable>
          {draft.anonymous ? null : (
            <>
              {label(TEXT.firstName)}
              <TextBox value={draft.firstName} onChangeText={set('firstName')} accessibilityLabel={TEXT.firstName} accessibilityHint={TEXT.firstNameHint} placeholder={TEXT.firstNameHint} placeholderTextColor={t.sub} autoCorrect={false} maxLength={LIMITS.firstName} style={input(bad('firstName'))} />
            </>
          )}
          {fieldError('firstName')}
        </>
      ) : null}

      {shape !== 'ardas' ? (
        <>
          {label(TEXT.cityLabel)}
          <TextBox value={draft.city} onChangeText={set('city')} accessibilityLabel={TEXT.cityLabel} maxLength={LIMITS.city} style={input(bad('city'))} />
          {fieldError('city')}
          {label(TEXT.countryLabel)}
          <TextBox value={draft.country} onChangeText={set('country')} accessibilityLabel={TEXT.countryLabel} maxLength={LIMITS.country} style={input(bad('country'))} />
          {fieldError('country')}
        </>
      ) : null}

      {shape !== 'ardas' ? (<>
      <Text accessibilityRole="header" style={[type.heading, { color: t.ink, marginTop: 28 }]}>{TEXT.contactHeading}</Text>
      <P muted style={{ marginTop: 4 }}>{TEXT.contactIntro}</P>
      {label(TEXT.contactName)}
      <TextBox value={draft.contactName} onChangeText={set('contactName')} accessibilityLabel={TEXT.contactName} maxLength={LIMITS.contactName} style={input(bad('contactName'))} />
      {fieldError('contactName')}
      {label(TEXT.phone)}
      <TextBox value={draft.phone} onChangeText={set('phone')} accessibilityLabel={TEXT.phone} keyboardType="phone-pad" autoCorrect={false} maxLength={LIMITS.phone} style={input(bad('phone'))} />
      {fieldError('phone')}
      {label(TEXT.whatsapp)}
      <TextBox value={draft.whatsapp} onChangeText={set('whatsapp')} accessibilityLabel={TEXT.whatsapp} keyboardType="phone-pad" autoCorrect={false} maxLength={LIMITS.phone} style={input(bad('whatsapp'))} />
      {fieldError('whatsapp')}
      {label(TEXT.email)}
      <TextBox value={draft.email} onChangeText={set('email')} accessibilityLabel={TEXT.email} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} maxLength={LIMITS.email} style={input(bad('email'))} />
      {fieldError('email')}
      </>) : null}

      <Text style={[type.small, { color: t.sub, marginTop: 16 }]}>{shape === 'satsang' ? `${endsNoteFor(draft.type)} ${TEXT.satsangNote}` : endsNoteFor(draft.type)}</Text>
      <Pressable
        onPress={() => set('consent')(!draft.consent)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: draft.consent }}
        aria-checked={draft.consent}
        accessibilityLabel={shape === 'ardas' ? TEXT.consentArdas : TEXT.consent}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'flex-start', gap: 12, minHeight: MIN_TOUCH, marginTop: 24, paddingVertical: 8, opacity: pressed ? 0.7 : 1 })}
      >
        <View style={{ width: 28, height: 28, borderRadius: radius.chip, borderWidth: 2, borderColor: bad('consent') ? t.danger : t.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: draft.consent ? t.primary : 'transparent' }}>
          {draft.consent ? <Icon name="checkmark" size={18} color={t.onPrimary} /> : null}
        </View>
        <Text style={[type.body, { color: t.ink, flex: 1 }]}>{shape === 'ardas' ? TEXT.consentArdas : TEXT.consent}</Text>
      </Pressable>
      {fieldError('consent')}

      {fieldError('form')}
      <View style={{ marginTop: 20, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Button title={state === 'sending' ? TEXT.sending : editId ? TEXT.editSend : TEXT.send} icon="send" onPress={send} disabled={state === 'sending'} style={{ flex: 1 }} />
        {state === 'sending' ? <ActivityIndicator color={t.icon} /> : null}
      </View>
      <Text style={[type.small, { color: t.sub, marginTop: 16 }]}>{TEXT.safety}</Text>
    </Screen>
  );
}
