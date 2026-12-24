// Granths and Banis (feat_sources): pieces the screens share. Every label comes from ./strings in the chosen language.
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { LangHint } from '@/keyboard/LangSwitcher';
import { useContent } from '@/content';
import { asciiDigits, toGurmukhi } from '@/keyboard/logic';
import { Icon } from '@/art/Icon';
import { EmptySearch } from '@/art/objects';
import { NO_OUTLINE, frame } from '@/focusRing';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, GURMUKHI_LINE, Pill, fonts, radius, type, typo, useIconText, useTheme, MIN_TOUCH } from '@/ui';
import { StateNote } from '@/page/parts';
import { useChrome } from '@/chrome/useChrome';
import type { ReaderAids, ReaderFollow, ReaderText } from '@/Reader';
import { cleanQuery, MIN_QUERY } from '@/sggs/ang';
import { search, setLang, setPace, toggleAid, useSources, type Aid } from './api';
import {
  LANGS, PACES, SEARCH_SOURCES, SOURCES, aidsOf, lineMs, problemOf, targetParams,
  type Hit, type Lang, type SearchSource, type SourceId, type SourceVerse, type Target,
} from './logic';
import { S } from './strings';
import { tr } from '@/paath/logic';
import { useAppLang } from '@/onboarding/store';
import { joinClosingMarks } from '@/reader/closing';
import { ScrollRow } from '@/ScrollRow';
import { Dropdown } from '@/dropdown/Dropdown';
import { needsDropdown } from '@/dropdown/logic';
import { readerMeaningOrder, shownMeanings, toggleMeaningRow, type MeaningKey } from '@/library/rowsLogic';
import { setMeaningPrefs, useMeaningChoice } from '@/library/kirtanPrefs';
import { DEBUG } from '@/debug';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';
import { dropSourceCodes, sourceChipLabel, unknownSource } from '@/devnotes/logic';

// Hide developer notes: the tables without bare source letters ("BaniDB source D: ..."), made once per language.
const PLAIN: Partial<Record<Lang, (typeof S)[Lang]>> = {};
const plainStrings = (lang: Lang) => (PLAIN[lang] ??= dropSourceCodes(S[lang], true));

export function useStrings() {
  const { state, ready } = useSources();
  const app = useAppLang();
  const hideDev = useHideDevNotes();
  const lang: Lang = state.picked ? state.lang : app;
  return { L: hideDev ? plainStrings(lang) : S[lang], lang, state, ready };
}

export const LANG_NAME: Record<Lang, string> = { pa: 'ਪੰਜਾਬੀ', en: 'English', hi: 'हिन्दी' };
export function LangPicker() {
  const { L, lang } = useStrings();
  return (
    <View accessibilityLabel={L.language} style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
      {LANGS.map((l) => <Pill key={l} label={LANG_NAME[l]} active={l === lang} icon={l === lang ? 'checkmark' : undefined} onPress={() => setLang(l)} />)}
    </View>
  );
}

export function Message({ text, onRetry, retry }: { text: string; onRetry?: () => void; retry?: string }) {
  return <StateNote kind="error" body={text} action={retry ?? 'Try again'} onAction={onRetry} />;
}

// A small label naming the source of a line, on every search result (never unlabelled mixing).
export function SourceBadge({ src, lang }: { src: SourceId | null; lang: Lang }) {
  const hideDev = useHideDevNotes();
  const t = useTheme();
  const name = src ? (lang === 'pa' ? SOURCES[src].pa : SOURCES[src].en) : unknownSource(hideDev);
  if (!name) return null; // Hide developer notes: no bare '?' badge
  return (
    <View style={{ alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.mark, backgroundColor: src === 'G' ? t.sand : t.mint, marginTop: 4 }}>
      <Text style={[typo('overline', src && (DEBUG && !hideDev) ? `${src} · ${name}` : name), { color: t.ink }]}>{src && (DEBUG && !hideDev) ? `${src} · ${name}` : name}</Text>
    </View>
  );
}

