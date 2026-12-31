// One list of words. A theme (?theme=calm): see its lines, record them in your voice, copy it into your own lists, and
// with feat_affirm_edit change its lines right here (the first change makes your own version; the original can always
// be brought back). Your own list (?id=...) can also be renamed, written, edited, reordered and deleted.
import React, { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, GURMUKHI_LINE, MIN_TOUCH, Screen, fonts, type, typo, useTheme, radius } from '@/ui';
import { API_URL, useContent } from '@/content';
import {
  LANGS, MAX_ITEMS, MAX_NAME, MAX_TEXT, addItem, addMany, changedFrom, changedReady, checkText, copyTheme, deleteList, duplicateList, editItem, ensureReady, isTheme, linesFor, looksLikeGurbani,
  moveItem, newId, putItemBack, readyId, recordingId, recordingIds, removeItem, renameList, resetReady, restoreItem, setListLang, shownLines, toggleItem,
  type Line, type Source, type State,
} from '@/affirmations/logic';
import { EDIT } from '@/affirmations/editText';
import { t3 } from '@/affirmations/everywhereText';
import { useOnboarding } from '@/onboarding/store';
import { useLineLang } from '@/affirmations/useLineLang';
import { WORDS } from '@/affirmations/words';
import { CAN_RECORD, update, useAffirmations, useSeen } from '@/affirmations/storage';
import { AffOff, Choice, Help, RecordSheet, RoundButton } from '@/affirmations/components';
import { Icon } from '@/art/Icon';
import { EmptySaved } from '@/art';
import { StateNote } from '@/page/parts';
import { useUndo } from '@/page/Undo';
import { S as EN, THEME_TEXT as THEME_EN } from '@/affirmations/strings';
import { useAffText } from '@/affirmations/useText';
import { useChrome, useChromeLang, useHeaderTitle, useSaid } from '@/chrome/useChrome';
import { cleanTvCode, sendToTv } from '@/affirmations/tv';

const input = (t: ReturnType<typeof useTheme>) => ({ flex: 1, minHeight: MIN_TOUCH + 4, borderRadius: radius.field, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, paddingHorizontal: 14, color: t.ink, fontFamily: fonts.body, fontSize: 16 });

