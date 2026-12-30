// The sangat leaderboard (feat_points): only people who chose to be shown, by nickname. Joining and leaving are here;
// the person's own place stays at the bottom.
import React, { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TextBox } from '@/keyboard/Keyboard';
import { Button, Card, column, ListGroup, ListItem, MIN_TOUCH, Pill, radius, Row, Screen, SwitchRow, type, typo, useTheme } from '@/ui';
import { EmptyOffline, EmptySaved, EmptySearch } from '@/art/objects';
import { SearchField, StateNote } from '@/page/parts';
import { API_URL, useContent } from '@/content';
import { usePaathPrefs } from '@/paath/hooks';
import { PageLanguage } from '@/listen/PageLanguage';
import { leaderboard, saveProfile, sync, usePoints } from '@/points/store';
import { nickProblem, WORDS, type Words } from '@/points/strings';
import { HomeButton } from '@/page/WayOn';

type Period = 'week' | 'month' | 'season' | 'all';
type Board = Awaited<ReturnType<typeof leaderboard>>;

export default function SevaBoard() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { on } = useContent();
  const { lang, setLang } = usePaathPrefs();
  const w = WORDS[lang];
  const p = usePoints();
  const [period, setPeriod] = useState<Period>('week');
  const [board, setBoard] = useState<Board | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [round, setRound] = useState(0); // goes up to load again
  const live = on('points') && !!API_URL;
  const again = useCallback(() => setRound((n) => n + 1), []);

  useEffect(() => {
    if (!live) return;
    let wanted = true;
    setBoard(null); setFailed(false);
    leaderboard(period).then((b) => wanted && setBoard(b), () => wanted && setFailed(true));
    return () => { wanted = false; };
  }, [live, period, p.username, round]);
  useEffect(() => { if (live) sync(); }, [live]);

  const title = <Stack.Screen options={{ title: w.board }} />;
  if (!live) return <Screen style={column}>{title}<StateNote art={EmptySaved} body={w.off}><HomeButton /></StateNote></Screen>;

  const profile = p.me?.profile;
  const mine = (profile?.optIn && profile.nickname) || '';
  const periods: Period[] = ['week', 'month', ...((board && board.season > 1) || period === 'season' ? ['season' as const] : []), 'all'];
  const words = query.trim().toLowerCase();
  const rows = board?.entries.filter((e) => !words || e.nickname.toLowerCase().includes(words)) ?? [];
  const place = !mine || p.me?.hiddenByAdmin ? w.notOnBoard : board?.me ? w.yourPlace(board.me.rank, board.me.points) : w.noPointsYet;

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {title}
      <Screen style={column}>
        <Text style={[typo('body', w.heart), { color: t.sub, marginBottom: 12 }]}>{w.heart}</Text>
        <Row style={{ marginTop: 8, marginBottom: 12 }}>
          {periods.map((k) => <Pill key={k} label={w[k]} active={period === k} onPress={() => setPeriod(k)} />)}
        </Row>
        {board && board.entries.length > 10 ? <SearchField value={query} onChangeText={setQuery} placeholder={w.search} accessibilityLabel={w.search} style={{ marginBottom: 12 }} /> : null}
        {failed ? <StateNote kind="error" art={EmptyOffline} body={w.boardError} action={w.retry} onAction={again} />
          : !board ? <StateNote kind="loading" body={w.loading} />
            : !board.entries.length ? <StateNote art={EmptySaved} body={w.empty} />
              : !rows.length ? <StateNote art={EmptySearch} body={w.noMatch} />
                : (
                  <ListGroup>
                    {rows.map((e) => (
                      <ListItem key={e.nickname} label={`${e.rank}.  ${e.nickname}${e.nickname === mine ? ` (${w.you})` : ''}`}
                        right={<Text style={[typo('label', w.points(e.points)), { color: t.ink }]}>{w.points(e.points)}</Text>} />
                    ))}
                  </ListGroup>
                )}
        <View style={{ height: 20 }} />
        <Join w={w} lang={lang} username={p.username} hidden={!!p.me?.hiddenByAdmin} nickname={mine} onSaved={again} />
        <PageLanguage lang={lang} setLang={setLang} />
      </Screen>
      {board ? (
        <View accessibilityLiveRegion="polite" style={{ borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.sand, paddingTop: 12, paddingHorizontal: 20, paddingBottom: Math.max(insets.bottom, 12) }}>
          <Text style={[typo('bodyStrong', place), column, { color: t.ink, textAlign: 'center' }]}>{place}</Text>
        </View>
      ) : null}
    </View>
  );
}

// Opt in with a nickname, change it, or leave. Leaving takes effect at once.
function Join({ w, lang, username, hidden, nickname, onSaved }: { w: Words; lang: keyof typeof WORDS; username: string; hidden: boolean; nickname: string; onSaved: () => void }) {
  const t = useTheme();
  const { on } = useContent();
  const [asked, setAsked] = useState(false);
  const [name, setName] = useState(nickname);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { setName(nickname); }, [nickname]);
  if (!username) {
    return (
      <Card tone="sand">
        <Text style={[typo('body', w.signInToJoin), { color: t.ink }]}>{w.signInToJoin}</Text>
        {on('accounts') ? <Button title={w.signIn} icon="log-in" style={{ marginTop: 12 }} onPress={() => router.push('/account')} /> : null}
      </Card>
    );
  }
  const open = asked || !!nickname;
  const ready = !busy && name.trim().length >= 3 && name.trim() !== nickname;
  const save = async (optIn: boolean) => {
    setBusy(true); setNote('');
    try {
      await saveProfile(optIn ? { optIn: true, nickname: name } : { optIn: false });
      setNote(w.saved);
      if (!optIn) { setAsked(false); setName(''); }
      onSaved();
    } catch (e) {
      // What is wrong with a nickname (taken, an address, too short), in the page's language.
      setNote(nickProblem(lang, e instanceof Error ? e.message : ''));
    } finally { setBusy(false); }
  };
  return (
    <Card>
      {hidden ? <Text style={[typo('small', w.hidden), { color: t.sub, marginBottom: 8 }]}>{w.hidden}</Text> : null}
      <SwitchRow label={w.join} detail={w.joinDetail} value={open} disabled={busy}
        onChange={(v) => { if (!v && nickname) save(false); else { setAsked(v); setNote(''); } }} />
      {open ? (
        <View style={{ marginTop: 8 }}>
          <Text style={[typo('label', w.nickname), { color: t.ink, marginBottom: 6 }]}>{w.nickname}</Text>
          <TextBox value={name} onChangeText={setName} maxLength={20} autoCorrect={false} accessibilityLabel={w.nickname} accessibilityHint={w.nicknameHelp}
            returnKeyType="done" onSubmitEditing={() => { if (ready) save(true); }}
            style={[type.body, { fontFamily: typo('body', name).fontFamily, minHeight: MIN_TOUCH, color: t.ink, borderWidth: 1, borderColor: t.line, borderRadius: radius.field, backgroundColor: t.card, paddingHorizontal: 12 }]} />
          <Text style={[typo('small', w.nicknameHelp), { color: t.sub, marginTop: 4, marginBottom: 12 }]}>{w.nicknameHelp}</Text>
          <Button title={w.save} disabled={!ready} onPress={() => save(true)} />
        </View>
      ) : null}
      {note ? <Text accessibilityLiveRegion="polite" style={[typo('small', note), { color: t.ink, marginTop: 8 }]}>{note}</Text> : null}
      <Text style={[typo('small', w.privacy), { color: t.sub, marginTop: 8 }]}>{w.privacy}</Text>
    </Card>
  );
}