// Data loading with the polite BaniDB messages. `run` is called again on retry.
export function useLoad<T>(run: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [err, setErr] = useState<unknown>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    let alive = true;
    setData(null); setErr(null);
    run().then((d) => alive && setData(d)).catch((e) => alive && setErr(e ?? new Error('failed')));
    return () => { alive = false; };
  }, [...deps, n]);
  return { data, err, retry: () => setN((x) => x + 1) };
}
export function Loading({ err, retry }: { err: unknown; retry: () => void }) {
  const { L } = useStrings();
  const ct = useChrome();
  if (err) return <Message text={L.problems[problemOf(err)]} onRetry={retry} retry={L.retry} />;
  return <StateNote kind="loading" body={ct('Loading…')} />;
}

export const openTarget = (t: Target, focus?: string) => router.push({ pathname: '/granths/read', params: { ...targetParams(t), ...(focus ? { focus } : {}) } });

// The Reader's extras for these screens: the aids BaniDB returned for this text, Follow along, and labels.
// The Punjabi, English and Hindi meanings are the switches every reader and Settings share (src/library/kirtanPrefs.ts),
// one meaning until the person chooses; the two transliterations stay this screen's own.
export function useReaderExtras(verses: SourceVerse[] | null) {
  const { L, state, lang } = useStrings();
  const { on } = useContent();
  const has = aidsOf(verses ?? []);
  const mp = shownMeanings(useMeaningChoice(), { pa: has.punjabi, hi: has.hindi, en: has.english });
  const AID_OF: Record<MeaningKey, Aid> = { pa: 'punjabi', hi: 'hindi', en: 'english' };
  const KEY_OF: Partial<Record<Aid, MeaningKey>> = { punjabi: 'pa', hindi: 'hi', english: 'en' };
  const isOn = (k: Aid) => { const m = KEY_OF[k]; return m ? mp[m] : state.aids[k]; };
  const toggle = (k: Aid) => { const m = KEY_OF[k]; if (m) setMeaningPrefs(toggleMeaningRow(mp, m)); else toggleAid(k); };
  const order: Aid[] = [...readerMeaningOrder(on('meanings_punjabi')).map((m) => AID_OF[m]), 'hindiTranslit', 'translit'];
  const shown = { punjabi: has.punjabi && mp.pa, english: has.english && mp.en, hindi: has.hindi && mp.hi, hindiTranslit: has.hindiTranslit && state.aids.hindiTranslit, translit: has.translit && state.aids.translit };
  const aids: ReaderAids = {
    options: order.filter((k) => has[k]).map((k) => ({ key: k, label: L.aids[k], on: isOn(k), toggle: () => toggle(k) })),
    shown,
  };
  const follow: ReaderFollow = {
    start: L.follow, stop: L.followStop, note: L.followNote, next: L.nextLine, paceLabel: L.paceLabel,
    pace: state.pace, paces: PACES, paceName: (p) => L.pace(p as (typeof PACES)[number]), setPace: (p) => setPace(p as (typeof PACES)[number]), lineMs,
  };
  const text: Partial<ReaderText> = { credit: L.credit, retry: L.retry, noText: L.noText, sections: L.sections, larivaar: L.aids.larivaar, options: L.textOptions, optionsLabel: L.textOptionsLabel,
    // The bottom bar speaks the same language as the rest of this screen.
    autoScroll: tr('barAuto', lang), stopScroll: tr('barStop', lang), save: tr('barSave', lang), saved: tr('barSaved', lang) };
  return { aids, follow, text, errorOf: (e: unknown) => L.problems[problemOf(e)] };
}

// Where a search hit opens: a page of G, D, B or S at that line, or the shabad of N or R.
export function hitTarget(h: Hit): Target | null {
  if (h.source && ['G', 'D', 'B', 'S'].includes(h.source) && typeof h.ang === 'number') return { kind: 'page', src: h.source, n: h.ang };
  if ((h.source === 'N' || h.source === 'R') && h.shabadId) return { kind: 'shabad', src: h.source, n: h.shabadId };
  return null;
}

type Status =
  | { kind: 'idle' } | { kind: 'short' } | { kind: 'loading' } | { kind: 'error'; e: unknown }
  | { kind: 'done'; hits: Hit[]; total: number; page: number; pages: number; more?: 'loading' | 'error' };
const DEBOUNCE_MS = 450;

