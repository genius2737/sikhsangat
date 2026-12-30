import React, { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Stack, router, useFocusEffect } from 'expo-router';
import { Button, Card, P, Row, Screen, type, typo, useTheme } from '@/ui';
import { EmptyOffline, EmptySaved } from '@/art';
import { StateNote } from '@/page/parts';
import { API_URL, useContent } from '@/content';
import { TEXT as EN, kindLabel, ownerFailText, parseMineReply, stateText, typeLabel, type MineEntry, type MineItem } from '@/kirat/logic';
import { dropMine, loadMine } from '@/kirat/mine';
import { HomeButton } from '@/page/WayOn';
import { useHeaderTitle, useSaid, useWords } from '@/chrome/useChrome';

// My posts (feat_kirat): the posts sent from this phone, where each stands, and Change and Delete for each. There is no
// account: the phone keeps the owner key the server gave for each post (src/kirat/mine.ts), and sends it back only here.
export default function KiratMine() {
  const t = useTheme();
  const { on } = useContent();
  const TEXT = useWords(EN);
  const say = useSaid();
  const tr = useHeaderTitle();
  const [entries, setEntries] = useState<MineEntry[]>([]);
  const [items, setItems] = useState<MineItem[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [failText, setFailText] = useState<string>(EN.mineFailed) /* English; say() turns it where it is shown */;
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
      if (!r.ok) { setFailText(ownerFailText(r.status, EN.mineFailed)); setState('failed'); return; }
      setItems(parseMineReply(await r.json(), kept.map((e) => e.id)));
      setState('ready');
    } catch { setFailText(EN.mineFailed); setState('failed'); } finally { clearTimeout(timer); }
  }, []);
  // Loaded again each time the screen is shown, so a change made in the form shows here at once.
  useFocusEffect(useCallback(() => { if (enabled) load(); }, [enabled, load]));
  useEffect(() => { setAsking(''); }, [items]);

  const title = <Stack.Screen options={{ title: tr(EN.mine) }} />;
  if (!on('kirat')) return <Screen grid>{title}<StateNote art={EmptyOffline} body={TEXT.off}><HomeButton /></StateNote></Screen>;
  if (!API_URL) return <Screen grid>{title}<StateNote art={EmptyOffline} body={TEXT.noServer}><HomeButton /></StateNote></Screen>;
  if (state === 'loading') return <Screen grid>{title}<StateNote kind="loading" body={TEXT.mineLoading} /></Screen>;
  if (state === 'failed') return <Screen grid>{title}<StateNote kind="error" art={EmptyOffline} body={say(failText)} action={TEXT.retry} onAction={load} /></Screen>;
  if (!entries.length) {
    return (
      <Screen grid>
        {title}
        <StateNote art={EmptySaved} body={note ? say(note.msg) : TEXT.mineEmpty} action={TEXT.post} onAction={() => router.replace('/kirat/post' as never)} />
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
      if (r.ok || r.status === 404) { await forget(e.id); setNote({ id: '', msg: EN.deleted }); }
      else setNote({ id: e.id, msg: ownerFailText(r.status, EN.deleteFailed) });
    } catch { setNote({ id: e.id, msg: EN.deleteFailed }); } finally { clearTimeout(timer); setBusy(''); setAsking(''); }
  };

  return (
    <Screen grid>
      {title}
      <P muted>{TEXT.mineIntro}</P>
      {note && !note.id ? <Text accessibilityLiveRegion="polite" style={[typo('body', say(note.msg)), { color: t.ink, marginTop: 12 }]}>{say(note.msg)}</Text> : null}
      {entries.map((e) => {
        const it = items.find((x) => x.id === e.id);
        const s = it ? it.state : 'gone';
        const shown = it?.post?.title || e.title;
        const kind = (it?.post ? kindLabel(it.post, say) : '') || say(typeLabel(e.type)) || TEXT.title;
        return (
          <Card key={e.id} style={{ marginTop: 12 }}>
            <Text style={[typo('overline', kind), { color: t.icon }]}>{kind.toUpperCase()}</Text>
            <Text style={[typo('bodyStrong', shown), { color: t.ink, marginTop: 4 }]}>{shown}</Text>
            <Text style={[typo('label', say(stateText(s))), { color: s === 'public' ? t.ink : t.sub, marginTop: 6 }]}>{say(stateText(s))}</Text>
            <Text style={[typo('small', TEXT.mineStateNote[s]), { color: t.sub, marginTop: 2 }]}>{TEXT.mineStateNote[s]}</Text>
            {asking === e.id ? (
              <View style={{ marginTop: 12 }}>
                <Text accessibilityLiveRegion="polite" style={[typo('body', TEXT.deleteAsk), { color: t.ink, marginBottom: 8 }]}>{TEXT.deleteAsk}</Text>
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
            {note && note.id === e.id ? <Text accessibilityLiveRegion="polite" style={[typo('small', say(note.msg)), { color: t.danger, marginTop: 8 }]}>{say(note.msg)}</Text> : null}
          </Card>
        );
      })}
      <Text style={[typo('small', TEXT.mineKeyNote), { color: t.sub, marginTop: 20 }]}>{TEXT.mineKeyNote}</Text>
    </Screen>
  );
}
