// My entry in Punjabi and Sikh Professionals (feat_professionals): what was sent from this phone, where it stands, and Change and
// Remove. There is no account: the phone keeps the key the server gave (src/professionals/mine.ts), as My posts does in Kirat.
import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { Stack, router, useFocusEffect } from 'expo-router';
import { Button, Card, Row, Screen, typo, useTheme } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptyOffline, EmptySaved } from '@/art';
import { API_URL, useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { HomeButton } from '@/page/WayOn';
import { parseMineReply, w, type Lang, type MineEntry, type MineItem } from '@/professionals/logic';
import { dropMine, loadMine } from '@/professionals/mine';

export default function MyProfessionalEntry() {
  const t = useTheme();
  const { on } = useContent();
  const lang = (useAppLang() as Lang) || 'en';
  const [kept, setKept] = useState<MineEntry[]>([]);
  const [items, setItems] = useState<MineItem[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [why, setWhy] = useState('mineFailed');
  const [asking, setAsking] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const enabled = on('professionals') && !!API_URL;
  const keyNote = on('feedback') ? 'mineKey' : 'mineKeyOnly';

  const load = useCallback(async () => {
    setState('loading'); setAsking('');
    const mine = await loadMine();
    setKept(mine);
    if (!mine.length) { setItems([]); setState('ready'); return; }
    try {
      const r = await fetch(`${API_URL}/api/professionals/mine`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ entries: mine.map(({ id, key }) => ({ id, key })) }) });
      if (!r.ok) { setWhy(r.status === 429 ? 'later' : 'mineFailed'); setState('failed'); return; }
      setItems(parseMineReply(await r.json())); setState('ready');
    } catch { setWhy('mineFailed'); setState('failed'); }
  }, []);
  // Read again each time the screen is shown, so a change made in the form shows here at once.
  useFocusEffect(useCallback(() => { if (enabled) load(); }, [enabled, load]));

  const title = <Stack.Screen options={{ title: w('mine', lang) }} />;
  if (!on('professionals')) return <Screen grid>{title}<StateNote art={EmptyOffline} body={w('off', lang)}><HomeButton /></StateNote></Screen>;
  if (!API_URL) return <Screen grid>{title}<StateNote art={EmptyOffline} body={w('noServer', lang)}><HomeButton /></StateNote></Screen>;
  if (state === 'loading') return <Screen grid>{title}<StateNote kind="loading" body="" /></Screen>;
  if (state === 'failed') return <Screen grid>{title}<StateNote kind="error" art={EmptyOffline} body={w(why, lang)} action={w('retry', lang)} onAction={load} /></Screen>;
  if (!kept.length) return <Screen grid>{title}<StateNote art={EmptySaved} body={note ? w(note, lang) : w('mineEmpty', lang)} action={w('list', lang)} onAction={() => router.replace('/professionals/register' as never)} /></Screen>;

  const forget = async (id: string) => { setKept(await dropMine(id).catch(() => kept.filter((x) => x.id !== id))); };
  const remove = async (e: MineEntry) => {
    setBusy(true); setNote('');
    try {
      const r = await fetch(`${API_URL}/api/professionals/${encodeURIComponent(e.id)}/delete`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: e.key }) });
      if (r.ok || r.status === 404) { await forget(e.id); setNote('removed'); } else setNote(r.status === 429 ? 'later' : 'removeFailed'); // 404: it is gone already
    } catch { setNote('removeFailed'); }
    setBusy(false); setAsking('');
  };
  return (
    <Screen grid>
      {title}
      <Text style={[typo('body', w('mineIntro', lang)), { color: t.sub }]}>{w('mineIntro', lang)}</Text>
      {note ? <Text accessibilityLiveRegion="polite" style={[typo('body', w(note, lang)), { color: t.ink, marginTop: 12 }]}>{w(note, lang)}</Text> : null}
      {kept.map((e) => {
        const it = items.find((x) => x.id === e.id), s = it ? it.state : 'gone';
        const name = it?.entry?.name || e.name;
        return (
          <Card key={e.id} style={{ marginTop: 12 }}>
            <Text style={[typo('bodyStrong', name), { color: t.ink }]}>{name}</Text>
            {it?.entry ? <Text style={[typo('small', it.entry.city), { color: t.sub, marginTop: 4 }]}>{it.entry.city} · {it.entry.phone}</Text> : null}
            <Text style={[typo('small', w(s, lang)), { color: t.ink, marginTop: 6 }]}>{w(s, lang)}</Text>
            {asking === e.id ? (
              <View style={{ marginTop: 12 }}>
                <Text accessibilityLiveRegion="polite" style={[typo('body', w('removeAsk', lang)), { color: t.ink, marginBottom: 8 }]}>{w('removeAsk', lang)}</Text>
                <Row>
                  <Button title={busy ? w('sending', lang) : w('removeYes', lang)} icon="trash-outline" onPress={() => remove(e)} disabled={busy} />
                  <Button title={w('cancel', lang)} tone="ghost" onPress={() => setAsking('')} disabled={busy} />
                </Row>
              </View>
            ) : s === 'gone' ? (
              <Row style={{ marginTop: 12 }}><Button title={w('forget', lang)} tone="ghost" onPress={() => forget(e.id)} /></Row>
            ) : (
              <Row style={{ marginTop: 12 }}>
                <Button title={w('change', lang)} tone="ghost" icon="create-outline" onPress={() => router.push({ pathname: '/professionals/register', params: { edit: e.id } } as never)} />
                <Button title={w('remove', lang)} tone="ghost" icon="trash-outline" onPress={() => { setNote(''); setAsking(e.id); }} />
              </Row>
            )}
          </Card>
        );
      })}
      <Text style={[typo('small', w(keyNote, lang)), { color: t.sub, marginTop: 20 }]}>{w(keyNote, lang)}</Text>
    </Screen>
  );
}
