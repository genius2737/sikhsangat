// The search box of one section (feat_search_scopes, off by default): the same behaviour in every long list. The words
// are searched after a short pause, can be cleared, are counted, and stay when the person goes back. Matching is the
// one matcher (backend/searchkey.js), so Gurmukhi, roman and Hindi spellings all find the row.
import React, { useEffect, useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Pill, type, typo, useTheme } from '@/ui';
import { EmptySearch } from '@/art';
import { StateNote } from '@/page/parts';
import { SearchBox } from '@/library/components';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { filterRows } from './logic';
import { SCOPES_FLAG, SS, noneHint, resultCount, scopeById, searchIn, type ScopeId } from './scopes';
import type { L } from './logic';

export const useScopesOn = () => useContent().on(SCOPES_FLAG);

// Words typed in each section this session: coming back to a list finds them still there.
const memory = new Map<string, string>();

// The words of one section's box. `q` is what to search: trimmed, after the pause. `?q=` (See all) fills the box.
export function useScopeQuery(key: string, delay = 150) {
  const params = useLocalSearchParams<{ q?: string }>();
  const given = typeof params.q === 'string' ? params.q.slice(0, 100) : '';
  const [query, setText] = useState(() => given || memory.get(key) || '');
  const [q, setQ] = useState(() => query.trim());
  const setQuery = (v: string) => { memory.set(key, v); setText(v); };
  useEffect(() => { if (given) setQuery(given); }, [given]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!query.trim()) { setQ(''); return; }
    const timer = setTimeout(() => setQ(query.trim()), delay);
    return () => clearTimeout(timer);
  }, [query, delay]);
  return { query, setQuery, q };
}

// A list the phone already holds: `shown` is every row until there are words, then the rows that match.
// With the switch off `on` is false and `shown` is the list as it was.
export function useScoped<T>(key: string, rows: T[], textOf: (row: T) => string) {
  const on = useScopesOn();
  const s = useScopeQuery(key);
  const active = on && !!s.q;
  const shown = useMemo(() => (active ? filterRows(rows, s.q, textOf) : rows), [active, rows, s.q, textOf]);
  return { ...s, on, active, shown };
}

type BoxProps = {
  scope?: ScopeId; // a section of the Search screen (its chips show); none for a list that is not one
  name?: L; // the page's own name, when it is not the section's name
  query: string;
  setQuery: (v: string) => void;
  count: number | null; // null: not known yet, or this box has no count
  searching?: boolean;
  failed?: 'offline' | 'error' | null;
  onRetry?: () => void;
  placeholder?: string;
  none?: React.ReactNode; // in place of the No results note, when the list knows a better reason
};

// The box with its count, "No results" with a hint, offline and error notes, and the chips that say where it searches:
// only here, or everywhere (the Search screen, with the same words).
export function ScopedBox({ scope, name, query, setQuery, count, searching, failed, onRetry, placeholder, none }: BoxProps) {
  const t = useTheme();
  const lang = useAppLang();
  const { on } = useContent();
  const label = name ?? scopeById(scope!)!.label;
  const typed = !!query.trim();
  return (
    <View style={{ marginBottom: 8 }}>
      <SearchBox value={query} onChange={setQuery} placeholder={placeholder ?? searchIn(label, lang)} label={searchIn(label, lang)} clearLabel={SS.clear[lang]} />
      {scope && on('search') && typed ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <Text style={[typo('small', `${SS.only[lang]}: ${label[lang]}`), { color: t.sub }]}>{`${SS.only[lang]}: ${label[lang]}`}</Text>
          <Pill label={SS.all[lang]} accessibilityLabel={SS.everywhere[lang]} icon="search" onPress={() => router.push({ pathname: '/search', params: { q: query.trim(), scope: 'all' } })} />
        </View>
      ) : null}
      <View accessibilityLiveRegion="polite">
        {!typed ? null : failed ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
            <Text style={[typo('small', SS[failed][lang]), { color: t.sub, flex: 1 }]}>{SS[failed][lang]}</Text>
            {onRetry ? <Pill label={SS.retry[lang]} icon="refresh" onPress={onRetry} /> : null}
          </View>
        ) : searching ? (
          <Text style={[typo('small', SS.searching[lang]), { color: t.sub }]}>{SS.searching[lang]}</Text>
        ) : count === 0 ? (
          none ?? <StateNote art={EmptySearch} title={SS.none[lang]} body={noneHint(query, lang)} />
        ) : count !== null ? (
          <Text style={[typo('label', resultCount(count, lang)), { color: t.sub }]}>{resultCount(count, lang)}</Text>
        ) : null}
      </View>
    </View>
  );
}
