// Punjabi and Sikh Professionals: the form to list yourself (feat_professionals). Sent as pending; the server shows nothing until an
// admin approves it, and checks everything again. The registration number is kept for the admin and never shown to the public.
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { TextBox } from '@/keyboard/Keyboard';
import { Button, MIN_TOUCH, Screen, radius, typo, useTheme } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptyOffline } from '@/art';
import { API_URL, useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { HomeButton } from '@/page/WayOn';
import { LANGUAGES, draftProblem, emptyDraft, nameIn, payload, w, type Draft, type Lang, type Profession } from '@/professionals/logic';

export default function RegisterProfessional() {
  const t = useTheme();
  const { on } = useContent();
  const lang = (useAppLang() as Lang) || 'en';
  const [professions, setProfessions] = useState<Profession[]>([]);
  const [d, setD] = useState<Draft>(emptyDraft);
  const [state, setState] = useState<'edit' | 'sending' | 'sent' | 'failed'>('edit');
  const [problem, setProblem] = useState('');
  const title = <Stack.Screen options={{ title: w('registerTitle', lang) }} />;
  useEffect(() => { if (API_URL) fetch(`${API_URL}/api/professionals`).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && Array.isArray(j.professions)) setProfessions(j.professions); }).catch(() => {}); }, []);
  if (!on('professionals')) return <Screen>{title}<StateNote art={EmptyOffline} body={w('off', lang)}><HomeButton /></StateNote></Screen>;
  if (!API_URL) return <Screen>{title}<StateNote art={EmptyOffline} body={w('noServer', lang)}><HomeButton /></StateNote></Screen>;
  if (state === 'sent') return <Screen>{title}<StateNote body={w('thanks', lang)} action={w('title', lang)} onAction={() => (router.canGoBack() ? router.back() : router.replace('/professionals' as never))} /></Screen>;
  const set = (k: keyof Draft) => (v: string) => setD((x) => ({ ...x, [k]: v }));
  const input = { minHeight: MIN_TOUCH, borderWidth: 1, borderColor: t.line, borderRadius: radius.chip, paddingHorizontal: 14, color: t.ink } as const;
  const label = (k: string) => <Text style={[typo('overline', w(k, lang)), { color: t.icon, marginTop: 14, marginBottom: 6 }]}>{w(k, lang)}</Text>;
  const toggle = (id: string) => setD((x) => ({ ...x, languages: x.languages.includes(id) ? x.languages.filter((l) => l !== id) : [...x.languages, id] }));
  const submit = async () => {
    const p = draftProblem(d); setProblem(p); if (p) return;
    setState('sending');
    try {
      const r = await fetch(`${API_URL}/api/professionals`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload(d)) });
      setState(r.status === 201 ? 'sent' : 'failed');
    } catch { setState('failed'); }
  };
  const choice = (label: string, on_: boolean, onPress: () => void, key: string) => (
    <Pressable key={key} onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on_ }} aria-selected={on_} style={{ minHeight: MIN_TOUCH, paddingHorizontal: 14, justifyContent: 'center', borderRadius: radius.chip, borderWidth: 1, borderColor: on_ ? t.icon : t.line, backgroundColor: on_ ? t.sunk : 'transparent', marginRight: 8, marginBottom: 8 }}>
      <Text style={[typo('small', label), { color: t.ink }]}>{label}</Text>
    </Pressable>
  );
  return (
    <Screen>
      {title}
      <ScrollView contentContainerStyle={{ paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
        <Text style={[typo('body', w('registerIntro', lang)), { color: t.sub }]}>{w('registerIntro', lang)}</Text>
        {label('name')}<TextBox value={d.name} onChangeText={set('name')} accessibilityLabel={w('name', lang)} maxLength={80} style={input} />
        {label('profession')}<View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{professions.map((p) => choice(nameIn(p, lang), d.profession === p.id, () => setD((x) => ({ ...x, profession: p.id })), p.id))}</View>
        {label('city')}<TextBox value={d.city} onChangeText={set('city')} accessibilityLabel={w('city', lang)} maxLength={60} style={input} />
        {label('experience')}<TextBox value={d.experience} onChangeText={(v) => set('experience')(v.replace(/\D/g, '').slice(0, 2))} keyboardType="number-pad" accessibilityLabel={w('experience', lang)} style={input} />
        {label('speaks')}<View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{LANGUAGES.map((l) => choice(nameIn(l, lang), d.languages.includes(l.id), () => toggle(l.id), l.id))}</View>
        {label('phone')}<TextBox value={d.phone} onChangeText={set('phone')} keyboardType="phone-pad" accessibilityLabel={w('phone', lang)} maxLength={20} style={input} />
        {label('registration')}<TextBox value={d.registration} onChangeText={set('registration')} accessibilityLabel={w('registration', lang)} maxLength={40} autoCapitalize="characters" style={input} />
        <Pressable onPress={() => setD((x) => ({ ...x, consent: !x.consent }))} accessibilityRole="checkbox" accessibilityState={{ checked: d.consent }} aria-checked={d.consent} accessibilityLabel={w('consent', lang)} style={{ minHeight: MIN_TOUCH, marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 28, height: 28, borderRadius: radius.chip, borderWidth: 2, borderColor: t.icon, backgroundColor: d.consent ? t.icon : 'transparent' }} />
          <Text style={[typo('small', w('consent', lang)), { color: t.ink, flex: 1 }]}>{w('consent', lang)}</Text>
        </Pressable>
        {problem ? <Text accessibilityLiveRegion="polite" style={[typo('small', w(problem, lang)), { color: t.ink, marginTop: 8 }]}>{w(problem, lang)}</Text> : null}
        {state === 'failed' ? <Text accessibilityLiveRegion="polite" style={[typo('small', w('sendFailed', lang)), { color: t.ink, marginTop: 8 }]}>{w('sendFailed', lang)}</Text> : null}
        <View style={{ marginTop: 16 }}><Button title={state === 'sending' ? w('sending', lang) : w('send', lang)} onPress={submit} disabled={state === 'sending'} /></View>
      </ScrollView>
    </Screen>
  );
}