// One search box across every source, with a source filter. Each result carries its source label.
export function SourceSearch() {
  const given = useLocalSearchParams<{ q?: string }>().q; // See all, from the Search screen
  const t = useTheme();
  const it = useIconText();
  const { L, lang } = useStrings();
  const ct = useChrome();
  const [text, setText] = useState(typeof given === 'string' ? given.slice(0, 100) : '');
  useEffect(() => { if (typeof given === 'string') setText(given.slice(0, 100)); }, [given]);
  const [src, setSrc] = useState<SearchSource>('all');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [attempt, setAttempt] = useState(0);
  const [focused, setFocused] = useState(false);
  const { on } = useContent();
  const hideDev = useHideDevNotes(); // the source chips: names, not BaniDB letters
  const q = cleanQuery(on('keypads') ? toGurmukhi(text) : text);
  const current = useRef('');
  const key = `${src}|${q}`;

  useEffect(() => {
    current.current = key;
    if (!q) { setStatus({ kind: 'idle' }); return; }
    if (q.length < MIN_QUERY) { setStatus({ kind: 'short' }); return; }
    setStatus({ kind: 'loading' });
    const h = setTimeout(() => {
      search(q, src).then((r) => { if (current.current === key) setStatus({ kind: 'done', ...r }); })
        .catch((e) => { if (current.current === key) setStatus({ kind: 'error', e }); });
    }, DEBOUNCE_MS);
    return () => clearTimeout(h);
  }, [key, attempt]);

  const more = () => {
    if (status.kind !== 'done' || status.page >= status.pages || status.more === 'loading') return;
    const prev = status;
    setStatus({ ...prev, more: 'loading' });
    search(q, src, prev.page + 1)
      .then((r) => { if (current.current === key) setStatus({ ...r, kind: 'done', hits: [...prev.hits, ...r.hits] }); })
      .catch(() => { if (current.current === key) setStatus({ ...prev, more: 'error' }); });
  };

  return (
    <View>
      {needsDropdown(SEARCH_SOURCES.length) ? (
        <View style={{ paddingBottom: 10 }}>
          <Dropdown
            label={L.search}
            value={src}
            choices={SEARCH_SOURCES.map((s) => ({ value: s, label: s === 'all' ? L.all : sourceChipLabel(s, lang === 'pa' ? SOURCES[s].pa : SOURCES[s].en, hideDev || !DEBUG) }))}
            onChange={setSrc}
          />
        </View>
      ) : (
        <ScrollRow contentContainerStyle={{ gap: 8, paddingBottom: 10 }}>
          {SEARCH_SOURCES.map((s) => (
            <Pill key={s} label={s === 'all' ? L.all : sourceChipLabel(s, lang === 'pa' ? SOURCES[s].pa : SOURCES[s].en, hideDev || !DEBUG)} active={s === src} icon={s === src ? 'checkmark' : undefined}
              accessibilityLabel={s === 'all' ? L.all : lang === 'pa' ? SOURCES[s].pa : SOURCES[s].en} onPress={() => setSrc(s)} />
          ))}
        </ScrollRow>
      )}
      <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: t.card, borderRadius: radius.field, minHeight: 48 }, frame(t, focused)]}>
        <Icon name="search" size={18} color={t.icon} />
        <TextBox
          value={text} onChangeText={setText} placeholder="ਸਨਕਪ / snkp" placeholderTextColor={t.sub}
          autoCapitalize="none" autoCorrect={false} returnKeyType="search" accessibilityLabel={L.search}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          style={[{ flex: 1, color: t.ink, fontFamily: fonts.gurmukhi, fontSize: 17, minHeight: MIN_TOUCH, paddingVertical: 0 }, NO_OUTLINE]}
        />
        {text ? (
          <Pressable onPress={() => setText('')} accessibilityRole="button" accessibilityLabel={ct('Clear')} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="close-circle" size={20} color={t.sub} />
          </Pressable>
        ) : null}
      </View>
      <LangHint />
      <View accessibilityLiveRegion="polite" style={{ marginTop: 10 }}>
        {status.kind === 'idle' ? <Text style={[typo('small', L.searchHelp), { color: t.sub }]}>{L.searchHelp}</Text> : null}
        {status.kind === 'short' ? <Text style={[typo('small', L.searchShort), { color: t.sub }]}>{L.searchShort}</Text> : null}
        {status.kind === 'loading' ? <ActivityIndicator style={{ marginTop: 8 }} color={t.icon} accessibilityLabel={L.searching} /> : null}
        {status.kind === 'error' ? <Message text={L.problems[problemOf(status.e)]} onRetry={() => setAttempt((n) => n + 1)} retry={L.retry} /> : null}
        {status.kind === 'done' && !status.hits.length ? (
          <StateNote art={EmptySearch} body={src === 'A' ? L.keertanSearch : L.noHits} />
        ) : null}
        {status.kind === 'done' && status.hits.length ? <Text style={[typo('small', L.results(status.total)), { color: t.sub, marginBottom: 6 }]}>{L.results(status.total)}</Text> : null}
      </View>
      {status.kind === 'done' ? status.hits.map((h, i) => {
        const to = hitTarget(h);
        const where = h.source === 'G' ? ct('Ang {n}', { n: h.ang ?? '' }) : typeof h.ang === 'number' && h.source && h.source !== 'N' && h.source !== 'R' ? L.pageN(h.ang) : '';
        return (
          <Pressable
            key={h.id + ':' + i}
            onPress={to ? () => openTarget(to, h.id) : undefined}
            disabled={!to}
            accessibilityRole="button"
            accessibilityLabel={`${h.gurmukhi}. ${h.source ? SOURCES[h.source].en : ''} ${where}`}
            style={({ pressed }) => ({ minHeight: 56, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: t.line, opacity: pressed ? 0.7 : 1 })}
          >
            <Text style={{ color: t.ink, fontFamily: fonts.gurmukhi, fontSize: 19, lineHeight: GURMUKHI_LINE(19) }}>{joinClosingMarks(h.gurmukhi)}</Text>
            {h.english ? <Text numberOfLines={2} style={[typo('small', h.english), { color: t.sub }]}>{h.english}</Text> : null}
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <SourceBadge src={h.source} lang={lang} />
              {where ? <Text style={[typo('small', where), { color: t.sub, marginTop: 4 }]}>{where}</Text> : null}
            </View>
          </Pressable>
        );
      }) : null}
      {status.kind === 'done' && status.page < status.pages ? (
        <View style={{ marginTop: 8 }}>
          {status.more === 'error' ? <Text style={[typo('small', L.problems.offline), { color: it, marginBottom: 6 }]}>{L.problems.offline}</Text> : null}
          {status.more === 'loading' ? <ActivityIndicator color={t.icon} /> : <Button title={L.more} tone="ghost" onPress={more} />}
        </View>
      ) : null}
    </View>
  );
}

