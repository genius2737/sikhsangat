import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { LangHint } from '@/keyboard/LangSwitcher';
import { toGurmukhi } from '@/keyboard/logic';
import { useContent } from '@/content';
import { Ionicons } from '@expo/vector-icons';
import { searchFirstLettersPage, type SearchHit } from '@/api/banidb';
import { Button, fonts, type, useIconText, useTheme } from '@/ui';
import { MIN_QUERY, cleanQuery } from './ang';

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
  const q = cleanQuery(on('keypads') ? toGurmukhi(text) : text);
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
          setStatus({ kind: 'error', message: code && code < 500 ? 'BaniDB could not search for that. Check the letters and try again.' : 'Search needs an internet connection. Check it and try again.' });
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
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, borderRadius: 999, paddingLeft: 14, minHeight: 48 }}>
        <Ionicons name="search" size={18} color={t.icon} />
        <TextBox
          value={text}
          onChangeText={setText}
          placeholder="First letters, e.g. ਸਨਕਪ"
          placeholderTextColor={t.sub}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          accessibilityLabel="Search by the first letter of each word"
          style={{ flex: 1, color: t.ink, fontFamily: fonts.gurmukhi, fontSize: 17, minHeight: 46, paddingVertical: 0 }}
        />
        {text ? (
          <Pressable onPress={() => setText('')} accessibilityRole="button" accessibilityLabel="Clear search" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="close-circle" size={20} color={t.sub} />
          </Pressable>
        ) : null}
      </View>

      <LangHint />
      <View accessibilityLiveRegion="polite" style={{ marginTop: 10 }}>
        {status.kind === 'idle' ? (
          <Text style={[type.small, { color: t.sub }]}>Type the first letter of each word of a line, in Gurmukhi (ਸਨਕਪ) or with a GurbaniAkhar keyboard (snkp).</Text>
        ) : null}
        {status.kind === 'short' ? <Text style={[type.small, { color: t.sub }]}>{`Type at least ${MIN_QUERY} letters.`}</Text> : null}
        {status.kind === 'loading' ? <ActivityIndicator style={{ marginTop: 8 }} color={t.icon} /> : null}
        {status.kind === 'error' ? (
          <View>
            <Text style={[type.body, { color: t.ink, marginBottom: 10 }]}>{status.message}</Text>
            <Button title="Try again" tone="ghost" onPress={() => setAttempt((n) => n + 1)} />
          </View>
        ) : null}
        {status.kind === 'done' && !status.hits.length ? <Text style={[type.body, { color: t.sub }]}>No lines start with those letters. Check the order of the letters.</Text> : null}
        {status.kind === 'done' && status.hits.length ? (
          <Text style={[type.small, { color: t.sub, marginBottom: 6 }]}>{status.total === 1 ? '1 line' : `${status.hits.length} of ${status.total} lines`}</Text>
        ) : null}
      </View>

      {status.kind === 'done'
        ? status.hits.map((h, i) => (
          <Pressable
            key={h.id + ':' + i}
            onPress={() => onOpen(h)}
            accessibilityRole="button"
            accessibilityLabel={`${h.gurmukhi}. Ang ${h.ang ?? 'unknown'}. Opens that Ang.`}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: t.line, opacity: pressed ? 0.7 : 1 })}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ color: t.ink, fontFamily: fonts.gurmukhi, fontSize: 18, lineHeight: 30 }}>{h.gurmukhi}</Text>
              {h.english ? <Text numberOfLines={2} style={[type.small, { color: t.sub }]}>{h.english}</Text> : null}
            </View>
            <View style={{ alignItems: 'center', minWidth: 56, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, backgroundColor: t.sand }}>
              <Text style={[type.overline, { color: t.sub }]}>ANG</Text>
              <Text style={[type.bodyStrong, { color: t.ink }]}>{h.ang ?? '–'}</Text>
            </View>
          </Pressable>
        ))
        : null}

      {status.kind === 'done' && status.page < status.pages ? (
        <View style={{ marginTop: 8 }}>
          {status.more === 'error' ? <Text style={[type.small, { color: it, marginBottom: 6 }]}>Could not load more. Check your connection.</Text> : null}
          {status.more === 'loading' ? <ActivityIndicator color={t.icon} /> : <Button title="Show more" tone="ghost" onPress={more} />}
        </View>
      ) : null}
    </View>
  );
}
