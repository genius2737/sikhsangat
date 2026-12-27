// Search (feat_search, off by default): one search box for the whole app. Results appear while typing, grouped by
// type with the best group first; when the text clearly names a screen or a bani, that is the first row and Enter
// (the keyboard's Go key) opens it. With nothing typed: Continue where you left off, recent searches and recently
// opened screens, all kept on this phone only. See docs/SEARCH.md.
import React, { useEffect, useMemo, useState } from 'react';
import { Keyboard, Pressable, Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { LangHint } from '@/keyboard/LangSwitcher';
import { Icon, type IconName } from '@/art/Icon';
import { EmptySearch } from '@/art/objects';
import { NO_OUTLINE, frame } from '@/focusRing';
import { router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { ListGroup, Pill, Screen, SectionTitle, fonts, radius, type, typo, useTheme, MIN_TOUCH, column } from '@/ui';
import { useLines } from '@/display/lines';
import { StateNote } from '@/page/parts';
import { useUndo } from '@/page/Undo';
import { useContent } from '@/content';
import { BANIS, useLocalIndex, useOnlineSearch, useSearchHistory } from '@/search/hooks';
import {
  GROUP, LANGS, S, SOURCES, SOURCE_LABEL, arrange, baniItems, isSource, jumpOf, openedOf, searchIndex, t as tr, titleOf, fromSource, pickChip,
  type Group, type Hit, type Item, type Lang, type Opened, type SourceFilter,
} from '@/search/logic';
import { ResultRow } from '@/search/ResultRow';
import { LanguageChooser } from '@/reading/LanguageChooser';
import { ScrollRow } from '@/ScrollRow';
import { baniIn } from '@/nitnem/baniIn';
import { Fold } from '@/reader/Fold';
import { useScopesOn } from '@/search/Scoped';
import { NoResults, ScopeChips, SectionResults } from '@/search/SectionResults';
import { scopeById, searchIn, sourceAfterScope, type ScopeId } from '@/search/scopes';

const LANG_NAME: Record<Lang, string> = { en: 'English', pa: 'ਪੰਜਾਬੀ', hi: 'हिंदी' };
const FIRST = 5;
const MAX_SHOWN = 30;
const LOCAL_DEBOUNCE_MS = 120;

export default function SearchScreen() {
  const th = useTheme();
  const { on } = useContent();
  const params = useLocalSearchParams<{ source?: string; q?: string; scope?: string }>();
  const h = useSearchHistory();
  const lang = h.lang;
  const [text, setText] = useState(typeof params.q === 'string' ? params.q : '');
  const [source, setSource] = useState<SourceFilter>(isSource(params.source) ? params.source : 'all');
  const [local, setLocal] = useState<Hit[]>([]);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [focused, setFocused] = useState(false);
  const getIndex = useLocalIndex();
  const undo = useUndo(tr(S.undo, lang)); // Clear all is one tap
  const query = text.trim();
  // feat_search_scopes: everywhere ('all') or one section; a section's search button arrives with its own chosen.
  const scopes = useScopesOn();
  const asked = scopeById(String(params.scope ?? ''))?.id ?? 'all';
  const [scope, setScope] = useState<ScopeId | 'all'>(asked);
  useEffect(() => { setScope(asked); if (typeof params.q === 'string') setText(params.q); }, [asked, params.q]);
  const inScope = scopes && scope !== 'all' ? scopeById(scope)! : null;

  // Local results after a short pause; the index is built on the first search, not when the screen opens.
  useEffect(() => {
    if (!query) { setLocal([]); return; }
    const timer = setTimeout(() => setLocal(searchIndex(getIndex(), query, { source })), LOCAL_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query, source, getIndex]);
  useEffect(() => { setOpen({}); }, [query, source]);

  const online = useOnlineSearch(query, source);
  // Filtered again here so a chip changes the list at once, while the new BaniDB lines are still on the way.
  const shownLocal = useMemo(() => fromSource(local, source), [local, source]);
  const lines = useMemo(() => fromSource(online.lines, source), [online.lines, source]);
  const { jump, groups } = useMemo(() => {
    const seen = new Set(shownLocal.map((x) => x.item.id));
    return arrange([...shownLocal, ...lines, ...fromSource(online.tracks, source).filter((x) => !seen.has(x.item.id))], query);
  }, [shownLocal, lines, online.tracks, source, query]);
  // Banis or Gurbani lines in the results, or BaniDB still looking for lines.
  const gurbaniShown = groups.some((g) => g.kind === 'bani' || g.kind === 'line') || online.status === 'loading';
  const pickSource = (s: SourceFilter) => setSource(pickChip(source, s));
  // A type that holds no Gurbani lets go of "Gurbani from": it could only show nothing.
  const pickScope = (s: ScopeId | 'all') => { setScope(s); setSource((now) => sourceAfterScope(s, now)); };
  const clearFilter = source !== 'all' || inScope ? () => { setSource('all'); setScope('all'); } : undefined;

  // A source picked with nothing typed lists that source's banis (the Dasam Granth entry shows Dasam Bani).
  const sourceBanis = useMemo(() => (source !== 'all' && !query ? baniItems(BANIS).filter((b) => b.source === source) : []), [source, query]);

  if (!on('search')) {
    return (<><Stack.Screen options={{ title: tr(S.title, lang) }} /><Screen><Text style={[typo('body', tr(S.off, lang)), { color: th.ink }]}>{tr(S.off, lang)}</Text></Screen></>);
  }

  const go = (it: Item) => {
    if (!it.target) return;
    if ('source' in it.target) { setSource(it.target.source); setScope('all'); setText(''); return; }
    if (query) h.addRecent(query);
    const o = openedOf(it);
    if (o) h.addOpened(o);
    router.push({ pathname: it.target.pathname, params: it.target.params } as Href);
  };
  const reopen = (o: Opened) => router.push({ pathname: o.pathname, params: o.params } as Href);
  const submit = () => {
    if (jump) { go(jump.item); return; }
    if (query) h.addRecent(query);
    Keyboard.dismiss();
  };

  const status = !query ? '' : online.status === 'loading' ? tr(S.searching, lang) : online.status === 'offline' ? tr(S.offline, lang) : online.status === 'error' ? tr(S.error, lang) : '';
  const nothing = !!query && !groups.length && online.status !== 'loading';
  // Amrit Keertan is not in BaniDB's word search: its own screen is the way in.
  const keertan = source === 'A' && on('sources');
  const cont = h.history.opened[0] ?? null;

  return (
    <>
      <Stack.Screen options={{ title: tr(S.title, lang) }} />
      <Screen style={column}>
        <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: th.card, borderRadius: radius.field, minHeight: 52 }, frame(th, focused)]}>
          <Icon name="search" size={20} color={th.icon} />
          <TextBox
            value={text}
            onChangeText={setText}
            onSubmitEditing={submit}
            placeholder={inScope ? searchIn(inScope.label, lang) : tr(S.placeholder, lang)}
            placeholderTextColor={th.sub}
            autoFocus
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="go"
            accessibilityLabel={inScope ? searchIn(inScope.label, lang) : tr(S.inputLabel, lang)}
            accessibilityHint={jump ? `${tr(S.jump, lang)}: ${titleOf(jump.item, lang)}` : undefined}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            style={[{ flex: 1, color: th.ink, fontFamily: fonts.body, fontSize: 17, minHeight: 48, paddingVertical: 0 }, NO_OUTLINE]}
          />
          {text ? (
            <Pressable onPress={() => setText('')} accessibilityRole="button" accessibilityLabel={tr(S.clear, lang)} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="close-circle" size={22} color={th.sub} />
            </Pressable>
          ) : null}
        </View>
        <LangHint />
        {scopes ? <ScopeChips scope={scope} lang={lang} onPick={pickScope} /> : null}

        {/* Seldom changed, so it waits folded and the results stand right under the box. Each chip row says what it is for: the
            words on this screen, where the Gurbani comes from, then the letters and meanings under the lines found. */}
        <Fold label={source === 'all' ? tr(S.options, lang) : `${tr(S.options, lang)}: ${tr(SOURCE_LABEL[source], lang)}`} startOpen={source !== 'all'} style={{ marginTop: 12 }}>
        <Text style={[typo('label', tr(S.language, lang)), { color: th.sub }]}>{tr(S.language, lang)}</Text>
        <ScrollRow contentContainerStyle={{ gap: 8, paddingTop: 6 }} accessibilityLabel={tr(S.language, lang)}>
          {LANGS.map((l) => <Pill key={l} label={LANG_NAME[l]} active={lang === l} onPress={() => h.setLang(l)} accessibilityLabel={`${tr(S.language, l)}: ${LANG_NAME[l]}`} />)}
        </ScrollRow>

        {/* "Gurbani from" only when there is Gurbani to filter (or a source is already chosen, so it can be changed). */}
        {(query && gurbaniShown && (!scopes || scope === 'all' || scope === 'granths' || scope === 'banis')) || source !== 'all' ? (
          <View style={{ marginTop: 12 }}>
            <Text style={[typo('label', tr(S.sourceFilter, lang)), { color: th.sub, marginBottom: 6 }]}>{tr(S.sourceFilter, lang)}</Text>
            <ScrollRow compact contentContainerStyle={{ gap: 8 }}>
              {(['all', ...SOURCES] as SourceFilter[]).map((s) => (
                <Pill key={s} label={tr(SOURCE_LABEL[s], lang)} active={source === s} onPress={() => pickSource(s)} />
              ))}
            </ScrollRow>
          </View>
        ) : null}
        <LanguageChooser style={{ marginTop: 12, marginBottom: 12 }} />
        </Fold>

        <View accessibilityLiveRegion="polite" style={{ marginTop: 12 }}>
          {status ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <Text style={[typo('small', status), { color: th.sub, flex: 1 }]}>{status}</Text>
              {online.status === 'error' || online.status === 'offline' ? <Pill label={tr(S.retry, lang)} onPress={online.retry} icon="refresh" /> : null}
            </View>
          ) : null}
          {nothing && !scopes ? (clearFilter ? <NoResults lang={lang} onClear={clearFilter} /> : <Text style={[typo('body', tr(S.none, lang)), { color: th.ink, marginTop: 8 }]}>{tr(S.none, lang)}</Text>) : null}
          {keertan ? <View style={{ alignItems: 'flex-start', marginTop: 8 }}><Pill label={tr(SOURCE_LABEL.A, lang)} icon="arrow-forward" onPress={() => router.push('/granths/keertan' as Href)} /></View> : null}
        </View>

        {query && scopes ? (
          <SectionResults query={query} lang={lang} scope={scope} source={source} local={shownLocal} lines={lines} jump={jumpOf(shownLocal, query)} onOpen={go} onRecent={h.addRecent} busy={online.status === 'loading'} onClear={clearFilter} />
        ) : null}

        {query && !scopes ? groups.map((g) => (
          <GroupBlock key={g.kind} g={g} lang={lang} jumpId={jump?.item.id ?? null} expanded={!!open[g.kind]} onToggle={() => setOpen((o) => ({ ...o, [g.kind]: !o[g.kind] }))} onOpen={go} />
        )) : null}

        {!query && source !== 'all' ? (
          <>
            <SectionTitle title={tr(SOURCE_LABEL[source], lang)} />
            {sourceBanis.length ? (
              <ListGroup>{sourceBanis.map((it) => <ResultRow key={it.id} it={it} lang={lang} onOpen={go} />)}</ListGroup>
            ) : <NoResults lang={lang} onClear={clearFilter} />}
            <Text style={[typo('small', tr(S.credit, lang)), { color: th.sub, marginTop: 4 }]}>{tr(S.credit, lang)}</Text>
          </>
        ) : null}

        {!query && source === 'all' ? (
          <>
            {cont ? (
              <Pressable onPress={() => reopen(cont)} accessibilityRole="button" accessibilityLabel={`${tr(S.continue, lang)}: ${openedTitle(cont, lang)}`}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12, minHeight: 72, paddingHorizontal: 20, paddingVertical: 12, borderRadius: radius.card, backgroundColor: th.sand, opacity: pressed ? 0.8 : 1 })}>
                <View style={{ flex: 1 }}>
                  <Text style={[typo('small', tr(S.continue, lang)), { color: th.ink }]}>{tr(S.continue, lang)}</Text>
                  <Text style={[typo('heading', openedTitle(cont, lang)), { color: th.ink }]}>{openedTitle(cont, lang)}</Text>
                </View>
                <Icon name="arrow-forward" size={22} color={th.ink} />
              </Pressable>
            ) : null}
            {!h.history.recent.length && !h.history.opened.length ? (
              <StateNote art={EmptySearch} body={tr(S.hint, lang)} />
            ) : null}
            {h.history.recent.length ? (
              <>
                <SectionTitle title={tr(S.recent, lang)} />
                <ListGroup>
                  {h.history.recent.map((r) => (
                    <HistoryRow key={'r:' + r} label={r} lang={lang} onPress={() => setText(r)} onRemove={() => h.removeRecent(r)} />
                  ))}
                </ListGroup>
              </>
            ) : null}
            {h.history.opened.length ? (
              <>
                <SectionTitle title={tr(S.opened, lang)} />
                <ListGroup>
                  {h.history.opened.map((o) => (
                    <HistoryRow key={'o:' + o.key} label={openedTitle(o, lang)} detail={tr(GROUP[o.kind], lang)} lang={lang} onPress={() => reopen(o)} onRemove={() => h.removeOpened(o.key)} />
                  ))}
                </ListGroup>
              </>
            ) : null}
            {undo.bar}
            {h.history.recent.length || h.history.opened.length ? (
              <View style={{ alignItems: 'flex-start', marginTop: 4 }}><Pill label={tr(S.clearAll, lang)} icon="trash-outline" onPress={() => undo.offer(tr(S.cleared, lang), h.clear())} /></View>
            ) : <Text style={[typo('small', tr(S.noHistory, lang)), { color: th.sub, marginTop: 8 }]}>{tr(S.noHistory, lang)}</Text>}
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 20, alignItems: 'flex-start' }}>
              <View style={{ marginTop: 2 }}><Icon name="lock-closed-outline" size={16} color={th.sub} /></View>
              <Text style={[typo('small', tr(S.privacy, lang)), { color: th.sub, flex: 1 }]}>{tr(S.privacy, lang)}</Text>
            </View>
          </>
        ) : null}
      </Screen>
    </>
  );
}

