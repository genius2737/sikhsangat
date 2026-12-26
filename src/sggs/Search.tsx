import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { LangHint } from '@/keyboard/LangSwitcher';
import { toGurmukhi } from '@/keyboard/logic';
import { useContent } from '@/content';
import { Icon } from '@/art/Icon';
import { searchFirstLettersPage, type SearchHit } from '@/api/banidb';
import { useChrome } from '@/chrome/useChrome';
import { Button, GURMUKHI_LINE, fonts, type, typo, useIconText, useTheme, radius, MIN_TOUCH } from '@/ui';
import { MIN_QUERY, cleanQuery } from './ang';
import { joinClosingMarks } from '@/reader/closing';
import { AidLines } from '@/reading/AidLines';
import { LanguageChooser } from '@/reading/LanguageChooser';

const DEBOUNCE_MS = 450;

type Status =
  | { kind: 'idle' }
  | { kind: 'short' }
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'done'; hits: SearchHit[]; total: number; page: number; pages: number; more?: 'loading' | 'error' };

// First-letter search across Guru Granth Sahib (BaniDB searchtype 1: the letters may start anywhere in the line).
// Each result shows the line and its Ang; tapping one calls onOpen.
export function FirstLetterSearch({ onOpen }: { onOpen: (hit: SearchHit) => void }) {
  const t = useTheme();
  const it = useIconText();
  const [text, setText] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [attempt, setAttempt] = useState(0);
  const { on } = useContent();
  const ct = useChrome();
  const q =cleanQuery(on('keypads') ? toGurmukhi(text) : text);
  // Answers that arrive after the query changed are dropped.
  const current = useRef('');

  useEffect(() => {
    current.current = q;
    if (!q) { setStatus({ kind: 'idle' }); return; }
    if (q.length < MIN_QUERY) { setStatus({ kind: 'short' }); return; }
    setStatus({ kind: 'loading' });
    const h = setTimeout(() => {
      searchFirstLettersPage(q)
        .then((r) => { if (current.current === q) setStatus({ kind: 'done', ...r }); })
        .catch((e) => {
          if (current.current !== q) return;
          const code = (e as { status?: number })?.status;
          setStatus({ kind: 'error', message: code && code < 500 ? 'BaniDB could not search for that. Check the letters and try again.' : 'Search needs an internet connection. Check it and try again.' }); // English keys, shown through ct
        });
    }, DEBOUNCE_MS);
    return () => clearTimeout(h);
  }, [q, attempt]);

  const more = () => {
    if (status.kind !== 'done' || status.page >= status.pages || status.more === 'loading') return;
    const prev = status;
    setStatus({ ...prev, more: 'loading' });
    searchFirstLettersPage(q, prev.page + 1)
      .then((r) => { if (current.current === q) setStatus({ ...r, kind: 'done', hits: [...prev.hits, ...r.hits] }); })
      .catch(() => { if (current.current === q) setStatus({ ...prev, more: 'error' }); });
  };

  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, borderRadius: radius.field, paddingLeft: 14, minHeight: 48 }}>
        <Icon name="search" size={18} color={t.icon} />
        <TextBox
          value={text}
          onChangeText={setText}
          placeholder={ct('First letters, e.g. ਸਨਕਪ')}
          placeholderTextColor={t.sub}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          accessibilityLabel={ct('Search by the first letter of each word')}
          style={{ flex: 1, color: t.ink, fontFamily: fonts.gurmukhi, fontSize: 17, minHeight: MIN_TOUCH, paddingVertical: 0 }}
        />
        {text ? (
          <Pressable onPress={() => setText('')} accessibilityRole="button" accessibilityLabel={ct('Clear search')} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="close-circle" size={20} color={t.sub} />
          </Pressable>
        ) : null}
      </View>

      <LangHint />
      <View accessibilityLiveRegion="polite" style={{ marginTop: 10 }}>
        {status.kind === 'idle' ? (
          <Text style={[typo('small', ct('Type the first letter of each word of a line, in Gurmukhi (ਸਨਕਪ) or with a GurbaniAkhar keyboard (snkp).')), { color: t.sub }]}>{ct('Type the first letter of each word of a line, in Gurmukhi (ਸਨਕਪ) or with a GurbaniAkhar keyboard (snkp).')}</Text>
        ) : null}
        {status.kind === 'short' ? <Text style={[typo('small', ct('Type at least {n} letters.', { n: MIN_QUERY })), { color: t.sub }]}>{ct('Type at least {n} letters.', { n: MIN_QUERY })}</Text> : null}
        {status.kind === 'loading' ? <ActivityIndicator style={{ marginTop: 8 }} color={t.icon} /> : null}
        {status.kind === 'error' ? (
          <View>
            <Text style={[typo('body', ct(status.message)), { color: t.ink, marginBottom: 10 }]}>{ct(status.message)}</Text>
            <Button title={ct('Try again')} tone="ghost" onPress={() => setAttempt((n) => n + 1)} />
          </View>
        ) : null}
        {status.kind === 'done' && !status.hits.length ? <Text style={[typo('body', ct('No lines start with those letters. Check the order of the letters.')), { color: t.sub }]}>{ct('No lines start with those letters. Check the order of the letters.')}</Text> : null}
        {status.kind === 'done' && status.hits.length ? (
          <Text style={[typo('small', ct('1 line')), { color: t.sub, marginBottom: 6 }]}>{status.total === 1 ? ct('1 line') : ct('{shown} of {total} lines', { shown: status.hits.length, total: status.total })}</Text>
        ) : null}
      </View>
      {status.kind === 'done' && status.hits.length ? <LanguageChooser /> : null}

      {status.kind === 'done'
        ? status.hits.map((h, i) => (
          <Pressable
            key={h.id + ':' + i}
            onPress={() => onOpen(h)}
            accessibilityRole="button"
            accessibilityLabel={`${h.gurmukhi}. ${h.ang != null ? ct('Ang {n}', { n: h.ang }) : ct('Ang unknown')}. ${ct('Opens that Ang.')}`}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: t.line, opacity: pressed ? 0.7 : 1 })}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ color: t.ink, fontFamily: fonts.gurmukhi, fontSize: 20, lineHeight: GURMUKHI_LINE(20) }}>{joinClosingMarks(h.gurmukhi)}</Text>
              <AidLines line={h} lines={2} />
            </View>
            <Text style={[typo('label', ct('Ang {n}', { n: h.ang ?? '–' })), { color: t.sub }]}>{ct('Ang {n}', { n: h.ang ?? '–' })}</Text>
          </Pressable>
        ))
        : null}

      {status.kind === 'done' && status.page < status.pages ? (
        <View style={{ marginTop: 8 }}>
          {status.more === 'error' ? <Text style={[typo('small', ct('Could not load more. Check your connection.')), { color: it, marginBottom: 6 }]}>{ct('Could not load more. Check your connection.')}</Text> : null}
          {status.more === 'loading' ? <ActivityIndicator color={t.icon} /> : <Button title={ct('Show more')} tone="ghost" onPress={more} />}
        </View>
      ) : null}
    </View>
  );
}
