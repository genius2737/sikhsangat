import React, { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { LangHint } from '@/keyboard/LangSwitcher';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Button, MIN_TOUCH, P, Pill, radius, Row, Screen, type, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { Divider, EmptyOffline } from '@/art';
import { StateNote } from '@/page/parts';
import { API_URL, useContent } from '@/content';
import { CATEGORIES, LIMITS, TEXT, TYPES, buildPayload, draftError, emptyDraft, isType, type Draft, type FieldName } from '@/kirat/logic';
import { HomeButton } from '@/page/WayOn';

// The Kirat post form (feat_kirat). Sends exactly the payload built in src/kirat/logic.ts. The server keeps the post
// hidden until an admin approves it, and checks everything again; its messages are shown next to the field they name.
export default function KiratPost() {
  const t = useTheme();
  const { on } = useContent();
  const { type: startType } = useLocalSearchParams<{ type?: string }>();
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(isType(startType) ? startType : 'hiring'));
  const [error, setError] = useState<{ field: string; msg: string } | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const title = <Stack.Screen options={{ title: TEXT.formTitle }} />;

  if (!on('kirat')) return <Screen>{title}<StateNote art={EmptyOffline} body={TEXT.off}><HomeButton /></StateNote></Screen>;
  if (!API_URL) return <Screen>{title}<StateNote art={EmptyOffline} body={TEXT.noServer}><HomeButton /></StateNote></Screen>;

  if (state === 'sent') {
    return (
      <Screen>
        {title}
        <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[type.heading, { color: t.ink, textAlign: 'center', marginTop: 24 }]}>{TEXT.sentTitle}</Text>
        <P style={{ textAlign: 'center', marginTop: 8 }}>{TEXT.sentBody}</P>
        <Divider />
        <Row style={{ justifyContent: 'center' }}>
          <Button title={TEXT.another} tone="ghost" onPress={() => { setDraft(emptyDraft(draft.type)); setState('idle'); }} />
          <Button title={TEXT.done} onPress={() => (router.canGoBack() ? router.back() : router.replace('/kirat' as never))} />
        </Row>
      </Screen>
    );
  }

  const set = <K extends keyof Draft>(k: K) => (v: Draft[K]) => { setDraft((d) => ({ ...d, [k]: v })); if (error?.field === k) setError(null); };
  const send = async () => {
    const e = draftError(draft);
    if (e) { setError(e); return; }
    setError(null); setState('sending');
    try {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 15000);
      const r = await fetch(`${API_URL}/api/kirat/posts`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal, body: JSON.stringify(buildPayload(draft)) });
      clearTimeout(timer);
      if (r.ok) { setState('sent'); return; }
      const j = await r.json().catch(() => ({}));
      setError({ field: j.field || 'form', msg: r.status === 429 ? TEXT.limited : r.status === 503 ? TEXT.busy : r.status === 404 ? TEXT.off : j.error || TEXT.failedSend });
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
      <P>{TEXT.formIntro}</P>

      <Text accessibilityRole="header" style={[type.label, { color: t.ink, marginTop: 20, marginBottom: 8 }]}>{TEXT.kind}</Text>
      <Row gap={8}>
        {TYPES.map((x) => <Pill key={x.id} label={x.pick} active={draft.type === x.id} onPress={() => set('type')(x.id)} />)}
      </Row>
      {fieldError('type')}

      {label(TEXT.titleLabel)}
      <TextBox value={draft.title} onChangeText={set('title')} accessibilityLabel={TEXT.titleLabel} accessibilityHint={TEXT.titleHint} placeholder={TEXT.titleHint} placeholderTextColor={t.sub} maxLength={LIMITS.title} style={input(bad('title'))} />
      {count(draft.title, LIMITS.title)}
      {fieldError('title')}

      {label(TEXT.descriptionLabel)}
      <TextBox value={draft.description} onChangeText={set('description')} accessibilityLabel={TEXT.descriptionLabel} accessibilityHint={TEXT.descriptionHint} placeholder={TEXT.descriptionHint} placeholderTextColor={t.sub} multiline maxLength={LIMITS.description} textAlignVertical="top" style={[...input(bad('description')), { minHeight: 140 }]} />
      <LangHint />
      {count(draft.description, LIMITS.description)}
      {fieldError('description')}

      <Text accessibilityRole="header" style={[type.label, { color: t.ink, marginTop: 16, marginBottom: 8 }]}>{TEXT.category}</Text>
      <Row gap={8}>
        {CATEGORIES.map((c) => <Pill key={c.id} label={c.label} active={draft.category === c.id} onPress={() => set('category')(c.id)} />)}
      </Row>
      {fieldError('category')}

      {label(TEXT.cityLabel)}
      <TextBox value={draft.city} onChangeText={set('city')} accessibilityLabel={TEXT.cityLabel} maxLength={LIMITS.city} style={input(bad('city'))} />
      {fieldError('city')}
      {label(TEXT.countryLabel)}
      <TextBox value={draft.country} onChangeText={set('country')} accessibilityLabel={TEXT.countryLabel} maxLength={LIMITS.country} style={input(bad('country'))} />
      {fieldError('country')}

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

      <Pressable
        onPress={() => set('consent')(!draft.consent)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: draft.consent }}
        aria-checked={draft.consent}
        accessibilityLabel={TEXT.consent}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'flex-start', gap: 12, minHeight: MIN_TOUCH, marginTop: 24, paddingVertical: 8, opacity: pressed ? 0.7 : 1 })}
      >
        <View style={{ width: 28, height: 28, borderRadius: radius.chip, borderWidth: 2, borderColor: bad('consent') ? t.danger : t.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: draft.consent ? t.primary : 'transparent' }}>
          {draft.consent ? <Icon name="checkmark" size={18} color={t.onPrimary} /> : null}
        </View>
        <Text style={[type.body, { color: t.ink, flex: 1 }]}>{TEXT.consent}</Text>
      </Pressable>
      {fieldError('consent')}

      {fieldError('form')}
      <View style={{ marginTop: 20, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Button title={state === 'sending' ? TEXT.sending : TEXT.send} icon="send" onPress={send} disabled={state === 'sending'} style={{ flex: 1 }} />
        {state === 'sending' ? <ActivityIndicator color={t.icon} /> : null}
      </View>
      <Text style={[type.small, { color: t.sub, marginTop: 16 }]}>{TEXT.safety}</Text>
    </Screen>
  );
}