// A number field for page-numbered sources (Dasam Bani pages).
export function PageField({ first, last, onGo }: { first: number; last: number; onGo: (n: number) => void }) {
  const t = useTheme();
  const it = useIconText();
  const { L } = useStrings();
  const [v, setV] = useState('');
  const [bad, setBad] = useState(false);
  const go = () => {
    const n = Number(asciiDigits(v).trim());
    if (!Number.isInteger(n) || n < first || n > last) { setBad(true); return; }
    setBad(false); onGo(n);
  };
  return (
    <View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextBox value={v} onChangeText={setV} onSubmitEditing={go} keyboardType="number-pad" returnKeyType="go" placeholder={L.pagePlaceholder(first, last)} placeholderTextColor={t.sub}
          accessibilityLabel={L.pagePlaceholder(first, last)}
          style={{ flex: 1, minWidth: 0, minHeight: 48, borderWidth: 1, borderColor: t.line, borderRadius: radius.field, paddingHorizontal: 16, color: t.ink, backgroundColor: t.card, fontFamily: fonts.body, fontSize: 16 }} />
        <Button title={L.goPage} onPress={go} />
      </View>
      {bad ? <Text style={[typo('small', L.badPage(first, last)), { color: it, marginTop: 6 }]} accessibilityLiveRegion="polite">{L.badPage(first, last)}</Text> : null}
    </View>
  );
}