// A bani goes by its name in the app language, as in the results.
const openedTitle = (o: Opened, lang: Lang) => { const bani = /^bani:(\d+)$/.exec(o.key); return o.label ? tr(o.label, lang) : bani ? baniIn(lang, bani[1], o.title) : o.title; };

function GroupBlock({ g, lang, jumpId, expanded, onToggle, onOpen }: { g: Group; lang: Lang; jumpId: string | null; expanded: boolean; onToggle: () => void; onOpen: (it: Item) => void }) {
  const shown = g.hits.slice(0, expanded ? MAX_SHOWN : FIRST);
  const more = g.hits.length > FIRST;
  return (
    <View>
      <SectionTitle title={`${tr(GROUP[g.kind], lang)} (${g.hits.length > MAX_SHOWN ? MAX_SHOWN + '+' : g.hits.length})`} action={more ? tr(expanded ? S.less : S.more, lang) : undefined} onAction={more ? onToggle : undefined} />
      <ListGroup>{shown.map((x) => <ResultRow key={x.item.id} it={x.item} lang={lang} jump={x.item.id === jumpId} onOpen={onOpen} />)}</ListGroup>
      {g.kind === 'line' || g.kind === 'bani' ? <CreditLine lang={lang} /> : null}
    </View>
  );
}

function CreditLine({ lang }: { lang: Lang }) {
  const th = useTheme();
  return <Text style={[typo('small', tr(S.credit, lang)), { color: th.sub, marginTop: -4, marginBottom: 8 }]}>{tr(S.credit, lang)}</Text>;
}

function HistoryRow({ label, detail, lang, onPress, onRemove }: { label: string; detail?: string; lang: Lang; onPress: () => void; onRemove: () => void }) {
  const lines = useLines();
  const th = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56 }}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={detail ? `${label}, ${detail}` : label} style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 16, paddingVertical: 10, minHeight: 56, opacity: pressed ? 0.7 : 1 })}>
        <View style={{ flex: 1 }}>
          <Text style={[typo('label', label, 16), { color: th.ink }]} numberOfLines={lines(1)}>{label}</Text>
          {detail ? <Text style={[typo('small', detail), { color: th.sub }]}>{detail}</Text> : null}
        </View>
      </Pressable>
      <Pressable onPress={onRemove} accessibilityRole="button" accessibilityLabel={`${tr(S.removeFrom, lang)} ${label}`} style={{ width: 52, height: 52, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="close" size={20} color={th.sub} />
      </Pressable>
    </View>
  );
}
