// Punjabi and Sikh Professionals: the form to list yourself (feat_professionals). Sent as pending; the server shows nothing until an
// admin approves it, and checks everything again. The registration number is kept for the admin and never shown to the public.
// With ?edit=<id> it changes an entry sent from this phone (app/professionals/mine.tsx), which then waits for approval again.
import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { TextBox } from '@/keyboard/Keyboard';
import { Button, MIN_TOUCH, Pill, Screen, radius, type, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { Dropdown } from '@/dropdown/Dropdown';
import { StateNote } from '@/page/parts';
import { EmptyOffline } from '@/art';
import { API_URL, useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { HomeButton } from '@/page/WayOn';
import { LANGUAGES, draftOf, draftProblem, emptyDraft, failKey, missing, nameIn, parseMineReply, payload, w, type Draft, type Lang, type MineEntry, type Profession } from '@/professionals/logic';
import { keepMine, loadMine } from '@/professionals/mine';

export default function RegisterProfessional() {
  const t = useTheme();
  const { on } = useContent();
  const lang = (useAppLang() as Lang) || 'en';
  const editId = String(useLocalSearchParams<{ edit?: string }>().edit || '');
  const [professions, setProfessions] = useState<Profession[]>([]);
  const [d, setD] = useState<Draft>(emptyDraft);
  const [own, setOwn] = useState<MineEntry | null>(null);
  const [ready, setReady] = useState<'loading' | 'ready' | 'failed' | 'gone'>('loading');
  const [state, setState] = useState<'edit' | 'sending' | 'sent'>('edit');
  const [problem, setProblem] = useState('');
  const [keyLost, setKeyLost] = useState(false);
  const title = <Stack.Screen options={{ title: w(editId ? 'changeTitle' : 'registerTitle', lang) }} />;
  const enabled = on('professionals') && !!API_URL;
  // The professions to choose from come from the server: without them nothing can be sent, so the form waits for them.
  const load = useCallback(async () => {
    setReady('loading');
    try {
      const r = await fetch(`${API_URL}/api/professionals`), j = r.ok ? await r.json() : null;
      if (!j || !Array.isArray(j.professions) || !j.professions.length) { setReady('failed'); return; }
      setProfessions(j.professions);
      if (editId) {
        const e = (await loadMine()).find((x) => x.id === editId);
        if (!e) { setReady('gone'); return; }
        const m = await fetch(`${API_URL}/api/professionals/mine`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ entries: [{ id: e.id, key: e.key }] }) });
        if (!m.ok) { setReady('failed'); return; }
        const [it] = parseMineReply(await m.json());
        if (!it || !it.entry) { setReady('gone'); return; }
        setOwn(e); setD(draftOf(it.entry));
      }
      setReady('ready');
    } catch { setReady('failed'); }
  }, [editId]);
  useEffect(() => { if (enabled) load(); }, [enabled, load]);
  if (!on('professionals')) return <Screen>{title}<StateNote art={EmptyOffline} body={w('off', lang)}><HomeButton /></StateNote></Screen>;
  if (!API_URL) return <Screen>{title}<StateNote art={EmptyOffline} body={w('noServer', lang)}><HomeButton /></StateNote></Screen>;
  if (ready === 'loading') return <Screen>{title}<StateNote kind="loading" body="" /></Screen>;
  if (ready === 'failed') return <Screen>{title}<StateNote kind="error" art={EmptyOffline} body={w(editId ? 'mineFailed' : 'failed', lang)} action={w('retry', lang)} onAction={load} /></Screen>;
  if (ready === 'gone') return <Screen>{title}<StateNote art={EmptyOffline} body={w('gone', lang)} action={w('title', lang)} onAction={() => router.replace('/professionals' as never)} /></Screen>;
  if (state === 'sent') return <Screen>{title}<StateNote body={`${w(editId ? 'changed' : 'thanks', lang)}${keyLost ? ' ' + w(on('feedback') ? 'keyLost' : 'keyLostOnly', lang) : ''}`} action={w(keyLost ? 'title' : 'mine', lang)} onAction={() => router.replace((keyLost ? '/professionals' : '/professionals/mine') as never)} /></Screen>;
  const set = (k: keyof Draft) => (v: string) => setD((x) => ({ ...x, [k]: v }));
  const input = { ...type.body, minHeight: MIN_TOUCH, backgroundColor: t.card, borderWidth: 1, borderColor: t.line, borderRadius: radius.field, paddingHorizontal: 14, color: t.ink } as const;
  const label = (k: string) => <Text style={[typo('label', w(k, lang)), { color: t.ink, marginTop: 16, marginBottom: 6 }]}>{w(k, lang)}</Text>;
  // After a Send that did not go, every box still empty says so where it is.
  const empty = problem === 'needAll' || problem === 'needExperience' || problem === 'needPhone' ? missing(d) : [];
  const fill = (k: keyof Draft) => (empty.includes(k) ? <Text accessibilityLiveRegion="polite" style={[typo('small', w('fillThis', lang)), { color: t.danger, marginTop: 6 }]}>{w('fillThis', lang)}</Text> : null);
  const toggle = (id: string) => setD((x) => ({ ...x, languages: x.languages.includes(id) ? x.languages.filter((l) => l !== id) : [...x.languages, id] }));
  const submit = async () => {
    const p = draftProblem(d); setProblem(p); if (p) return;
    setState('sending');
    try {
      const r = await fetch(`${API_URL}/api/professionals${own ? '/' + encodeURIComponent(own.id) : ''}`, { method: own ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...payload(d), ...(own ? { key: own.key } : {}) }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setProblem(r.status === 404 && own ? 'gone' : failKey(r.status, String(j.field || ''))); setState('edit'); return; }
      const e = own ? { ...own, name: d.name.trim() } : { id: String(j.id || ''), key: String(j.ownerKey || ''), name: d.name.trim() };
      const kept = await keepMine(e).catch(() => []);
      setKeyLost(!own && !kept.some((x) => x.id === e.id)); setState('sent');
    } catch { setProblem('sendFailed'); setState('edit'); }
  };
  const choice = (label: string, on_: boolean, onPress: () => void, key: string) => <Pill key={key} label={label} active={on_} onPress={onPress} />;
  return (
    <Screen>
      {title}
      <ScrollView contentContainerStyle={{ paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
        <Text style={[typo('body', w('registerIntro', lang)), { color: t.sub }]}>{w('registerIntro', lang)}</Text>
        {label('name')}<TextBox value={d.name} onChangeText={set('name')} accessibilityLabel={w('name', lang)} maxLength={80} style={input} />{fill('name')}
        {label('profession')}<Dropdown label={w('profession', lang)} value={d.profession || null} placeholder={d.profession ? undefined : w('choose', lang)} choices={professions.map((p) => ({ value: p.id, label: nameIn(p, lang) }))} onChange={(v) => setD((x) => ({ ...x, profession: v }))} />{fill('profession')}
        {label('city')}<TextBox value={d.city} onChangeText={set('city')} accessibilityLabel={w('city', lang)} maxLength={60} style={input} />{fill('city')}
        {label('experience')}<TextBox value={d.experience} onChangeText={(v) => set('experience')(v.replace(/\D/g, '').slice(0, 2))} keyboardType="number-pad" accessibilityLabel={w('experience', lang)} style={input} />{fill('experience')}
        {label('speaks')}<View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{LANGUAGES.map((l) => choice(nameIn(l, lang), d.languages.includes(l.id), () => toggle(l.id), l.id))}</View>{fill('languages')}
        {label('phone')}<TextBox value={d.phone} onChangeText={set('phone')} keyboardType="phone-pad" accessibilityLabel={w('phone', lang)} maxLength={20} style={input} />{fill('phone')}
        {label('registration')}<TextBox value={d.registration} onChangeText={set('registration')} accessibilityLabel={w('registration', lang)} maxLength={40} autoCapitalize="characters" style={input} />{fill('registration')}
        <Pressable onPress={() => setD((x) => ({ ...x, consent: !x.consent }))} accessibilityRole="checkbox" accessibilityState={{ checked: d.consent }} aria-checked={d.consent} accessibilityLabel={w('consent', lang)} style={{ minHeight: MIN_TOUCH, marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 28, height: 28, borderRadius: radius.chip, borderWidth: 2, borderColor: t.icon, backgroundColor: d.consent ? t.icon : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{d.consent ? <Icon name="checkmark" size={20} color={t.card} /> : null}</View>
          <Text style={[typo('small', w('consent', lang)), { color: t.ink, flex: 1 }]}>{w('consent', lang)}</Text>
        </Pressable>
        {problem ? <Text accessibilityLiveRegion="polite" style={[typo('small', w(problem, lang)), { color: t.ink, marginTop: 8 }]}>{w(problem, lang)}</Text> : null}
        <View style={{ marginTop: 16 }}><Button title={state === 'sending' ? w('sending', lang) : w('send', lang)} onPress={submit} disabled={state === 'sending'} /></View>
      </ScrollView>
    </Screen>
  );
}
