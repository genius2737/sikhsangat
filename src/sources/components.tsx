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
import { Button, GURMUKHI_LINE, ListGroup, ListItem, Pill, fonts, radius, type, typo, useIconText, useTheme, MIN_TOUCH } from '@/ui';
import { StateNote } from '@/page/parts';
import { useChrome } from '@/chrome/useChrome';
import type { ReaderFollow, ReaderText } from '@/Reader';
import { cleanQuery, MIN_QUERY } from '@/sggs/ang';
import { search, setLang, setPace, useSources, type Last } from './api';
import {
  PACES, SEARCH_SOURCES, SOURCES, lastHref, lastPlace, lineMs, problemOf, unitOf,
  type Hit, type Lang, type SearchSource, type SourceId, type Target,
} from './logic';
import { openTarget, useLoad } from './load';
import { S } from './strings';
import { PageLanguage } from '@/listen/PageLanguage';
import { tr } from '@/paath/logic';
import { useAppLang } from '@/onboarding/store';
import { joinClosingMarks } from '@/reader/closing';
import { ScrollRow } from '@/ScrollRow';
import { Dropdown } from '@/dropdown/Dropdown';
import { needsDropdown } from '@/dropdown/logic';
import { AidLines } from '@/reading/AidLines';
import { LanguageChooser } from '@/reading/LanguageChooser';
import { SS } from '@/search/scopes';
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

// The language of these pages, at their end: they open in the app's own language.
export function LangPicker() {
  const { lang } = useStrings();
  const app = useAppLang();
  return <PageLanguage lang={lang} setLang={(l) => setLang(l, app)} />;
}

export function Message({ text, onRetry, retry }: { text: string; onRetry?: () => void; retry?: string }) {
  return <StateNote kind="error" body={text} action={retry ?? 'Try again'} onAction={onRetry} />;
}

// The place a source was last read at, named in the language of the page now ("Page 39", "Vaar 5", a chapter's own name).
export function lastName(at: Last, L: (typeof S)[Lang]): string {
  const p = at.to ? lastPlace(at.to) : null;
  return !p ? at.label : 'vaar' in p ? (p.vaar === 0 ? L.opening : L.vaarN(p.vaar)) : 'page' in p ? L.pageN(p.page) : L.sectionN(p.section);
}
// Going on where one stopped, first on a source's page: its tile on Granths says "Continue: Page 39", so the page has it.
export function ContinueRow({ src }: { src: SourceId }) {
  const { L, state } = useStrings();
  const at = state.last[src];
  if (!at?.to) return null;
  const to = at.to;
  return <View style={{ marginBottom: 12 }}><ListGroup><ListItem icon="bookmark" label={L.continueAt(lastName(at, L))} onPress={() => router.push(lastHref(to))} /></ListGroup></View>;
}

// A small label naming the source of a line, on every search result (never unlabelled mixing).
export function SourceBadge({ src, lang }: { src: SourceId | null; lang: Lang }) {
  const hideDev = useHideDevNotes();
  const t = useTheme();
  const name = src ? SOURCES[src][lang] : unknownSource(hideDev);
  if (!name) return null; // Hide developer notes: no bare '?' badge
  return (
    <View style={{ alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.mark, backgroundColor: src === 'G' ? t.sand : t.mint, marginTop: 4 }}>
      <Text style={[typo('overline', src && (DEBUG && !hideDev) ? `${src} · ${name}` : name), { color: t.ink }]}>{src && (DEBUG && !hideDev) ? `${src} · ${name}` : name}</Text>
    </View>
  );
}

// The rows of the Nitnem tab use these too, without the rest of this file.
export { openTarget, useLoad };
export function Loading({ err, retry }: { err: unknown; retry: () => void }) {
  const { L } = useStrings();
  const ct = useChrome();
  if (err) return <Message text={L.problems[problemOf(err)]} onRetry={retry} retry={L.retry} />;
  return <StateNote kind="loading" body={ct('Loading…')} />;
}

// The Reader's extras for these screens: Follow along, and labels. The letters and meanings are the ones every Gurbani
// screen shares (src/reading/choice.ts), chosen in the Reader itself.
export function useReaderExtras() {
  const { L, state, lang } = useStrings();
  const follow: ReaderFollow = {
    start: L.follow, stop: L.followStop, note: L.followNote, next: L.nextLine, paceLabel: L.paceLabel,
    pace: state.pace, paces: PACES, paceName: (p) => L.pace(p as (typeof PACES)[number]), setPace: (p) => setPace(p as (typeof PACES)[number]), lineMs,
  };
  const text: Partial<ReaderText> = { credit: L.credit, retry: L.retry, noText: L.noText, sections: L.sections, larivaar: L.aids.larivaar, options: L.textOptions, optionsLabel: L.textOptionsLabel,
    // The bottom bar speaks the same language as the rest of this screen.
    autoScroll: tr('barAuto', lang), stopScroll: tr('barStop', lang), save: tr('barSave', lang), saved: tr('barSaved', lang) };
  return { follow, text, errorOf: (e: unknown) => L.problems[problemOf(e)] };
}

