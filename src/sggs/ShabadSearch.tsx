import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, Pressable, Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { LangHint } from '@/keyboard/LangSwitcher';
import { toGurmukhi } from '@/keyboard/logic';
import { useContent } from '@/content';
import { Icon } from '@/art/Icon';
import { searchShabadsPage } from '@/api/banidb';
import { ScrollRow } from '@/ScrollRow';
import { Button, GURMUKHI_LINE, Pill, fonts, typo, useIconText, useTheme, radius, MIN_TOUCH } from '@/ui';
import { joinClosingMarks } from '@/reader/closing';
import { AidLines } from '@/reading/AidLines';
import { LanguageChooser } from '@/reading/LanguageChooser';
import { t as tr } from '@/search/logic';
import { useSearchHistory } from '@/search/hooks';
import { useChrome } from '@/chrome/useChrome';
import { mixedFace } from './face';
import { linesOf } from './subjects';
import { LETTER_ROW, MODES, S, addPage, failureOf, noneText, plan, type Hit, type Mode, type Page } from '@/search/firstletter';

const DEBOUNCE_MS = 450;

type Status =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'error'; failure: 'rejected' | 'offline' }
  | ({ kind: 'done'; more?: 'loading' | 'error' } & Page);

// Shabad search (feat_search_firstletter): the first letter of each word, a whole word, or an Ang number, in one box.
// A line opens at its Ang; an Ang number opens that Ang. onOpen and onAng are the reader's own (app/sggs.tsx).
// `word`: only the lines that have this Gurmukhi word, with no box (Shabads by subject); give it a key of its own.
export function ShabadSearch({ onOpen, onAng, word }: { onOpen: (hit: Hit) => void; onAng: (ang: number) => void; word?: string }) {
  const t = useTheme();
  const it = useIconText();
  const { on } = useContent();
  const { lang } = useSearchHistory();
  const ct = useChrome();
  const [mode, setMode] = useState<Mode>(word ? 'word' : 'letters');
  const [text, setText] = useState(word ?? '');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [attempt, setAttempt] = useState(0);
  const p = useMemo(() => plan(text, mode, on('keypads') ? toGurmukhi : undefined), [text, mode, on]);
  const key = p.kind === 'search' ? `${p.type}:${p.q}` : '';
  // Answers that arrive after the query changed are dropped.
  const current = useRef('');

  useEffect(() => {
    current.current = key;
    if (p.kind !== 'search') { setStatus({ kind: 'idle' }); return; }
    setStatus({ kind: 'loading' });
    const h = setTimeout(() => {
      searchShabadsPage(p.q, p.type)
        .then((r) => { if (current.current === key) setStatus({ kind: 'done', ...r }); })
        .catch((e) => { if (current.current === key) setStatus({ kind: 'error', failure: failureOf(e) }); });
    }, DEBOUNCE_MS);
    return () => clearTimeout(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt]);

  const more = () => {
    if (p.kind !== 'search' || status.kind !== 'done' || status.page >= status.pages || status.more === 'loading') return;
    const prev = status;
    setStatus({ ...prev, more: 'loading' });
    searchShabadsPage(p.q, p.type, prev.page + 1)
      .then((r) => { if (current.current === key) setStatus({ kind: 'done', ...addPage(prev.hits, r) }); })
      .catch(() => { if (current.current === key) setStatus({ ...prev, more: 'error' }); });
  };

  const hits = status.kind !== 'done' ? [] : word ? linesOf(word, status.hits) : status.hits;
  const left = status.kind === 'done' && status.page < status.pages;
  const count = status.kind !== 'done' ? '' : word ? (left ? ct('{n} lines so far', { n: hits.length }) : tr(hits.length === 1 ? S.oneLine : S.lines(hits.length, hits.length), lang))
    : tr(status.total === 1 ? S.oneLine : S.lines(hits.length, status.total), lang);

  const go = () => {
    Keyboard.dismiss();
    if (p.kind === 'ang') onAng(p.ang);
  };

  const pickMode = (m: Mode) => { setMode(m); setStatus({ kind: 'idle' }); };
  const typeLetter = (c: string) => setText((x) => x + c);
  const backspace = () => setText((x) => [...x].slice(0, -1).join(''));
  const hint = <Text style={[typo('small', tr(S.hint[mode], lang)), { color: t.sub, marginTop: mode === 'letters' ? 8 : 0 }, mixedFace(tr(S.hint[mode], lang))]}>{tr(S.hint[mode], lang)}</Text>;
  const message = text.trim() && p.kind === 'none' ? noneText(p.reason, mode, lang) : '';

  return (
    <View>
      {word ? null : <>
      <Text style={[typo('label', tr(S.modeLabel, lang)), { color: t.sub, marginBottom: 6 }]}>{tr(S.modeLabel, lang)}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {MODES.map((m) => <Pill key={m} label={tr(S[m], lang)} active={mode === m} onPress={() => pickMode(m)} accessibilityLabel={`${tr(S.modeLabel, lang)}: ${tr(S[m], lang)}`} />)}
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, borderRadius: radius.field, paddingLeft: 14, minHeight: 48, marginTop: 12 }}>
        <Icon name="search" size={18} color={t.icon} />
        <TextBox
          value={text}
          onChangeText={setText}
          onSubmitEditing={go}
          placeholder={tr(S.placeholder[mode], lang)}
          placeholderTextColor={t.sub}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType={mode === 'ang' ? 'go' : 'search'}
          keyboardType={mode === 'ang' ? 'number-pad' : 'default'}
          accessibilityLabel={tr(S.inputLabel[mode], lang)}
          style={[{ flex: 1, color: t.ink, fontFamily: fonts.gurmukhi, fontSize: 17, minHeight: MIN_TOUCH, paddingVertical: 0 }, mixedFace(tr(S.placeholder[mode], lang))]}
        />
        {text ? (
          <Pressable onPress={() => setText('')} accessibilityRole="button" accessibilityLabel={tr(S.clear, lang)} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="close-circle" size={20} color={t.sub} />
          </Pressable>
        ) : null}
      </View>
      <LangHint />

      {/* It speaks of "the letters below", so it stands above them. */}
      {mode === 'letters' && !text.trim() ? hint : null}
      {mode === 'letters' ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
          <ScrollRow compact style={{ flex: 1 }} contentContainerStyle={{ gap: 6 }} accessibilityLabel={tr(S.lettersRow, lang)}>
            {LETTER_ROW.map((c) => (
              <Pressable
                key={c}
                onPress={() => typeLetter(c)}
                accessibilityRole="button"
                accessibilityLabel={c}
                style={({ pressed }) => ({ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', borderRadius: radius.field, borderWidth: 1, borderColor: t.line, backgroundColor: pressed ? t.sand : t.card })}
              >
                <Text style={{ color: t.ink, fontFamily: fonts.gurmukhi, fontSize: 22, lineHeight: GURMUKHI_LINE(22) }}>{c}</Text>
              </Pressable>
            ))}
          </ScrollRow>
          {text ? (
            <Pressable onPress={backspace} accessibilityRole="button" accessibilityLabel={tr(S.backspace, lang)} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="backspace" size={22} color={t.icon} />
            </Pressable>
          ) : null}
        </View>
      ) : null}
      </>}

      <View accessibilityLiveRegion="polite" style={{ marginTop: 10 }}>
        {mode !== 'letters' && !text.trim() ? hint : null}
        {message ? <Text style={[typo('small', message), { color: t.sub }]}>{message}</Text> : null}
        {p.kind === 'ang' ? <Button title={tr(S.openAng(p.ang), lang)} onPress={go} /> : null}
        {status.kind === 'loading' ? <ActivityIndicator style={{ marginTop: 8 }} color={t.icon} /> : null}
        {status.kind === 'error' ? (
          <View>
            <Text style={[typo('body', tr(S[status.failure], lang)), { color: t.ink, marginBottom: 10 }]}>{tr(S[status.failure], lang)}</Text>
            <Button title={tr(S.retry, lang)} tone="ghost" onPress={() => setAttempt((n) => n + 1)} />
          </View>
        ) : null}
        {status.kind === 'done' && !hits.length && !(word && left) ? <Text style={[typo('body', tr(S.noMatch, lang)), { color: t.sub }]}>{tr(S.noMatch, lang)}</Text> : null}
        {hits.length ? <Text style={[typo('small', count), { color: t.sub, marginBottom: 6 }]}>{count}</Text> : null}
      </View>
      {hits.length ? <LanguageChooser /> : null}

      {hits.map((h, i) => (
        <Pressable
          key={h.id + ':' + i}
          onPress={() => onOpen(h)}
          accessibilityRole="button"
          accessibilityLabel={S.hitLabel(h.gurmukhi, h.ang, lang)}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: t.line, opacity: pressed ? 0.7 : 1 })}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ color: t.ink, fontFamily: fonts.gurmukhi, fontSize: 20, lineHeight: GURMUKHI_LINE(20) }}>{joinClosingMarks(h.gurmukhi)}</Text>
            <AidLines line={h} lines={2} />
          </View>
          <Text style={[typo('label', S.angTag(h.ang, lang)), { color: t.sub }]}>{S.angTag(h.ang, lang)}</Text>
        </Pressable>
      ))}

      {status.kind === 'done' && left ? (
        <View style={{ marginTop: 8 }}>
          {status.more === 'error' ? <Text style={[typo('small', tr(S.moreFailed, lang)), { color: it, marginBottom: 6 }]}>{tr(S.moreFailed, lang)}</Text> : null}
          {status.more === 'loading' ? <ActivityIndicator color={t.icon} /> : <Button title={tr(S.more, lang)} tone="ghost" onPress={more} />}
        </View>
      ) : null}
    </View>
  );
}
