// One list of words. A theme (?theme=calm): see its lines, record them in your voice, copy it into your own lists, and
// with feat_affirm_edit change its lines right here (the first change makes your own version; the original can always
// be brought back). Your own list (?id=...) can also be renamed, written, edited, reordered and deleted.
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, GURMUKHI_LINE, MIN_TOUCH, Screen, fonts, type, useTheme, radius } from '@/ui';
import { API_URL, useContent } from '@/content';
import {
  LANGS, MAX_ITEMS, MAX_NAME, MAX_TEXT, addItem, addMany, changedReady, checkText, copyTheme, deleteList, duplicateList, editItem, ensureReady, isTheme, linesFor,
  moveItem, newId, readyId, removeItem, renameList, resetReady, setListLang, toggleItem,
  type Line, type Source, type State,
} from '@/affirmations/logic';
import { EDIT } from '@/affirmations/editText';
import { t3 } from '@/affirmations/everywhereText';
import { useOnboarding } from '@/onboarding/store';
import { WORDS } from '@/affirmations/words';
import { CAN_RECORD, update, useAffirmations, useSeen } from '@/affirmations/storage';
import { AffOff, Choice, Help, RecordSheet, RoundButton } from '@/affirmations/components';
import { Icon } from '@/art/Icon';
import { S, THEME_TEXT } from '@/affirmations/strings';
import { cleanTvCode, sendToTv } from '@/affirmations/tv';

const input = (t: ReturnType<typeof useTheme>) => ({ flex: 1, minHeight: MIN_TOUCH + 4, borderRadius: radius.field, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, paddingHorizontal: 14, color: t.ink, fontFamily: fonts.body, fontSize: 16 });

