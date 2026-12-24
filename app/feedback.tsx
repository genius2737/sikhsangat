import React, { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { LangHint } from '@/keyboard/LangSwitcher';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import Constants from 'expo-constants';
import { Button, MIN_TOUCH, P, Pill, radius, Row, Screen, type, typo, useTheme } from '@/ui';
import { Divider, EmptyOffline } from '@/art';
import { StateNote } from '@/page/parts';
import { API_URL, useContent } from '@/content';
import { CATEGORIES, MAX_CONTACT, MAX_TEXT, buildPayload, draftError, languageCode, screenName, type Draft } from '@/feedback/logic';
import { draftErrorText } from '@/feedback/strings';
import { useFeedbackText } from '@/feedback/useFeedbackText';
import { HomeButton } from '@/page/WayOn';

// Send feedback (feat_feedback, off by default). Opened from More or the small link on each main screen.
// Sends exactly the payload built in src/feedback/logic.ts: nothing about the phone beyond the screen name,
// app version and language, which the privacy note below spells out.
const deviceLocale = () => { try { return Intl.DateTimeFormat().resolvedOptions().locale; } catch { return ''; } };

export default function Feedback() {
  const t = useTheme();
  const TEXT = useFeedbackText(); // the words in the app language (English until feat_chrome_i18n is on)
  const { on } = useContent();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const [draft, setDraft] = useState<Draft>({ category: '', text: '', contact: '' });
  const [error, setError] = useState<{ field: string; msg: string } | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');

  const screen = screenName(from);
  const version = Constants.expoConfig?.version ?? 'unknown';
  const language = languageCode(deviceLocale());
  const title = <Stack.Screen options={{ title: TEXT.title }} />;

  if (!on('feedback')) return <Screen>{title}<StateNote art={EmptyOffline} body={TEXT.off}><HomeButton /></StateNote></Screen>;
  if (!API_URL) return <Screen>{title}<StateNote art={EmptyOffline} body={TEXT.noServer}><HomeButton /></StateNote></Screen>;

  if (state === 'sent') {
    return (
      <Screen>
        {title}
        <Text accessibilityLiveRegion="polite" style={[typo('heading', TEXT.thanks), { color: t.ink, textAlign: 'center', marginTop: 24 }]}>{TEXT.thanks}</Text>
        <Divider />
        <Row style={{ justifyContent: 'center' }}>
          <Button title={TEXT.again} tone="ghost" onPress={() => { setDraft({ category: '', text: '', contact: '' }); setState('idle'); }} />
          {router.canGoBack() ? <Button title={TEXT.done} onPress={() => router.back()} /> : null}
        </Row>
      </Screen>
    );
  }

  const set = (k: keyof Draft) => (v: string) => { setDraft((d) => ({ ...d, [k]: v })); if (error?.field === k) setError(null); };
  const send = async () => {
    const e = draftError(draft);
    if (e) { setError({ field: e.field, msg: draftErrorText(e, draft, TEXT, { text: MAX_TEXT, contact: MAX_CONTACT }) }); return; }
    setError(null); setState('sending');
    try {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 15000);
      const r = await fetch(`${API_URL}/api/feedback`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal,
        body: JSON.stringify(buildPayload(draft, { screen, version, locale: deviceLocale() })),
      });
      clearTimeout(timer);
      if (r.ok) { setState('sent'); return; }
      const j = await r.json().catch(() => ({}));
      setError({ field: j.field || 'form', msg: r.status === 429 ? TEXT.limited : r.status === 404 ? TEXT.off : j.error || TEXT.failed });
    } catch {
      setError({ field: 'form', msg: TEXT.failed });
    }
    setState('idle');
  };

  const input = (bad: boolean) => [type.body, { color: t.ink, minHeight: MIN_TOUCH, borderWidth: 1, borderColor: bad ? t.danger : t.line, borderRadius: radius.chip, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: t.card }];
  const fieldError = (k: string) => (error?.field === k ? <Text accessibilityLiveRegion="polite" style={[typo('small', error.msg), { color: t.danger, marginTop: 6 }]}>{error.msg}</Text> : null);

  return (
    <Screen>
      {title}
      <P>{TEXT.intro}</P>

      <Text accessibilityRole="header" style={[typo('label', TEXT.category), { color: t.ink, marginTop: 20, marginBottom: 8 }]}>{TEXT.category}</Text>
      <Row gap={8}>
        {CATEGORIES.map((c) => <Pill key={c.id} label={TEXT.categories[c.id] ?? c.label} active={draft.category === c.id} onPress={() => set('category')(c.id)} />)}
      </Row>
      {fieldError('category')}

      <Text style={[typo('label', TEXT.text), { color: t.ink, marginTop: 20, marginBottom: 6 }]}>{TEXT.text}</Text>
      <TextBox
        value={draft.text}
        onChangeText={set('text')}
        accessibilityLabel={TEXT.text}
        accessibilityHint={TEXT.textHint}
        placeholder={TEXT.textHint}
        placeholderTextColor={t.sub}
        multiline
        maxLength={MAX_TEXT}
        textAlignVertical="top"
        style={[...input(error?.field === 'text'), { minHeight: 140 }]}
      />
      <LangHint />
      <Text style={[type.small, { color: t.sub, marginTop: 4, textAlign: 'right' }]}>{`${draft.text.length} / ${MAX_TEXT}`}</Text>
      {fieldError('text')}

      <Text style={[typo('label', TEXT.contact), { color: t.ink, marginTop: 14, marginBottom: 6 }]}>{TEXT.contact}</Text>
      <TextBox
        value={draft.contact}
        onChangeText={set('contact')}
        accessibilityLabel={TEXT.contact}
        accessibilityHint={TEXT.contactHint}
        maxLength={MAX_CONTACT}
        autoCorrect={false}
        style={input(error?.field === 'contact')}
      />
      <Text style={[typo('small', TEXT.contactHint), { color: t.sub, marginTop: 4 }]}>{TEXT.contactHint}</Text>
      {fieldError('contact')}

      <Text style={[typo('small', TEXT.privacy(TEXT.screens[screen], version, language)), { color: t.sub, marginTop: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: t.line }]}>{TEXT.privacy(TEXT.screens[screen], version, language)}</Text>

      {fieldError('form')}
      <View style={{ marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Button title={state === 'sending' ? TEXT.sending : TEXT.send} icon="send" onPress={send} disabled={state === 'sending'} style={{ flex: 1 }} />
        {state === 'sending' ? <ActivityIndicator color={t.icon} /> : null}
      </View>
    </Screen>
  );
}
