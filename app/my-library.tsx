// Settings > My private library (feat_local_library): the owner's own recordings from his PC, by ragi. Private: it asks for the
// dashboard password, keeps the sign-in only in memory (gone when the screen closes) and plays from the owner's server,
// where the routes answer nobody else (backend/locallibrary.js). Nothing is downloaded or saved on the phone.
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Button, MIN_TOUCH, P, radius, Screen, type, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { StateNote } from '@/page/parts';
import { TextBox } from '@/keyboard/Keyboard';
import { API_URL, useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { HomeButton } from '@/page/WayOn';
import { cleanView, TEXT as ENGLISH, toPlayerItem, tokenOf, type LocalRagi, type LocalView } from '@/locallibrary/logic';
import { useChrome, useWords } from '@/chrome/useChrome';

type State = 'out' | 'busy' | 'ready' | 'offline' | 'off' | 'error';
const TIMEOUT_MS = 15000;

async function ask(path: string, init: { method?: string; token?: string; body?: unknown }): Promise<{ status: number; json: unknown }> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(`${API_URL}${path}`, {
      method: init.method || 'GET', signal: ctl.signal,
      headers: { 'Content-Type': 'application/json', ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}) },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
    return { status: r.status, json: await r.json().catch(() => ({})) };
  } finally { clearTimeout(timer); }
}

export default function MyLibrary() {
  const ct = useChrome();
  const TEXT = useWords(ENGLISH); // in the app language (src/chrome/pageStrings.ts)
  const th = useTheme();
  const { on } = useContent();
  const { playList, item: current, toggle } = useListen();
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [view, setView] = useState<LocalView | null>(null);
  const [state, setState] = useState<State>('out');
  const [note, setNote] = useState('');
  const [open, setOpen] = useState('');

  const load = useCallback(async (tok: string) => {
    setState('busy'); setNote('');
    try {
      const r = await ask('/api/admin/local-library', { token: tok });
      if (r.status === 401) { setToken(''); setView(null); setState('out'); setNote(TEXT.expired); return; }
      if (r.status === 404) { setState('off'); return; }
      const v = r.status === 200 ? cleanView(r.json) : null;
      if (!v) { setState('error'); setNote(TEXT.offline); return; }
      setView(v); setState('ready');
    } catch { setState('offline'); setNote(TEXT.offline); }
  }, []);

  const signIn = async () => {
    if (!password) return;
    setState('busy'); setNote('');
    try {
      const r = await ask('/api/admin/login', { method: 'POST', body: { password } });
      const tok = r.status === 200 ? tokenOf(r.json) : '';
      if (!tok) { setState('out'); setNote(r.status === 401 || r.status === 200 ? TEXT.wrongPassword : String((r.json as { error?: string })?.error || TEXT.offline)); return; }
      setPassword(''); setToken(tok);
      await load(tok);
    } catch { setState('offline'); setNote(TEXT.offline); }
  };
  const signOut = () => { setToken(''); setView(null); setPassword(''); setOpen(''); setNote(''); setState('out'); };

  // A tap plays the recording and queues the rest of that ragi's list after it.
  const play = (g: LocalRagi, i: number) => {
    const items = g.items.map((x) => toPlayerItem(x, API_URL || '', token)).filter((x) => x.url);
    const at = items.findIndex((x) => x.id === g.items[i].id);
    if (at < 0) return;
    if (current && current.key === items[at].key) toggle(); else playList(items, at, { collection: 'kirtan' });
  };

  const head = <Stack.Screen options={{ title: TEXT.title }} />;
  if (!on('local_library') || state === 'off') return <Screen>{head}<StateNote body={TEXT.off}><HomeButton /></StateNote></Screen>;
  if (!API_URL) return <Screen>{head}<StateNote body={TEXT.noServer}><HomeButton /></StateNote></Screen>;

  return (
    <Screen>
      {head}
      <P style={{ marginBottom: 12 }}>{TEXT.intro}</P>
      {note ? <Text accessibilityLiveRegion="polite" selectable style={[typo('body', note), { color: th.ink, backgroundColor: th.sand, borderRadius: radius.card, padding: 12, marginBottom: 12 }]}>{note}</Text> : null}
      {!token ? (
        <View>
          <Text style={[typo('label', TEXT.password), { color: th.ink, marginBottom: 6 }]}>{TEXT.password}</Text>
          <TextBox value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoCorrect={false} maxLength={200}
            accessibilityLabel={TEXT.password} returnKeyType="go" onSubmitEditing={signIn}
            style={[type.body, { color: th.ink, minHeight: MIN_TOUCH, borderWidth: 1, borderColor: th.line, borderRadius: radius.chip, backgroundColor: th.card, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 12 }]} />
          <Button title={state === 'busy' ? TEXT.signingIn : TEXT.signIn} onPress={signIn} disabled={state === 'busy' || !password} />
        </View>
      ) : null}
      {token && state === 'busy' ? <ActivityIndicator accessibilityLabel={TEXT.signingIn} color={th.sub} style={{ marginVertical: 24 }} /> : null}
      {token && (state === 'offline' || state === 'error') ? <Button title={TEXT.retry} tone="ghost" onPress={() => load(token)} /> : null}
      {token && state === 'ready' && view ? (
        <View>
          {view.total === 0 ? <P muted>{TEXT.none}</P> : (
            <P muted style={{ marginBottom: 8 }}>{`${view.total.toLocaleString()} ${view.total === 1 ? TEXT.recording : TEXT.recordings}`}</P>
          )}
          {view.ragis.map((g) => (
            <View key={g.name}>
              <Pressable onPress={() => setOpen(open === g.name ? '' : g.name)} accessibilityRole="button" accessibilityState={{ expanded: open === g.name }} aria-expanded={open === g.name}
                accessibilityLabel={`${g.name}. ${g.count} ${g.count === 1 ? TEXT.recording : TEXT.recordings}`}
                style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 6, paddingVertical: 10, backgroundColor: pressed ? th.sand : 'transparent' })}>
                <Text style={[typo('bodyStrong', g.name), { color: th.ink, flex: 1 }]}>{g.name}</Text>
                <Text style={[type.small, { color: th.sub }]}>{g.count.toLocaleString()}</Text>
                <Icon name={open === g.name ? 'chevron-down' : 'chevron-forward'} size={18} color={th.sub} />
              </Pressable>
              {open === g.name ? g.items.map((it, i) => {
                const playing = !!current && current.key === `private:${it.id}`;
                return (
                  <Pressable key={it.id} onPress={() => play(g, i)} accessibilityRole="button" accessibilityLabel={`${playing ? ct('Pause') : TEXT.play}: ${it.title}`}
                    style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 18, paddingRight: 6, paddingVertical: 8, backgroundColor: pressed ? th.sand : 'transparent' })}>
                    <Icon name={playing ? 'pause' : 'play'} size={18} color={th.ink} />
                    <Text style={[typo('body', it.title), { color: th.ink, flex: 1 }]}>{it.title}</Text>
                  </Pressable>
                );
              }) : null}
            </View>
          ))}
          <Button title={TEXT.signOut} tone="ghost" onPress={signOut} style={{ marginTop: 16 }} />
        </View>
      ) : null}
    </Screen>
  );
}