export default function AffirmationList() {
  const t = useTheme();
  const { on } = useContent();
  const st = useAffirmations();
  const params = useLocalSearchParams<{ theme?: string; id?: string }>();
  const theme = isTheme(params.theme) ? params.theme : null;
  const edit = on('affirm_edit'); // feat_affirm_edit: ready lists can be changed too, lines can be switched off, copied and reset
  const lang = useOnboarding().saved.lang;
  const L = (x: Parameters<typeof t3>[0]) => t3(x, lang);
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
  const [tv, setTv] = useState<{ code: string; busy: boolean; msg: string } | null>(null);
  if (!on('affirmations')) return <AffOff />;
  if (!theme && !list) return <Screen><Text style={[type.body, { color: t.ink }]}>{S.listGone}</Text></Screen>;

  const source: Source = theme ? { kind: 'theme', theme } : { kind: 'list', id: list!.id };
  // The list every change goes to: your own list, or your version of this ready list (made by the first change).
  const targetId = list ? list.id : theme && edit ? readyId(theme) : null;
  const ensure = (s: State) => (theme && edit && !changedReady(s.lists, theme) ? ensureReady(s, theme, WORDS, THEME_TEXT[theme].label) : s);
  // Nothing is saved, and no version is made, when the change itself changes nothing.
  const change = (fn: (s: State, id: string) => State | null) => update((s) => (targetId ? fn(ensure(s), targetId) : null));
  const lines: Line[] = linesFor(source, WORDS, st.lists);
  const title = theme ? THEME_TEXT[theme].label : list!.name;
  // What the rows show: a list shows every line, switched off ones too; an unchanged ready list shows the original.
  const rows: (Line & { off?: boolean })[] = list ? list.items.map((i) => ({ id: i.id, text: i.text, pa: '', off: i.off })) : lines;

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
  const saveEdit = () => {
    if (!editing || !targetId) return;
    // Saving a line as it was is no change: no own version is made for it.
    if (editing.text.trim() === (rows.find((r) => r.id === editing.id)?.text ?? '').trim()) { setEditing(null); setProblem(''); return; }
    const p = why(editing.text);
    setProblem(p);
    if (p) return;
    change((s, id) => editItem(s, id, editing.id, editing.text));
    setEditing(null);
  };
  const play = () => { update((s) => ({ ...s, source })); router.push('/affirmations/play'); };
  // Send to TV: a copy of this list's words goes to the TV code typed here. Nothing about the phone list changes.
  const sendTv = async () => {
    if (!tv || !list || tv.busy) return;
    if (!cleanTvCode(tv.code)) { setTv({ ...tv, msg: S.tvBadCode }); return; }
    setTv({ ...tv, busy: true, msg: '' });
    const r = await sendToTv(API_URL, tv.code, list);
    const msg = r.ok ? (r.replaced ? S.tvReplaced : S.tvSent) + (r.dropped ? S.tvDropped(r.dropped) : '')
      : r.why === 'code' ? S.tvBadCode : r.why === 'server' && r.message ? r.message : API_URL ? S.tvOffline : S.tvNoServer;
    setTv((v) => (v ? { ...v, busy: false, msg } : v));
  };

  return (
    <>
      <Stack.Screen options={{ title }} />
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
            <Button title={L(EDIT.duplicate)} icon="copy-outline" tone="ghost" onPress={() => { update((s) => duplicateList(s, list.id, `${L(EDIT.copyOf)} ${title}`.slice(0, MAX_NAME), Date.now())); setNote(S.copied); }} />
          ) : null}
          {theme && !list ? (
            <Button title={S.copyTheme} icon="copy-outline" tone="ghost" onPress={() => { update((s) => copyTheme(s, theme, WORDS, S.copyName(THEME_TEXT[theme].label), Date.now())); setNote(S.copied); }} />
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
            {tv.msg ? <Text style={[type.small, { color: t.ink, marginTop: 8 }]} accessibilityLiveRegion="polite">{tv.msg}</Text> : null}
          </View>
        ) : null}
        {note ? <Help>{note}</Help> : null}
        {list?.base ? <Help>{L(EDIT.changing)}</Help> : theme && edit ? <Help>{L(EDIT.editHere)}</Help> : null}
        {edit && list && !list.base ? (
          <>
            <Text style={[type.label, { color: t.ink, marginTop: 8, marginBottom: 6 }]}>{L(EDIT.language)}</Text>
            <Choice label={L(EDIT.language)} value={list.lang ?? 'en'} options={LANGS.map((g) => [g, L(EDIT.langs[g])] as [typeof g, string])} onChange={(g) => update((s) => setListLang(s, list.id, g))} />
          </>
        ) : null}
        {!st.prefs.noteSeen ? <Help>{S.firstNote}</Help> : null}
        {!lines.length ? <Help>{S.needLines}</Help> : null}
        {!CAN_RECORD ? <Help>{S.recordWeb}</Help> : null}

        {rows.length === 0 ? <Text style={[type.body, { color: t.sub, marginTop: 12 }]}>{S.empty}</Text> : null}
        {rows.length > 0 && !lines.length ? <Text style={[type.body, { color: t.sub, marginTop: 12 }]}>{L(EDIT.noneOn)}</Text> : null}
        {rows.map((l, i) => (
          <View key={l.id} style={{ borderBottomWidth: 1, borderBottomColor: t.line, paddingVertical: 8 }}>
            {editing?.id === l.id ? (
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                <TextBox value={editing.text} onChangeText={(v) => setEditing({ id: l.id, text: v })} onSubmitEditing={saveEdit} maxLength={MAX_TEXT + 1} accessibilityLabel={S.edit} style={input(t)} autoFocus />
                <RoundButton icon="checkmark" label={S.save} onPress={saveEdit} />
                <RoundButton icon="close" label={S.cancel} onPress={() => { setEditing(null); setProblem(''); }} />
              </View>
            ) : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }}>
                <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 200, paddingRight: 6 }}>
                  <Text style={[type.body, { color: t.ink, opacity: l.off ? 0.5 : 1, textDecorationLine: l.off ? 'line-through' : 'none' }]}>{l.text}</Text>
                  {edit && seen[l.id] ? <Text style={[type.small, { color: t.sub }]}>{`${L(EDIT.seen)} ${seen[l.id]} ${L(EDIT.times)}`}</Text> : null}
                  {theme && st.prefs.showPunjabi && l.pa ? <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 15, lineHeight: GURMUKHI_LINE(15), color: t.sub }}>{l.pa}</Text> : null}
                  {st.recordings[l.id] ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Icon name="mic" size={14} color={t.icon} />
                      <Text style={[type.small, { color: t.sub }]}>{S.recorded}</Text>
                    </View>
                  ) : null}
                </View>
                {/* The buttons move under the line when the two do not fit side by side (phones). */}
                <View style={{ flexDirection: 'row', marginLeft: 'auto' }}>
                {CAN_RECORD ? <RoundButton icon="mic-outline" label={`${S.record}: ${l.text}`} onPress={() => setRecordLine({ id: l.id, text: l.text })} /> : null}
                {targetId ? (
                  <>
                    {edit ? <RoundButton icon="eye" color={l.off ? t.sub : undefined} label={`${L(EDIT.lineOn)}: ${l.text}`} onPress={() => change((s, id) => toggleItem(s, id, l.id))} /> : null}
                    <RoundButton icon="create-outline" label={`${S.edit}: ${l.text}`} onPress={() => { setEditing({ id: l.id, text: l.text }); setProblem(''); }} />
                    <RoundButton icon="arrow-up" label={`${S.moveUp}: ${l.text}`} disabled={i === 0} onPress={() => change((s, id) => moveItem(s, id, i, i - 1))} />
                    <RoundButton icon="arrow-down" label={`${S.moveDown}: ${l.text}`} disabled={i === rows.length - 1} onPress={() => change((s, id) => moveItem(s, id, i, i + 1))} />
                    <RoundButton icon="trash-outline" label={`${S.remove}: ${l.text}`} onPress={() => change((s, id) => removeItem(s, id, l.id))} />
                  </>
                ) : null}
                </View>
              </View>
            )}
          </View>
        ))}
        {problem ? <Text style={[type.small, { color: t.ink, marginTop: 8 }]} accessibilityLiveRegion="polite">{problem}</Text> : null}

        {targetId && (list ? list.items.length : rows.length) < MAX_ITEMS ? (
          <>
            <Text style={[type.label, { color: t.ink, marginTop: 18, marginBottom: 6 }]}>{edit ? L(EDIT.addMany) : S.addLine}</Text>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <TextBox value={text} onChangeText={setText} onSubmitEditing={add} placeholder={S.addLineHint} placeholderTextColor={t.sub} maxLength={edit ? 2000 : MAX_TEXT + 1} accessibilityLabel={S.addLine} style={input(t)} />
              <Button title={S.add} icon="add" onPress={add} />
            </View>
          </>
        ) : null}

        {edit ? <Help>{L(EDIT.limits)}</Help> : null}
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