export default function AffirmationList() {
  const t = useTheme();
  const { S, THEME_TEXT } = useAffText();
  const tr = useHeaderTitle();
  const ct = useChrome();
  const say = useSaid();
  const english = useChromeLang() === 'en';
  const { on } = useContent();
  const st = useAffirmations();
  const params = useLocalSearchParams<{ theme?: string; id?: string; edit?: string }>();
  const theme = isTheme(params.theme) ? params.theme : null;
  const edit = on('affirm_edit'); // feat_affirm_edit: ready lists can be changed too, lines can be switched off, copied and reset
  const lang = useOnboarding().saved.lang;
  const L = (x: Parameters<typeof t3>[0]) => t3(x, lang);
  const inLang = useLineLang(); // the ready lines are in the language of the page; a line the person wrote stays as it is
  const seen = useSeen();
  const list = !theme ? st.lists.find((l) => l.id === params.id) ?? null : edit ? changedReady(st.lists, theme) : null;
  const [resetSure, setResetSure] = useState(false);
  const [text, setText] = useState('');
  const [problem, setProblem] = useState('');
  const [editing, setEditing] = useState<{ id: string; text: string } | null>(null);
  const [naming, setNaming] = useState<string | null>(null);
  const [sureDelete, setSureDelete] = useState(false);
  const [recordLine, setRecordLine] = useState<{ id: string; text: string } | null>(null);
  const [note, setNote] = useState('');
  const [sureLine, setSureLine] = useState<string | null>(null);
  const { offer, bar: undoBar } = useUndo(ct('Undo'));
  const opened = useRef(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (saveTimer.current) clearTimeout(saveTimer.current); }, []);
  const [tv, setTv] = useState<{ code: string; busy: boolean; msg: string } | null>(null);
  if (!on('affirmations')) return <AffOff />;
  if (!theme && !list) return <Screen><Stack.Screen options={{ title: tr(EN.myLists) }} /><StateNote art={EmptySaved} body={S.listGone} action={S.myLists} onAction={() => router.replace('/affirmations/lists')} /></Screen>;

  const source: Source = theme ? { kind: 'theme', theme } : { kind: 'list', id: list!.id };
  // The list every change goes to: your own list, or your version of this ready list (made by the first change).
  const targetId = list ? list.id : theme && edit ? readyId(theme) : null;
  const ensure = (s: State) => (theme && edit && !changedReady(s.lists, theme) ? ensureReady(s, theme, WORDS, THEME_EN[theme].label) : s);
  // Nothing is saved, and no version is made, when the change itself changes nothing.
  const change = (fn: (s: State, id: string) => State | null) => update((s) => (targetId ? fn(ensure(s), targetId) : null));
  const lines: Line[] = linesFor(source, WORDS, st.lists, inLang);
  // Whether a line of your version of a ready list was changed: only then "Restore original" shows.
  const changed = (id: string) => changedFrom(list, id, WORDS, inLang) !== null;
  const title = theme ? THEME_TEXT[theme].label : list!.name;
  // What the rows show: a list shows every line, switched off ones too; an unchanged ready list shows the original.
  const rows: (Line & { off?: boolean })[] = list ? shownLines(list, WORDS, inLang) : lines;

  // Opened from the player's Edit button beside a line: that line is ready to change.
  if (params.edit && !opened.current && targetId) {
    opened.current = true;
    const r = rows.find((x) => x.id === params.edit);
    if (r) setEditing({ id: r.id, text: r.text });
  }
  const why = (v: string) => {
    if (v.trim().length > MAX_TEXT) return S.tooLong;
    const c = checkText(v);
    return c.ok ? '' : c.why === 'gurbani' ? S.noGurbani : S.emptyLine;
  };
  const add = () => {
    if (!targetId) return;
    if (edit && /[;\n]/.test(text)) {
      const now = Date.now();
      const r = addMany(ensure(st), targetId, text, now);
      if (r.state) change((s, id) => addMany(s, id, text, now).state);
      setProblem(r.skipped ? `${r.added} ${L(EDIT.added)}, ${r.skipped} ${L(EDIT.skipped)}` : '');
      if (r.added) setText('');
      return;
    }
    const p = why(text);
    setProblem(p);
    if (p) return;
    change((s, id) => addItem(s, id, text, newId('m', s, Date.now())));
    setText('');
  };
  // Changes save by themselves: a moment after the last key, and at once on Done. A line that is empty, too long or Gurbani is
  // not saved and the reason is shown. A line saved as it was is no change, so no own version is made for it.
  const commit = (id: string, value: string) => {
    if (!targetId) return;
    if (value.trim() === (rows.find((r) => r.id === id)?.text ?? '').trim()) { setProblem(''); return; }
    const p = why(value);
    setProblem(p);
    if (p) return;
    change((s, lid) => editItem(s, lid, id, value, WORDS, inLang));
  };
  const typeEdit = (id: string, value: string) => {
    setEditing({ id, text: value });
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => { saveTimer.current = null; commit(id, value); }, 500);
  };
  const finishEdit = () => {
    if (saveTimer.current) { clearTimeout(saveTimer.current); saveTimer.current = null; }
    if (editing) { const p = why(editing.text); if (!p) commit(editing.id, editing.text); else { setProblem(p); return; } }
    setEditing(null);
    setProblem('');
  };
  // One press takes a line out, and it can be put back. A line with the person's own recording asks first: that goes for good.
  const takeOut = (id: string, at: number) => {
    if (recordingIds(id).some((k) => st.recordings[k]) && sureLine !== id) { setSureLine(id); return; }
    setSureLine(null);
    // As it is kept, not as it is shown: a ready line put back is still the ready line.
    const item = (list ?? changedReady(ensure(st).lists, theme!))!.items.find((x) => x.id === id)!;
    change((s, lid) => removeItem(s, lid, id));
    offer(ct('The line was removed.'), () => change((s, lid) => putItemBack(s, lid, item, at)));
  };
  const play = () => { update((s) => ({ ...s, source })); router.push({ pathname: '/affirmations/play', params: { start: '1' } }); };
  // Send to TV: a copy of this list's words goes to the TV code typed here. Nothing about the phone list changes.
  const sendTv = async () => {
    if (!tv || !list || tv.busy) return;
    if (!cleanTvCode(tv.code)) { setTv({ ...tv, msg: S.tvBadCode }); return; }
    setTv({ ...tv, busy: true, msg: '' });
    const r = await sendToTv(API_URL, tv.code, list, fetch, WORDS, inLang);
    const msg = r.ok ? (r.replaced ? EN.tvReplaced : EN.tvSent) + (r.dropped ? EN.tvDropped(r.dropped) : '')
      : r.why === 'code' ? S.tvBadCode : r.why === 'server' && r.message ? r.message : API_URL ? S.tvOffline : S.tvNoServer;
    setTv((v) => (v ? { ...v, busy: false, msg } : v));
  };

  return (
    <>
      <Stack.Screen options={{ title: theme ? tr(THEME_EN[theme].label) : title }} />
      <Screen>
        {list && naming != null ? (
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginBottom: 12 }}>
            <TextBox value={naming} onChangeText={setNaming} maxLength={MAX_NAME} accessibilityLabel={S.rename} style={input(t)} />
            <Button title={S.save} onPress={() => { update((s) => renameList(s, list.id, naming)); setNaming(null); }} />
          </View>
        ) : null}

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
          <Button title={S.playList} icon="play" onPress={play} disabled={!lines.length || !st.prefs.noteSeen} />
          {list?.base ? (
            <Button title={resetSure ? L(EDIT.resetSure) : L(EDIT.reset)} icon="refresh" tone="ghost" onPress={() => {
              if (!resetSure) { setResetSure(true); return; }
              update((s) => resetReady(s, list.base!));
              setResetSure(false);
            }} />
          ) : null}
          {edit && list ? (
            <Button title={L(EDIT.duplicate)} icon="copy-outline" tone="ghost" onPress={() => { update((s) => duplicateList(s, list.id, `${L(EDIT.copyOf)} ${title}`.slice(0, MAX_NAME), Date.now(), WORDS, inLang)); setNote(S.copied); }} />
          ) : null}
          {theme && !list ? (
            <Button title={S.copyTheme} icon="copy-outline" tone="ghost" onPress={() => { update((s) => copyTheme(s, theme, WORDS, english ? EN.copyName(THEME_EN[theme].label) : ct('My words: {theme}', { theme: THEME_TEXT[theme].label }), Date.now(), inLang)); setNote(S.copied); }} />
          ) : !theme ? (
            <Button title={S.rename} icon="create-outline" tone="ghost" onPress={() => setNaming(list!.name)} />
          ) : null}
          {list && API_URL && lines.length ? (
            <Button title={S.sendToTv} icon="tv-outline" tone="ghost" onPress={() => setTv(tv ? null : { code: '', busy: false, msg: '' })} />
          ) : null}
        </View>
        {list && tv ? (
          <View style={{ marginBottom: 12 }}>
            <Help>{S.tvAbout}</Help>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 8 }}>
              <TextBox value={tv.code} onChangeText={(v) => setTv({ ...tv, code: v, msg: '' })} onSubmitEditing={sendTv} placeholder={S.tvCodeHint} placeholderTextColor={t.sub}
                autoCapitalize="characters" autoCorrect={false} maxLength={9} accessibilityLabel={S.tvCode} style={input(t)} />
              <Button title={S.tvSend} icon="send" onPress={sendTv} disabled={tv.busy} />
            </View>
            {tv.msg ? <Text style={[typo('small', say(tv.msg)), { color: t.ink, marginTop: 8 }]} accessibilityLiveRegion="polite">{say(tv.msg)}</Text> : null}
          </View>
        ) : null}
        {note ? <Help>{note}</Help> : null}
        {list?.base ? <Help>{L(EDIT.changing)}</Help> : theme && edit ? <Help>{L(EDIT.editHere)}</Help> : null}
        {edit && list && !list.base ? (
          <>
            <Text style={[typo('label', L(EDIT.language)), { color: t.ink, marginTop: 8, marginBottom: 6 }]}>{L(EDIT.language)}</Text>
            <Choice label={L(EDIT.language)} value={list.lang ?? 'en'} options={LANGS.map((g) => [g, L(EDIT.langs[g])] as [typeof g, string])} onChange={(g) => update((s) => setListLang(s, list.id, g))} />
          </>
        ) : null}
        {!st.prefs.noteSeen ? <Help>{S.firstNote}</Help> : null}
        {!lines.length ? <Help>{S.needLines}</Help> : null}
        {!CAN_RECORD ? <Help>{S.recordWeb}</Help> : null}

        {rows.length === 0 ? <Text style={[typo('body', S.empty), { color: t.sub, marginTop: 12 }]}>{S.empty}</Text> : null}
        {rows.length > 0 && !lines.length ? <Text style={[typo('body', L(EDIT.noneOn)), { color: t.sub, marginTop: 12 }]}>{L(EDIT.noneOn)}</Text> : null}
        {rows.map((l, i) => (
          <View key={l.id} style={{ borderBottomWidth: 1, borderBottomColor: t.line, paddingVertical: 8 }}>
            {editing?.id === l.id ? (
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                <TextBox value={editing.text} onChangeText={(v) => typeEdit(l.id, v)} onSubmitEditing={finishEdit} maxLength={MAX_TEXT + 1} accessibilityLabel={`${S.edit}: ${l.text}`} style={input(t)} autoFocus />
                <Button title={L(EDIT.done)} icon="checkmark" onPress={finishEdit} />
              </View>
            ) : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }}>
                <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 200, paddingRight: 6 }}>
                  <Text style={[typo('body', l.text), { color: l.off ? t.sub : t.ink, textDecorationLine: l.off ? 'line-through' : 'none' }]}>{l.text}</Text>
                  {looksLikeGurbani(l.text) ? <Text style={[typo('small', S.noGurbani), { color: t.ink }]}>{S.noGurbani}</Text> : null}
                  {changed(l.id) ? <Text style={[typo('small', L(EDIT.changedTag)), { color: t.sub }]}>{L(EDIT.changedTag)}</Text> : null}
                  {edit && seen[l.id] ? <Text style={[typo('small', `${L(EDIT.seen)} ${seen[l.id]} ${L(EDIT.times)}`), { color: t.sub }]}>{`${L(EDIT.seen)} ${seen[l.id]} ${L(EDIT.times)}`}</Text> : null}
                  {theme && st.prefs.showPunjabi && l.pa ? <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 15, lineHeight: GURMUKHI_LINE(15), color: t.sub }}>{l.pa}</Text> : null}
                  {st.recordings[recordingId(l)] ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Icon name="mic" size={14} color={t.icon} />
                      <Text style={[typo('small', S.recorded), { color: t.sub }]}>{S.recorded}</Text>
                    </View>
                  ) : null}
                </View>
                {/* The buttons move under the line when the two do not fit side by side (phones). */}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', flexShrink: 1, justifyContent: 'flex-end', marginLeft: 'auto' }}>
                {CAN_RECORD ? <RoundButton icon="mic-outline" label={`${S.record}: ${l.text}`} onPress={() => setRecordLine({ id: recordingId(l), text: l.text })} /> : null}
                {targetId ? (
                  <>
                    {edit ? <RoundButton icon="eye" color={l.off ? t.sub : undefined} label={`${L(EDIT.lineOn)}: ${l.text}`} onPress={() => change((s, id) => toggleItem(s, id, l.id))} /> : null}
                    <Button title={L(EDIT.editLine)} icon="create-outline" tone="ghost" accessibilityLabel={`${S.edit}: ${l.text}`} onPress={() => { setEditing({ id: l.id, text: l.text }); setProblem(''); }} />
                    {changed(l.id) ? <RoundButton icon="refresh" label={`${L(EDIT.restoreLine)}: ${l.text}`} onPress={() => change((s, id) => restoreItem(s, id, l.id, WORDS))} /> : null}
                    <RoundButton icon="arrow-up" label={`${S.moveUp}: ${l.text}`} disabled={i === 0} onPress={() => change((s, id) => moveItem(s, id, i, i - 1))} />
                    <RoundButton icon="arrow-down" label={`${S.moveDown}: ${l.text}`} disabled={i === rows.length - 1} onPress={() => change((s, id) => moveItem(s, id, i, i + 1))} />
                    <RoundButton icon="trash-outline" label={`${S.remove}: ${l.text}`} onPress={() => takeOut(l.id, i)} />
                  </>
                ) : null}
                </View>
                {sureLine === l.id ? <Text accessibilityLiveRegion="polite" style={[typo('small', ct('Your recording of this line goes too. Press the bin again to remove both.')), { color: t.ink, width: '100%', marginBottom: 8 }]}>{ct('Your recording of this line goes too. Press the bin again to remove both.')}</Text> : null}
              </View>
            )}
          </View>
        ))}
        {undoBar}
        {problem ? <Text style={[typo('small', problem), { color: t.ink, marginTop: 8 }]} accessibilityLiveRegion="polite">{problem}</Text> : null}

        {targetId && (list ? list.items.length : rows.length) < MAX_ITEMS ? (
          <>
            <Text style={[typo('label', edit ? L(EDIT.addMany) : S.addLine), { color: t.ink, marginTop: 18, marginBottom: 6 }]}>{edit ? L(EDIT.addMany) : S.addLine}</Text>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <TextBox value={text} onChangeText={setText} onSubmitEditing={add} placeholder={S.addLineHint} placeholderTextColor={t.sub} maxLength={edit ? 2000 : MAX_TEXT + 1} accessibilityLabel={S.addLine} style={input(t)} />
              <Button title={S.add} icon="add" onPress={add} />
            </View>
          </>
        ) : null}

        {edit ? <Help>{`${L(EDIT.autosaved)} ${L(EDIT.limits)}`}</Help> : null}
        {list && !list.base ? (
          <Button
            title={sureDelete ? S.deleteSure : S.delete}
            icon="trash-outline"
            tone="ghost"
            style={{ marginTop: 28, alignSelf: 'flex-start' }}
            onPress={() => {
              if (!sureDelete) { setSureDelete(true); return; }
              update((s) => deleteList(s, list.id));
              router.back();
            }}
          />
        ) : null}
      </Screen>
      <RecordSheet line={recordLine} onClose={() => setRecordLine(null)} />
    </>
  );
}
