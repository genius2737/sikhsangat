// Search (feat_search, off by default): one search box for the whole app. Results appear while typing, grouped by
// type with the best group first; when the text clearly names a screen or a bani, that is the first row and Enter
// (the keyboard's Go key) opens it. With nothing typed: Continue where you left off, recent searches and recently
// opened screens, all kept on this phone only. See docs/SEARCH.md.
import React, { useEffect, useMemo, useState } from 'react';
import { Keyboard, Pressable, ScrollView, Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { LangHint } from '@/keyboard/LangSwitcher';
import { Icon, type IconName } from '@/art/Icon';
import { EmptySearch } from '@/art/objects';
import { NO_OUTLINE, frame } from '@/focusRing';
import { router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { GText, GURMUKHI_LINE, ListGroup, Pill, Screen, SectionTitle, fonts, radius, type, typo, useTheme, MIN_TOUCH } from '@/ui';
import { useContent } from '@/content';
import { BANIS, useLocalIndex, useOnlineSearch, useSearchHistory } from '@/search/hooks';
import {
  GROUP, LANGS, S, SOURCES, SOURCE_LABEL, arrange, baniItems, isSource, openedOf, searchIndex, t as tr, titleOf,
  type Group, type Hit, type Item, type Lang, type Opened, type SourceFilter,
} from '@/search/logic';

const LANG_NAME: Record<Lang, string> = { en: 'English', pa: 'ਪੰਜਾਬੀ', hi: 'हिंदी' };
const FIRST = 5;
const MAX_SHOWN = 30;
const LOCAL_DEBOUNCE_MS = 120;

export default function SearchScreen() {
  const th = useTheme();
  const { on } = useContent();
  const params = useLocalSearchParams<{ source?: string; q?: string }>();
  const h = useSearchHistory();
  const lang = h.lang;
  const [text, setText] = useState(typeof params.q === 'string' ? params.q : '');
  const [source, setSource] = useState<SourceFilter>(isSource(params.source) ? params.source : 'all');
  const [local, setLocal] = useState<Hit[]>([]);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [focused, setFocused] = useState(false);
  const getIndex = useLocalIndex();
  const query = text.trim();

  // Local results after a short pause; the index is built on the first search, not when the screen opens.
  useEffect(() => {
    if (!query) { setLocal([]); return; }
    const timer = setTimeout(() => setLocal(searchIndex(getIndex(), query, { source })), LOCAL_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query, source, getIndex]);
  useEffect(() => { setOpen({}); }, [query, source]);

  const online = useOnlineSearch(query, source);
  const { jump, groups } = useMemo(() => {
    const seen = new Set(local.map((x) => x.item.id));
    return arrange([...local, ...online.lines, ...online.tracks.filter((x) => !seen.has(x.item.id))], query);
  }, [local, online.lines, online.tracks, query]);

  // A source picked with nothing typed lists that source's banis (the Dasam Granth entry shows Dasam Bani).
  const sourceBanis = useMemo(() => (source !== 'all' && !query ? baniItems(BANIS).filter((b) => b.source === source) : []), [source, query]);

  if (!on('search')) {
    return (<><Stack.Screen options={{ title: tr(S.title, lang) }} /><Screen><Text style={[type.body, { color: th.ink }]}>{tr(S.off, lang)}</Text></Screen></>);
  }

  const go = (it: Item) => {
    if (!it.target) return;
    if ('source' in it.target) { setSource(it.target.source); setText(''); return; }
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
  const cont = h.history.opened[0] ?? null;

  return (
    <>
      <Stack.Screen options={{ title: tr(S.title, lang) }} />
      <Screen style={{ width: '100%', maxWidth: 640, alignSelf: 'center' }}>
        <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: th.card, borderRadius: radius.field, minHeight: 52 }, frame(th, focused)]}>
          <Icon name="search" size={20} color={th.icon} />
          <TextBox
            value={text}
            onChangeText={setText}
            onSubmitEditing={submit}
            placeholder={tr(S.placeholder, lang)}
            placeholderTextColor={th.sub}
            autoFocus
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="go"
            accessibilityLabel={tr(S.inputLabel, lang)}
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

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingTop: 12 }} accessibilityLabel={tr(S.language, lang)}>
          {LANGS.map((l) => <Pill key={l} label={LANG_NAME[l]} active={lang === l} onPress={() => h.setLang(l)} accessibilityLabel={`${tr(S.language, l)}: ${LANG_NAME[l]}`} />)}
        </ScrollView>

        {query || source !== 'all' ? (
          <View style={{ marginTop: 12 }}>
            <Text style={[typo('label', tr(S.sourceFilter, lang)), { color: th.sub, marginBottom: 6 }]}>{tr(S.sourceFilter, lang)}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {(['all', ...SOURCES] as SourceFilter[]).map((s) => (
                <Pill key={s} label={s === 'all' ? tr(SOURCE_LABEL.all, lang) : `${s} · ${tr(SOURCE_LABEL[s], lang)}`} active={source === s} onPress={() => setSource(s)} />
              ))}
            </ScrollView>
          </View>
        ) : null}

        <View accessibilityLiveRegion="polite" style={{ marginTop: 12 }}>
          {status ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <Text style={[typo('small', status), { color: th.sub, flex: 1 }]}>{status}</Text>
              {online.status === 'error' || online.status === 'offline' ? <Pill label={tr(S.retry, lang)} onPress={online.retry} icon="refresh" /> : null}
            </View>
          ) : null}
          {nothing ? <Text style={[typo('body', tr(S.none, lang)), { color: th.ink, marginTop: 8 }]}>{tr(S.none, lang)}</Text> : null}
        </View>

        {query ? groups.map((g) => (
          <GroupBlock key={g.kind} g={g} lang={lang} jumpId={jump?.item.id ?? null} expanded={!!open[g.kind]} onToggle={() => setOpen((o) => ({ ...o, [g.kind]: !o[g.kind] }))} onOpen={go} />
        )) : null}

        {!query && source !== 'all' ? (
          <>
            <SectionTitle title={tr(SOURCE_LABEL[source], lang)} />
            {sourceBanis.length ? (
              <ListGroup>{sourceBanis.map((it) => <ResultRow key={it.id} it={it} lang={lang} onOpen={go} />)}</ListGroup>
            ) : <Text style={[typo('body', tr(S.none, lang)), { color: th.sub }]}>{tr(S.none, lang)}</Text>}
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
              <View style={{ alignItems: 'center', gap: 12, marginTop: 24 }}>
                <EmptySearch style={{ width: '100%', maxWidth: 180 }} />
                <Text style={[typo('body', tr(S.hint, lang)), { color: th.sub, textAlign: 'center' }]}>{tr(S.hint, lang)}</Text>
              </View>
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
            {h.history.recent.length || h.history.opened.length ? (
              <View style={{ alignItems: 'flex-start', marginTop: 4 }}><Pill label={tr(S.clearAll, lang)} icon="trash-outline" onPress={h.clear} /></View>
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

const openedTitle = (o: Opened, lang: Lang) => (o.label ? tr(o.label, lang) : o.title);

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

function ResultRow({ it, lang, jump, onOpen }: { it: Item; lang: Lang; jump?: boolean; onOpen: (it: Item) => void }) {
  const th = useTheme();
  const title = titleOf(it, lang);
  const src = it.source ? tr(SOURCE_LABEL[it.source], lang) : '';
  // Gurmukhi under the title, unless the title already is the Gurmukhi.
  const gurmukhi = it.gurmukhi && it.gurmukhi !== title ? it.gurmukhi : '';
  const detail = it.kind === 'line' && !it.target ? tr(S.noOpen, lang) : it.detail ?? '';
  const spoken = [title, src, detail, jump ? tr(S.jump, lang) : ''].filter(Boolean).join('. ');
  const body = (
    <>
      <View style={{ flex: 1 }}>
        <Text style={[typo('label', title), { color: th.ink, fontSize: 16 }]} numberOfLines={2}>{title}</Text>
        {gurmukhi ? <GText size={17} muted>{gurmukhi}</GText> : null}
        {src ? <Text style={[typo('small', src), { color: th.icon }]}>{src}</Text> : null}
        {detail ? <Text style={[typo('small', detail), { color: th.sub }]} numberOfLines={2}>{detail}</Text> : null}
        {jump ? <Text style={[typo('small', tr(S.jump, lang)), { color: th.ink, marginTop: 2 }]}>{`↵ ${tr(S.jump, lang)}`}</Text> : null}
      </View>
      {it.target ? <Icon name="chevron-forward" size={18} color={th.sub} /> : null}
    </>
  );
  const style = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 12, minHeight: 56, paddingHorizontal: 16, paddingVertical: 10, backgroundColor: jump ? th.sand : undefined };
  if (!it.target) return <View accessible accessibilityLabel={spoken} style={style}>{body}</View>;
  return (
    <Pressable onPress={() => onOpen(it)} accessibilityRole="button" accessibilityLabel={spoken} style={({ pressed }) => [style, pressed && { opacity: 0.8 }]}>
      {body}
    </Pressable>
  );
}

function HistoryRow({ label, detail, lang, onPress, onRemove }: { label: string; detail?: string; lang: Lang; onPress: () => void; onRemove: () => void }) {
  const th = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56 }}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={detail ? `${label}, ${detail}` : label} style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 16, paddingVertical: 10, minHeight: 56, opacity: pressed ? 0.7 : 1 })}>
        <View style={{ flex: 1 }}>
          <Text style={[typo('label', label), { color: th.ink, fontSize: 16 }]} numberOfLines={1}>{label}</Text>
          {detail ? <Text style={[typo('small', detail), { color: th.sub }]}>{detail}</Text> : null}
        </View>
      </Pressable>
      <Pressable onPress={onRemove} accessibilityRole="button" accessibilityLabel={`${tr(S.removeFrom, lang)} ${label}`} style={{ width: 52, height: 52, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="close" size={20} color={th.sub} />
      </Pressable>
    </View>
  );
}
