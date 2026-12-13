// One list of words. A theme (?theme=calm) is read-only: see its lines, record them in your voice, copy it into your
// own lists. Your own list (?id=...) can also be renamed, written, edited, reordered and deleted.
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, GURMUKHI_LINE, MIN_TOUCH, Screen, fonts, type, useTheme, radius } from '@/ui';
import { API_URL, useContent } from '@/content';
import {
  MAX_ITEMS, MAX_NAME, MAX_TEXT, addItem, checkText, copyTheme, deleteList, editItem, isTheme, linesFor, moveItem, newId, removeItem, renameList,
  type Line, type Source,
} from '@/affirmations/logic';
import { WORDS } from '@/affirmations/words';
import { CAN_RECORD, update, useAffirmations } from '@/affirmations/storage';
import { AffOff, Help, RecordSheet, RoundButton } from '@/affirmations/components';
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
  const list = !theme ? st.lists.find((l) => l.id === params.id) ?? null : null;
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
  const lines: Line[] = linesFor(source, WORDS, st.lists);
  const title = theme ? THEME_TEXT[theme].label : list!.name;

  const why = (v: string) => {
    if (v.trim().length > MAX_TEXT) return S.tooLong;
    const c = checkText(v);
    return c.ok ? '' : c.why === 'gurbani' ? S.noGurbani : S.emptyLine;
  };
  const add = () => {
    const p = why(text);
    setProblem(p);
    if (p || !list) return;
    update((s) => addItem(s, list.id, text, newId('m', s, Date.now())));
    setText('');
  };
  const saveEdit = () => {
    if (!editing || !list) return;
    const p = why(editing.text);
    setProblem(p);
    if (p) return;
    update((s) => editItem(s, list.id, editing.id, editing.text));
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
          {theme ? (
            <Button title={S.copyTheme} icon="copy-outline" tone="ghost" onPress={() => { update((s) => copyTheme(s, theme, WORDS, S.copyName(THEME_TEXT[theme].label), Date.now())); setNote(S.copied); }} />
          ) : (
            <Button title={S.rename} icon="create-outline" tone="ghost" onPress={() => setNaming(list!.name)} />
          )}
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
        {!st.prefs.noteSeen ? <Help>{S.firstNote}</Help> : null}
        {!lines.length ? <Help>{S.needLines}</Help> : null}
        {!CAN_RECORD ? <Help>{S.recordWeb}</Help> : null}

        {lines.length === 0 ? <Text style={[type.body, { color: t.sub, marginTop: 12 }]}>{S.empty}</Text> : null}
        {lines.map((l, i) => (
          <View key={l.id} style={{ borderBottomWidth: 1, borderBottomColor: t.line, paddingVertical: 8 }}>
            {editing?.id === l.id ? (
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                <TextBox value={editing.text} onChangeText={(v) => setEditing({ id: l.id, text: v })} onSubmitEditing={saveEdit} maxLength={MAX_TEXT + 1} accessibilityLabel={S.edit} style={input(t)} autoFocus />
                <RoundButton icon="checkmark" label={S.save} onPress={saveEdit} />
                <RoundButton icon="close" label={S.cancel} onPress={() => { setEditing(null); setProblem(''); }} />
              </View>
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flex: 1, paddingRight: 6 }}>
                  <Text style={[type.body, { color: t.ink }]}>{l.text}</Text>
                  {theme && st.prefs.showPunjabi && l.pa ? <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 15, lineHeight: GURMUKHI_LINE(15), color: t.sub }}>{l.pa}</Text> : null}
                  {st.recordings[l.id] ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Icon name="mic" size={14} color={t.icon} />
                      <Text style={[type.small, { color: t.sub }]}>{S.recorded}</Text>
                    </View>
                  ) : null}
                </View>
                {CAN_RECORD ? <RoundButton icon="mic-outline" label={`${S.record}: ${l.text}`} onPress={() => setRecordLine({ id: l.id, text: l.text })} /> : null}
                {list ? (
                  <>
                    <RoundButton icon="create-outline" label={`${S.edit}: ${l.text}`} onPress={() => { setEditing({ id: l.id, text: l.text }); setProblem(''); }} />
                    <RoundButton icon="arrow-up" label={`${S.moveUp}: ${l.text}`} disabled={i === 0} onPress={() => update((s) => moveItem(s, list.id, i, i - 1))} />
                    <RoundButton icon="arrow-down" label={`${S.moveDown}: ${l.text}`} disabled={i === lines.length - 1} onPress={() => update((s) => moveItem(s, list.id, i, i + 1))} />
                    <RoundButton icon="trash-outline" label={`${S.remove}: ${l.text}`} onPress={() => update((s) => removeItem(s, list.id, l.id))} />
                  </>
                ) : null}
              </View>
            )}
          </View>
        ))}
        {problem ? <Text style={[type.small, { color: t.ink, marginTop: 8 }]} accessibilityLiveRegion="polite">{problem}</Text> : null}

        {list && list.items.length < MAX_ITEMS ? (
          <>
            <Text style={[type.label, { color: t.ink, marginTop: 18, marginBottom: 6 }]}>{S.addLine}</Text>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <TextBox value={text} onChangeText={setText} onSubmitEditing={add} placeholder={S.addLineHint} placeholderTextColor={t.sub} maxLength={MAX_TEXT + 1} accessibilityLabel={S.addLine} style={input(t)} />
              <Button title={S.add} icon="add" onPress={add} />
            </View>
          </>
        ) : null}

        {list ? (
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