// Where a search hit opens: a page of G, D, B or S at that line, or the shabad of N or R.
export function hitTarget(h: Hit): Target | null {
  if (h.source && ['G', 'D', 'B', 'S'].includes(h.source) && typeof h.ang === 'number') return { kind: 'page', src: h.source, n: h.ang };
  if ((h.source === 'N' || h.source === 'R') && h.shabadId) return { kind: 'shabad', src: h.source, n: h.shabadId };
  return null;
}

// A line of Guru Granth Sahib opens in its own reader, where every other way to an Ang leads: one place, one Saved Ang.
const openHit = (to: Target, line: string) => (to.kind === 'page' && to.src === 'G' ? router.push({ pathname: '/sggs', params: { ang: String(to.n), line } }) : openTarget(to, line));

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
            label={SS.chips[lang]}
            value={src}
            choices={SEARCH_SOURCES.map((s) => ({ value: s, label: s === 'all' ? L.all : sourceChipLabel(s, SOURCES[s][lang], hideDev || !DEBUG) }))}
            onChange={setSrc}
          />
        </View>
      ) : (
        <ScrollRow contentContainerStyle={{ gap: 8, paddingBottom: 10 }}>
          {SEARCH_SOURCES.map((s) => (
            <Pill key={s} label={s === 'all' ? L.all : sourceChipLabel(s, SOURCES[s][lang], hideDev || !DEBUG)} active={s === src} icon={s === src ? 'checkmark' : undefined}
              accessibilityLabel={s === 'all' ? L.all : SOURCES[s][lang]} onPress={() => setSrc(s)} />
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
      {status.kind === 'done' && status.hits.length ? <LanguageChooser /> : null}
      {status.kind === 'done' ? status.hits.map((h, i) => {
        const to = hitTarget(h);
        // A Vaar is called a Vaar here too, as on its own page.
        const where = h.source === 'G' ? ct('Ang {n}', { n: h.ang ?? '' }) : typeof h.ang !== 'number' || !h.source || h.source === 'N' || h.source === 'R' ? ''
          : unitOf(h.source) === 'vaar' ? (h.ang === 0 ? L.opening : L.vaarN(h.ang)) : L.pageN(h.ang);
        return (
          <Pressable
            key={h.id + ':' + i}
            onPress={to ? () => openHit(to, h.id) : undefined}
            disabled={!to}
            accessibilityRole="button"
            accessibilityLabel={`${h.gurmukhi}. ${h.source ? SOURCES[h.source][lang] : ''} ${where}`}
            style={({ pressed }) => ({ minHeight: 56, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: t.line, opacity: pressed ? 0.7 : 1 })}
          >
            <Text style={{ color: t.ink, fontFamily: fonts.gurmukhi, fontSize: 19, lineHeight: GURMUKHI_LINE(19) }}>{joinClosingMarks(h.gurmukhi)}</Text>
            <AidLines line={h} lines={2} />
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

// A number field for a source with many pages or sections (Dasam Bani, Bhai Nand Lal Ji). `hint`: what the number is.
export function PageField({ first, last, hint, onGo }: { first: number; last: number; hint?: string; onGo: (n: number) => void }) {
  const t = useTheme();
  const it = useIconText();
  const { L } = useStrings();
  const says = hint ?? L.pagePlaceholder(first, last);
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
        <TextBox value={v} onChangeText={(x) => { setV(x); setBad(false); }} onSubmitEditing={go} keyboardType="number-pad" returnKeyType="go" placeholder={says} placeholderTextColor={t.sub}
          accessibilityLabel={says}
          style={{ flex: 1, minWidth: 0, minHeight: 48, borderWidth: 1, borderColor: t.line, borderRadius: radius.field, paddingHorizontal: 16, color: t.ink, backgroundColor: t.card, fontFamily: typo('body', says).fontFamily, fontSize: 16 }} />
        <Button title={L.goPage} onPress={go} />
      </View>
      {bad ? <Text style={[typo('small', L.badPage(first, last)), { color: it, marginTop: 6 }]} accessibilityLiveRegion="polite">{L.badPage(first, last)}</Text> : null}
    </View>
  );
}
