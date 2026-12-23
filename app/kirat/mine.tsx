import React, { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Stack, router, useFocusEffect } from 'expo-router';
import { Button, Card, P, Row, Screen, type, typo, useTheme } from '@/ui';
import { EmptyOffline, EmptySaved } from '@/art';
import { StateNote } from '@/page/parts';
import { API_URL, useContent } from '@/content';
import { TEXT, kindLabel, ownerFailText, parseMineReply, stateText, typeLabel, type MineEntry, type MineItem } from '@/kirat/logic';
import { dropMine, loadMine } from '@/kirat/mine';
import { HomeButton } from '@/page/WayOn';

// My posts (feat_kirat): the posts sent from this phone, where each stands, and Change and Delete for each. There is no
// account: the phone keeps the owner key the server gave for each post (src/kirat/mine.ts), and sends it back only here.
export default function KiratMine() {
  const t = useTheme();
  const { on } = useContent();
  const [entries, setEntries] = useState<MineEntry[]>([]);
  const [items, setItems] = useState<MineItem[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [failText, setFailText] = useState<string>(TEXT.mineFailed);
  const [asking, setAsking] = useState(''); // the id whose Delete is waiting for Yes
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState<{ id: string; msg: string } | null>(null);
  const enabled = on('kirat') && !!API_URL;

  const load = useCallback(async () => {
    setState('loading');
    const kept = await loadMine();
    setEntries(kept);
    if (!kept.length) { setItems([]); setState('ready'); return; }
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch(`${API_URL}/api/kirat/mine`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal, body: JSON.stringify({ posts: kept.map((e) => ({ id: e.id, key: e.key })) }) });
      if (!r.ok) { setFailText(ownerFailText(r.status, TEXT.mineFailed)); setState('failed'); return; }
      setItems(parseMineReply(await r.json(), kept.map((e) => e.id)));
      setState('ready');
    } catch { setFailText(TEXT.mineFailed); setState('failed'); } finally { clearTimeout(timer); }
  }, []);
  // Loaded again each time the screen is shown, so a change made in the form shows here at once.
  useFocusEffect(useCallback(() => { if (enabled) load(); }, [enabled, load]));
  useEffect(() => { setAsking(''); }, [items]);

  const title = <Stack.Screen options={{ title: TEXT.mine }} />;
  if (!on('kirat')) return <Screen>{title}<StateNote art={EmptyOffline} body={TEXT.off}><HomeButton /></StateNote></Screen>;
  if (!API_URL) return <Screen>{title}<StateNote art={EmptyOffline} body={TEXT.noServer}><HomeButton /></StateNote></Screen>;
  if (state === 'loading') return <Screen>{title}<StateNote kind="loading" body={TEXT.mineLoading} /></Screen>;
  if (state === 'failed') return <Screen>{title}<StateNote kind="error" art={EmptyOffline} body={failText} action={TEXT.retry} onAction={load} /></Screen>;
  if (!entries.length) {
    return (
      <Screen>
        {title}
        <StateNote art={EmptySaved} title={TEXT.mine} body={TEXT.mineEmpty} action={TEXT.post} onAction={() => router.replace('/kirat/post' as never)} />
      </Screen>
    );
  }

  const forget = async (id: string) => { const next = await dropMine(id).catch(() => entries); setEntries(next); setItems((old) => old.filter((x) => x.id !== id)); };
  const remove = async (e: MineEntry) => {
    setBusy(e.id); setNote(null);
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch(`${API_URL}/api/kirat/posts/${encodeURIComponent(e.id)}/delete`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal, body: JSON.stringify({ key: e.key }) });
      // 404: it is not there (already deleted, or ended long ago): either way it is gone, so it leaves the list too.
      if (r.ok || r.status === 404) { await forget(e.id); setNote({ id: '', msg: TEXT.deleted }); }
      else setNote({ id: e.id, msg: ownerFailText(r.status, TEXT.deleteFailed) });
    } catch { setNote({ id: e.id, msg: TEXT.deleteFailed }); } finally { clearTimeout(timer); setBusy(''); setAsking(''); }
  };

  return (
    <Screen>
      {title}
      <P muted>{TEXT.mineIntro}</P>
      {note && !note.id ? <Text accessibilityLiveRegion="polite" style={[type.body, { color: t.ink, marginTop: 12 }]}>{note.msg}</Text> : null}
      {entries.map((e) => {
        const it = items.find((x) => x.id === e.id);
        const s = it ? it.state : 'gone';
        const shown = it?.post?.title || e.title;
        return (
          <Card key={e.id} style={{ marginTop: 12 }}>
            <Text style={[type.overline, { color: t.icon }]}>{((it?.post ? kindLabel(it.post) : '') || typeLabel(e.type) || TEXT.title).toUpperCase()}</Text>
            <Text style={[typo('bodyStrong', shown), { color: t.ink, marginTop: 4 }]}>{shown}</Text>
            <Text style={[type.label, { color: s === 'public' ? t.ink : t.sub, marginTop: 6 }]}>{stateText(s)}</Text>
            <Text style={[type.small, { color: t.sub, marginTop: 2 }]}>{TEXT.mineStateNote[s]}</Text>
            {asking === e.id ? (
              <View style={{ marginTop: 12 }}>
                <Text accessibilityLiveRegion="polite" style={[type.body, { color: t.ink, marginBottom: 8 }]}>{TEXT.deleteAsk}</Text>
                <Row>
                  <Button title={busy === e.id ? TEXT.deleting : TEXT.deleteYes} icon="trash-outline" onPress={() => remove(e)} disabled={busy === e.id} />
                  <Button title={TEXT.cancel} tone="ghost" onPress={() => setAsking('')} disabled={busy === e.id} />
                </Row>
              </View>
            ) : (
              <Row style={{ marginTop: 12 }}>
                {s === 'public' ? <Button title={TEXT.open} tone="ghost" onPress={() => router.push({ pathname: '/kirat/[id]', params: { id: e.id } } as never)} /> : null}
                {s !== 'gone' ? <Button title={TEXT.change} tone="ghost" icon="create-outline" onPress={() => router.push({ pathname: '/kirat/post', params: { edit: e.id } } as never)} /> : null}
                {s !== 'gone' ? <Button title={TEXT.delete} tone="ghost" icon="trash-outline" onPress={() => { setNote(null); setAsking(e.id); }} /> : <Button title={TEXT.remove} tone="ghost" onPress={() => forget(e.id)} />}
              </Row>
            )}
            {note && note.id === e.id ? <Text accessibilityLiveRegion="polite" style={[type.small, { color: t.danger, marginTop: 8 }]}>{note.msg}</Text> : null}
          </Card>
        );
      })}
      <Text style={[type.small, { color: t.sub, marginTop: 20 }]}>{TEXT.mineKeyNote}</Text>
    </Screen>
  );
}
