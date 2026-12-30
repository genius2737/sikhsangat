// Punjabi and Sikh Professionals (feat_professionals): search by profession and city. The server shows only entries an admin has
// approved. A phone number is read only when the person asks for one entry (the list never holds it). Words: src/professionals/logic.ts.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as Clipboard from 'expo-clipboard';
import { ScrollView, Text, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { Button, Card, Cols, Pill, Row, Screen, typo, useTheme } from '@/ui';
import { Dropdown } from '@/dropdown/Dropdown';
import { needsDropdown } from '@/dropdown/logic';
import { SearchField, StateNote } from '@/page/parts';
import { EmptyOffline } from '@/art';
import { API_URL, useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { HomeButton } from '@/page/WayOn';
import { LANGUAGES, listPath, nameIn, parseList, w, type City, type Lang, type Person, type Profession } from '@/professionals/logic';

// One filter: a row of chips, or the drop-down when the choices are many (docs/DESIGN-RULES.md).
function Choose({ label, value, all, choices, onChange }: { label: string; value: string; all: string; choices: { value: string; label: string }[]; onChange: (v: string) => void }) {
  const list = [{ value: '', label: all }, ...choices];
  if (needsDropdown(list.length)) return <Dropdown style={{ marginBottom: 12 }} label={label} value={value} choices={list} onChange={onChange} />;
  return <Row gap={8} style={{ marginBottom: 12 }}>{list.map((c) => <Pill key={c.value} label={c.label} active={value === c.value} onPress={() => onChange(c.value)} accessibilityLabel={`${label}: ${c.label}`} />)}</Row>;
}

function PersonCard({ p, lang, professions }: { p: Person; lang: Lang; professions: Profession[] }) {
  const t = useTheme();
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [problem, setProblem] = useState('');
  const prof = professions.find((x) => x.id === p.profession);
  const showPhone = async () => {
    setBusy(true); setProblem('');
    try {
      const r = await fetch(`${API_URL}/api/professionals/${encodeURIComponent(p.id)}`);
      if (r.ok) setPhone(String((await r.json()).phone || '')); else setProblem(r.status === 404 ? 'phoneGone' : r.status === 429 ? 'later' : 'phoneFailed');
    } catch { setProblem('phoneFailed'); }
    setBusy(false);
  };
  const langs = p.languages.map((id) => { const l = LANGUAGES.find((x) => x.id === id); return l ? nameIn(l, lang) : id; }).join(', ');
  return (
    <Card style={{ marginTop: 12 }} accessibilityLabel={`${p.name}. ${prof ? nameIn(prof, lang) : ''}. ${p.city}`}>
      <Text style={[typo('heading', p.name), { color: t.ink }]}>{p.name}</Text>
      <Text style={[typo('label', prof ? nameIn(prof, lang) : p.profession), { color: t.icon, marginTop: 2 }]}>{prof ? nameIn(prof, lang) : p.profession}</Text>
      <Text style={[typo('small', p.city), { color: t.sub, marginTop: 4 }]}>{p.city} · <Text style={typo('small', w('years', lang))}>{p.experience} {w(p.experience === 1 ? 'oneYear' : 'years', lang)}</Text></Text>
      {langs ? <Text style={[typo('small', langs), { color: t.sub, marginTop: 2 }]}>{w('speaks', lang)}: {langs}</Text> : null}
      <View style={{ marginTop: 10 }}>
        {phone ? <><Text selectable style={[typo('bodyStrong', phone), { color: t.ink, marginBottom: 8 }]}>{phone}</Text><Button title={copied ? w('copied', lang) : w('copy', lang)} tone="ghost" icon="copy-outline" onPress={async () => { try { await Clipboard.setStringAsync(phone); setCopied(true); } catch { setProblem('copyFailed'); } }} /></> : <Button title={busy ? w('sending', lang) : w('showPhone', lang)} onPress={showPhone} disabled={busy} />}
        {problem ? <Text accessibilityLiveRegion="polite" style={[typo('small', w(problem, lang)), { color: t.ink, marginTop: 8 }]}>{w(problem, lang)}</Text> : null}
      </View>
    </Card>
  );
}

export default function Professionals() {
  const t = useTheme();
  const { on } = useContent();
  const lang = (useAppLang() as Lang) || 'en';
  const [professions, setProfessions] = useState<Profession[]>([]);
  const [profession, setProfession] = useState('');
  const [city, setCity] = useState('');
  const [q, setQ] = useState('');
  const [state, setState] = useState<'loading' | 'ok' | 'failed'>('loading');
  const [items, setItems] = useState<Person[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [total, setTotal] = useState(0);
  const [more, setMore] = useState<'idle' | 'loading' | 'failed'>('idle');
  const asked = useRef(0); // the newest question; a slow older answer is dropped
  const title = <Stack.Screen options={{ title: w('title', lang) }} />;

  const loadProfessions = useCallback(() => { if (API_URL) fetch(`${API_URL}/api/professionals`).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && Array.isArray(j.professions)) setProfessions(j.professions); }).catch(() => {}); }, []);
  useEffect(loadProfessions, [loadProfessions]);
  const load = useCallback(async () => {
    const mine = ++asked.current;
    setState('loading'); setMore('idle');
    try {
      const r = await fetch(`${API_URL}${listPath({ profession, city, q })}`);
      const v = r.ok ? parseList(await r.json()) : null;
      if (mine !== asked.current) return;
      if (!v) { setState('failed'); return; }
      setItems(v.items); setCities(v.cities); setTotal(v.total); setState('ok');
    } catch { if (mine === asked.current) setState('failed'); }
  }, [profession, city, q]);
  const loadMore = async () => {
    const mine = asked.current;
    setMore('loading');
    try {
      const r = await fetch(`${API_URL}${listPath({ profession, city, q, offset: items.length })}`);
      const v = r.ok ? parseList(await r.json()) : null;
      if (mine !== asked.current) return;
      if (!v) { setMore('failed'); return; }
      setItems((old) => [...old, ...v.items.filter((p) => !old.some((o) => o.id === p.id))]);
      setTotal(v.items.length ? v.total : 0); // nothing more came: the list became shorter meanwhile
      setMore('idle');
    } catch { if (mine === asked.current) setMore('failed'); }
  };
  useEffect(() => { if (API_URL && on('professionals')) { const id = setTimeout(load, q ? 350 : 0); return () => clearTimeout(id); } return undefined; }, [load, on, q]);

  if (!on('professionals')) return <Screen grid>{title}<StateNote art={EmptyOffline} body={w('off', lang)}><HomeButton /></StateNote></Screen>;
  if (!API_URL) return <Screen grid>{title}<StateNote art={EmptyOffline} body={w('noServer', lang)}><HomeButton /></StateNote></Screen>;
  const filtered = !!(q.trim() || profession || city);
  return (
    <Screen grid>
      {title}
      <ScrollView contentContainerStyle={{ paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
        <Text style={[typo('body', w('intro', lang)), { color: t.sub, marginBottom: 12 }]}>{w('intro', lang)}</Text>
        <SearchField value={q} onChangeText={setQ} placeholder={w('search', lang)} accessibilityLabel={w('search', lang)} maxLength={80} style={{ marginBottom: 12 }} />
        <Choose label={w('profession', lang)} value={profession} all={w('anyProfession', lang)} choices={professions.map((p) => ({ value: p.id, label: nameIn(p, lang) }))} onChange={(v) => { setProfession(v); setCity(''); }} />
        {cities.length ? <Choose label={w('city', lang)} value={city} all={w('anyCity', lang)} choices={cities.map((c) => ({ value: c.name, label: `${c.name} (${c.count})` }))} onChange={setCity} /> : null}
        {state === 'loading' ? <StateNote kind="loading" /> : state === 'failed' ? <StateNote kind="error" art={EmptyOffline} body={w('failed', lang)} action={w('retry', lang)} onAction={() => { loadProfessions(); load(); }} /> :
          items.length ? <>
            <Cols gap={12}>
            {items.map((p) => <PersonCard key={p.id} p={p} lang={lang} professions={professions} />)}
            </Cols>
            {more === 'failed' ? <Text accessibilityLiveRegion="polite" style={[typo('small', w('moreFailed', lang)), { color: t.ink, marginTop: 12 }]}>{w('moreFailed', lang)}</Text> : null}
            {items.length < total ? <View style={{ marginTop: 16 }}><Button title={w('more', lang)} tone="ghost" disabled={more === 'loading'} onPress={loadMore} /></View> : null}
          </> : (
            <View style={{ marginTop: 20 }}>
              <Text style={[typo('body', w(filtered ? 'noneFound' : 'none', lang)), { color: t.sub }]}>{w(filtered ? 'noneFound' : 'none', lang)}</Text>
              {filtered ? <View style={{ marginTop: 12 }}><Button title={w('clear', lang)} tone="ghost" onPress={() => { setQ(''); setProfession(''); setCity(''); }} /></View> : null}
            </View>
          )}
        <Text style={[typo('small', w('check', lang)), { color: t.sub, marginTop: 20 }]}>{w('check', lang)}</Text>
        <View style={{ marginTop: 20 }}><Button title={w('list', lang)} tone={items.length ? 'ghost' : 'primary'} onPress={() => router.push('/professionals/register' as never)} /></View>
        <View style={{ marginTop: 12 }}><Button title={w('mine', lang)} tone="ghost" icon="list-outline" onPress={() => router.push('/professionals/mine' as never)} /></View>
      </ScrollView>
    </Screen>
  );
}
