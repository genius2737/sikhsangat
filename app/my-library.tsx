// Settings > My private library (feat_local_library): the owner's own recordings from his PC, by ragi. Private: it asks for the
// dashboard password, keeps the sign-in only in memory (gone when the screen closes) and plays from the owner's server,
// where the routes answer nobody else (backend/locallibrary.js). Nothing is downloaded or saved on the phone.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Button, MIN_TOUCH, P, Pill, radius, Screen, type, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { StateNote } from '@/page/parts';
import { TextBox } from '@/keyboard/Keyboard';
import { API_URL, useContent } from '@/content';
import { WithSave } from '@/favourites/FavSheet';
import { saveListen } from '@/favourites/recordings';
import { useListen } from '@/listen/PlayerProvider';
import { HomeButton } from '@/page/WayOn';
import { cleanPaath, cleanView, findOwn, TEXT as ENGLISH, toPlayerItem, tokenOf, type LocalPaath, type LocalRagi, type LocalReciter, type LocalView } from '@/locallibrary/logic';
import { SearchBox } from '@/library/components';
import { needsSearch } from '@/dropdown/logic';
import { useChrome, useWords } from '@/chrome/useChrome';
import { useAppLang } from '@/onboarding/store';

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
  const lang = useAppLang();
  const TEXT = useWords(ENGLISH); // in the app language (src/chrome/pageStrings.ts)
  const th = useTheme();
  const { on } = useContent();
  const { playList, item: current, phase, toggle, stop } = useListen();
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [view, setView] = useState<LocalView | null>(null);
  const [state, setState] = useState<State>('out');
  const [note, setNote] = useState('');
  // Opened from the Saved page with one of these recordings: it plays as soon as the owner is signed in.
  const { play: wanted } = useLocalSearchParams<{ play?: string }>();
  const wantedLeft = useRef(String(wanted || ''));
  const [open, setOpen] = useState('');
  const [paath, setPaath] = useState<LocalPaath | null>(null);
  const [tab, setTab] = useState<'kirtan' | 'paath'>('kirtan');
  const [openBani, setOpenBani] = useState(0);
  const [openReciter, setOpenReciter] = useState('');
  const [query, setQuery] = useState(''); // while there are words, every ragi with a match is open

  const load = useCallback(async (tok: string) => {
    setState('busy'); setNote('');
    try {
      const r = await ask('/api/admin/local-library', { token: tok });
      if (r.status === 401) { setToken(''); setView(null); setState('out'); setNote(TEXT.expired); return; }
      if (r.status === 404) { setState('off'); return; }
      const v = r.status === 200 ? cleanView(r.json) : null;
      if (!v) { setState('error'); setNote(TEXT.offline); return; }
      setView(v);
      // His Nitnem and paath, by bani: a missing or failing list leaves this tab empty and does not stop the kirtan list.
      try { const p = await ask('/api/admin/local-library/paath', { token: tok }); setPaath(p.status === 200 ? cleanPaath(p.json) : null); } catch { setPaath(null); }
      setState('ready');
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
  const signOut = () => { if (current?.key.startsWith('private:')) stop(); setToken(''); setView(null); setPaath(null); setPassword(''); setQuery(''); setOpen(''); setOpenBani(0); setOpenReciter(''); setTab('kirtan'); setNote(''); setState('out'); };

  // Pause is shown only while it sounds: a paused one says Play again.
  const sounds = (id: string) => !!current && current.key === `private:${id}` && phase !== 'paused' && phase !== 'error';

  // A tap plays the recording and queues the rest of that ragi's list after it.
  const play = (g: LocalRagi, i: number) => {
    const items = g.items.map((x) => toPlayerItem(x, API_URL || '', token)).filter((x) => x.url);
    const at = items.findIndex((x) => x.id === g.items[i].id);
    if (at < 0) return;
    if (current && current.key === items[at].key) toggle(); else playList(items, at, { collection: 'kirtan' });
  };

  // The same for one reciter of a bani: a tap plays the recording and queues the reciter's others after it.
  const playPaath = (g: LocalReciter, i: number) => {
    const items = g.items.map((x) => toPlayerItem(x, API_URL || '', token)).filter((x) => x.url);
    const at = items.findIndex((x) => x.id === g.items[i].id);
    if (at < 0) return;
    if (current && current.key === items[at].key) toggle(); else playList(items, at, { collection: 'paath' });
  };

  useEffect(() => {
    const id = wantedLeft.current;
    if (state !== 'ready' || !view || !id) return;
    wantedLeft.current = '';
    for (const g of view.ragis) { const i = g.items.findIndex((x) => x.id === id); if (i >= 0) { setTab('kirtan'); setOpen(g.name); if (!sounds(id)) play(g, i); return; } }
    for (const b of paath?.banis ?? []) for (const g of b.reciters) { const i = g.items.findIndex((x) => x.id === id); if (i >= 0) { setTab('paath'); setOpenBani(b.baniId); setOpenReciter(`${b.baniId}:${g.name}`); if (!sounds(id)) playPaath(g, i); return; } }
    setNote(ct('This recording was removed'));
  }, [state, view, paath]); // eslint-disable-line react-hooks/exhaustive-deps

  const ragis = view ? findOwn(view.ragis, query) : [], total = ragis.reduce((n, g) => n + g.count, 0);
  const isOpen = (g: LocalRagi) => (query.trim() ? open !== `-${g.name}` : open === g.name); // a press closes one here too
  const named = (name: string) => (name === view?.unknown || name === paath?.unknown ? ct(name) : name); // "Ragi not identified" is our own word
  const head = <Stack.Screen options={{ title: TEXT.title }} />;
  if (!on('local_library') || state === 'off') return <Screen grid>{head}<StateNote body={TEXT.off}><HomeButton /></StateNote></Screen>;
  if (!API_URL) return <Screen grid>{head}<StateNote body={TEXT.noServer}><HomeButton /></StateNote></Screen>;

  return (
    <Screen grid>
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
          <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            <Pill label={TEXT.tabKirtan} active={tab === 'kirtan'} icon={tab === 'kirtan' ? 'checkmark' : undefined} onPress={() => setTab('kirtan')} />
            <Pill label={TEXT.tabPaath} active={tab === 'paath'} icon={tab === 'paath' ? 'checkmark' : undefined} onPress={() => setTab('paath')} />
          </View>
          {tab === 'paath' ? (
            <View>
              <P muted style={{ marginBottom: 8 }}>{paath && paath.total ? `${paath.total.toLocaleString()} ${paath.total === 1 ? TEXT.recording : TEXT.recordings}${lang === 'en' ? '.' : '।'} ${TEXT.paathIntro}` : TEXT.paathNone}</P>
              {(paath ? paath.banis : []).map((b) => (
                <View key={b.baniId}>
                  <Pressable onPress={() => { setOpenBani(openBani === b.baniId ? 0 : b.baniId); setOpenReciter(''); }} accessibilityRole="button" accessibilityState={{ expanded: openBani === b.baniId }} aria-expanded={openBani === b.baniId}
                    accessibilityLabel={`${b.name}. ${b.count} ${b.count === 1 ? TEXT.recording : TEXT.recordings}`}
                    style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 6, paddingVertical: 10, backgroundColor: pressed ? th.sand : 'transparent' })}>
                    <Text style={[typo('bodyStrong', b.name), { color: th.ink, flex: 1 }]}>{b.name}</Text>
                    <Text style={[type.small, { color: th.sub }]}>{b.count.toLocaleString()}</Text>
                    <Icon name={openBani === b.baniId ? 'chevron-down' : 'chevron-forward'} size={18} color={th.sub} />
                  </Pressable>
                  {openBani === b.baniId ? b.reciters.map((g) => {
                    const key = `${b.baniId}:${g.name}`;
                    return (
                      <View key={key}>
                        <Pressable onPress={() => setOpenReciter(openReciter === key ? '' : key)} accessibilityRole="button" accessibilityState={{ expanded: openReciter === key }} aria-expanded={openReciter === key}
                          accessibilityLabel={`${named(g.name)}. ${g.count} ${g.count === 1 ? TEXT.recording : TEXT.recordings}`}
                          style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 18, paddingRight: 6, paddingVertical: 8, backgroundColor: pressed ? th.sand : 'transparent' })}>
                          <Text style={[typo('body', named(g.name)), { color: th.ink, flex: 1 }]}>{named(g.name)}</Text>
                          <Text style={[type.small, { color: th.sub }]}>{g.count.toLocaleString()}</Text>
                          <Icon name={openReciter === key ? 'chevron-down' : 'chevron-forward'} size={18} color={th.sub} />
                        </Pressable>
                        {openReciter === key ? g.items.map((it, i) => {
                          const playing = sounds(it.id);
                          return (
                            <WithSave key={it.id} item={saveListen(toPlayerItem(it, API_URL || '', ''))}>
                            <Pressable onPress={() => playPaath(g, i)} accessibilityRole="button" accessibilityLabel={`${playing ? ct('Pause') : TEXT.play}: ${it.title}`}
                              style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 34, paddingRight: 6, paddingVertical: 8, backgroundColor: pressed ? th.sand : 'transparent' })}>
                              <Icon name={playing ? 'pause' : 'play'} size={18} color={th.ink} />
                              <Text style={[typo('body', it.title), { color: th.ink, flex: 1 }]}>{it.title}</Text>
                            </Pressable>
                            </WithSave>
                          );
                        }) : null}
                      </View>
                    );
                  }) : null}
                </View>
              ))}
            </View>
          ) : null}
          {tab === 'kirtan' ? (view.total === 0 ? <P muted>{TEXT.none}</P> : (
            <>
              {needsSearch(view.ragis.length) || needsSearch(view.total) ? <SearchBox value={query} onChange={setQuery} placeholder={ct('Search your recordings')} /> : null}
              <P muted style={{ marginBottom: 8 }}>{query.trim() && !total ? ct('Nothing found. Try other words.') : `${total.toLocaleString()} ${total === 1 ? TEXT.recording : TEXT.recordings}`}</P>
            </>
          )) : null}
          {tab === 'kirtan' ? ragis.map((g) => (
            <View key={g.name}>
              <Pressable onPress={() => setOpen(!isOpen(g) ? g.name : query.trim() ? `-${g.name}` : '')} accessibilityRole="button" accessibilityState={{ expanded: isOpen(g) }} aria-expanded={isOpen(g)}
                accessibilityLabel={`${named(g.name)}. ${g.count} ${g.count === 1 ? TEXT.recording : TEXT.recordings}`}
                style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 6, paddingVertical: 10, backgroundColor: pressed ? th.sand : 'transparent' })}>
                <Text style={[typo('bodyStrong', named(g.name)), { color: th.ink, flex: 1 }]}>{named(g.name)}</Text>
                <Text style={[type.small, { color: th.sub }]}>{g.count.toLocaleString()}</Text>
                <Icon name={isOpen(g) ? 'chevron-down' : 'chevron-forward'} size={18} color={th.sub} />
              </Pressable>
              {isOpen(g) ? g.items.map((it, i) => {
                const playing = sounds(it.id);
                return (
                  <WithSave key={it.id} item={saveListen(toPlayerItem(it, API_URL || '', ''))}>
                  <Pressable onPress={() => play(g, i)} accessibilityRole="button" accessibilityLabel={`${playing ? ct('Pause') : TEXT.play}: ${it.title}`}
                    style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 18, paddingRight: 6, paddingVertical: 8, backgroundColor: pressed ? th.sand : 'transparent' })}>
                    <Icon name={playing ? 'pause' : 'play'} size={18} color={th.ink} />
                    <Text style={[typo('body', it.title), { color: th.ink, flex: 1 }]}>{it.title}</Text>
                  </Pressable>
                  </WithSave>
                );
              }) : null}
            </View>
          )) : null}
          <Button title={TEXT.signOut} tone="ghost" onPress={signOut} style={{ marginTop: 16 }} />
        </View>
      ) : null}
    </Screen>
  );
}
