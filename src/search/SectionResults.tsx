// The Search screen with feat_search_scopes on: a row of chips saying where to search, and the results grouped by
// section with a count and "See all", which opens that section's own list with the same words. Each section is matched
// exactly as its own list matches (TEXT_OF in ./scopes), so the counts agree.
import React, { useEffect, useMemo, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { Button, ListGroup, Pill, SectionTitle, typo, useTheme } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptySearch } from '@/art/objects';
import { ScrollRow } from '@/ScrollRow';
import { API_URL, useContent } from '@/content';
import { COURSE } from '@/data/course';
import { useEvents } from '@/calendar/hooks';
import { useGurus } from '@/gurus/hooks';
import { useSakhis } from '@/sakhis/hooks';
import { useLearnData } from '@/learn/hooks';
import { useChromeLang, useLesson, useSaid } from '@/chrome/useChrome';
import { useNameSearch } from '@/names/hooks';
import { useRadioRows } from '@/listen/hooks';
import { useAnswering } from '@/listen/useUnavailable';
import { useOfficialLinks } from '@/officiallinks/hooks';
import { useKeepOnWeb } from '@/officiallinks/webPages';
import { useRowName } from '@/officiallinks/useRowName';
import { NITNEM } from '@/data/nitnem';
import { useVyakhyaItems } from '@/vyakhya/Panel';
import { creditLine } from '@/vyakhya/logic';
import { kathaRecordings, kathaText } from '@/vyakhya/found';
import { toHistoric } from '@/review/logic';
import { stationGroups } from '@/radio/logic';
import { RADIO_GROUP, SCREEN_HREF } from '@/amritvela/logic';
import { getJson } from '@/library/api';
import { parseTracks, tracksQuery } from '@/library/logic';
import { cleanPage, pageUrl, toPlayerItem } from '@/kirtanlibrary/logic';
import { BANIS, baniText } from './hooks';
import {
  baniItems, eventItems, findRows, guruItems, nameItems, radioItems, rankFound, sakhiItems, trackItems,
  S, pickChip, t as tr, type Hit, type Item, type Lang, type SourceFilter, belowJump, dedupe, gurbaniFound, withoutStrayNames } from './logic';
import { leadSections, sureSections } from './sectionOrder';
import { ResultRow } from './ResultRow';
import { Dropdown } from '@/dropdown/Dropdown';
import { needsDropdown } from '@/dropdown/logic';
import { SCOPES, SS, TEXT_OF, nameMeanings, resultCount, sectionsFor, seeAll, type Scope, type ScopeId } from './scopes';

// One plain line when nothing is left; with a chip chosen it offers to clear it.
export function NoResults({ lang, onClear }: { lang: Lang; onClear?: () => void }) {
  return <StateNote art={EmptySearch} body={SS.none[lang]} action={onClear ? tr(S.clearFilter, lang) : undefined} onAction={onClear} />;
}

const FIRST = 5;
const MAX_SHOWN = 30;

const useShownScopes = () => {
  const { on } = useContent();
  return SCOPES.filter((s) => !s.flags.length || s.flags.some(on));
};

export function ScopeChips({ scope, lang, onPick }: { scope: ScopeId | 'all'; lang: Lang; onPick: (s: ScopeId | 'all') => void }) {
  const shown = useShownScopes();
  if (needsDropdown(shown.length + 1)) {
    return (
      <View style={{ paddingTop: 12 }}>
        <Dropdown label={SS.chips[lang]} value={scope} choices={[{ value: 'all' as ScopeId | 'all', label: SS.all[lang] }, ...shown.map((s) => ({ value: s.id as ScopeId | 'all', label: s.label[lang] }))]} onChange={onPick} />
      </View>
    );
  }
  return (
    <ScrollRow contentContainerStyle={{ gap: 8, paddingTop: 12 }} accessibilityLabel={SS.chips[lang]}>
      <Pill label={SS.all[lang]} active={scope === 'all'} onPress={() => onPick('all')} />
      {shown.map((s) => <Pill key={s.id} label={s.label[lang]} active={scope === s.id} onPress={() => onPick(pickChip(scope, s.id))} />)}
    </ScrollRow>
  );
}

type Remote = { query: string; total: number; items: Item[]; failed: boolean; near?: boolean } | null;

// The two big lists live on our server: only a count and the first rows come to the phone.
function useRemote(query: string, wanted: boolean, load: (q: string) => Promise<{ total: number; items: Item[]; near?: boolean }>, attempt: number): Remote {
  const [state, setState] = useState<Remote>(null);
  useEffect(() => {
    if (!wanted || query.length < 2) { setState(null); return; }
    let live = true;
    const timer = setTimeout(() => {
      load(query).then((r) => { if (live) setState({ query, ...r, failed: false }); }, () => { if (live) setState({ query, total: 0, items: [], failed: true }); });
    }, 300);
    return () => { live = false; clearTimeout(timer); };
  }, [query, wanted, attempt]); // eslint-disable-line react-hooks/exhaustive-deps
  return wanted && state?.query === query ? state : null;
}

// trimmed: rows were left out here (look-alike baby names on a Gurbani search), so "See all" gives no count that the
// section's own list would not match.
type Section = { scope: Scope; total: number; hits: Hit[]; loading?: boolean; failed?: boolean; open?: boolean; trimmed?: boolean; near?: boolean };

type Props = {
  query: string; lang: Lang; scope: ScopeId | 'all'; source: SourceFilter;
  local: Hit[]; lines: Hit[]; jump: Hit | null;
  onOpen: (it: Item) => void; onRecent: (q: string) => void;
  busy: boolean; // Gurbani lines are still on the way
  onClear?: () => void; // a chip is chosen: how to clear it
  offline: boolean; // the page already says so above, with Try again
  retried: number; // how often that Try again was pressed: it asks here again too
};

export function SectionResults({ query, lang, scope, source, local, lines, jump, onOpen, onRecent, busy, onClear, offline, retried }: Props) {
  const th = useTheme();
  const { content, on } = useContent();
  const shownScopes = useShownScopes();
  const sakhis = useSakhis();
  const gurus = useGurus();
  const events = useEvents();
  const { words } = useLearnData();
  const named = useRowName(), chromeLang = useChromeLang();
  const [lesson, setLesson] = useState(false); // the words of Learn are in the app language
  const say = useSaid('learn'), { meaning } = useLesson(); // as Learn's own search reads them (src/learn/LearnSearch.tsx)
  const radioRows = useAnswering(useRadioRows());
  const kathaAll = useOfficialLinks('katha_links').rows;
  const keepOnWeb = useKeepOnWeb(); // feat_web_hide_pages: the same rows as the Katha list itself
  const katha = useMemo(() => kathaAll.filter(keepOnWeb), [kathaAll, keepOnWeb]);
  const vyakhya = useVyakhyaItems(); // the katha recordings, searched on the Katha page too (src/officiallinks/KathaFound.tsx)
  const names = useNameSearch(query, 'all', '');
  const [again, setAttempt] = useState(0);
  const attempt = again + retried;

  const kirtan = useRemote(query, on('kirtan_library') && !!API_URL && source === 'all', async (q) => {
    const r = await fetch(pageUrl(API_URL!, { q }, content.version, Platform.OS === 'web'));
    const j = r.ok ? await r.json() : null, page = j ? cleanPage(j, API_URL || '') : null;
    if (!page) throw new Error(String(r.status));
    return {
      total: page.total, near: j.near === true, // only spelled like the words (backend/searchkey.js, findRows)
      items: page.items.slice(0, MAX_SHOWN).map((e): Item => ({
        id: 'kirtan:' + toPlayerItem(e).key, kind: 'track', title: e.title, gurmukhi: e.gurmukhi, detail: e.ragi, // where it comes from is on the Credits page (owner, 29 Dec 2026)
        target: { pathname: '/kirtan-library', params: { q: e.title } }, names: [e.title],
      })),
    };
  }, attempt);
  const library = useRemote(query, on('library') && !!API_URL && source === 'all', async (q) => {
    const j = await getJson(`tracks?${tracksQuery({ q, offset: 0, limit: MAX_SHOWN })}`);
    const r = parseTracks(j);
    return { total: r.total, near: (j as { near?: boolean } | null)?.near === true, items: trackItems(r.tracks) };
  }, attempt);

  // Every list the phone holds, as (item, the words its own screen searches).
  const lists = useMemo(() => {
    const row = <T,>(rows: T[], text: (r: T) => string, item: (r: T) => Item | undefined) =>
      rows.flatMap((r) => { const it = item(r); return it ? [{ it, text: text(r) }] : []; });
    const days = new Map(eventItems(events).map((it) => [it.id, it])); // the coming days, each once
    const link = (id: string, title: string, detail: string, pathname: string): Item =>
      ({ id, kind: 'go', title, detail, target: { pathname, params: { q: title } }, names: [title] });
    return {
      banis: row(BANIS.filter((b) => source === 'all' || b.source === source), baniText, (b) => baniItems([b])[0]),
      sakhis: row(sakhis, TEXT_OF.sakhi, (s) => sakhiItems([s])[0]),
      gurus: row(gurus, TEXT_OF.guru, (g) => guruItems([g])[0]),
      learn: [
        ...row(COURSE, (s) => `${TEXT_OF.step(s)} ${say(s.title)}`, (s) => ({ ...link('step:' + s.id, s.title, s.summary, '/learn'), target: { pathname: '/learn/step', params: { n: String(COURSE.indexOf(s)) } } })),
        ...row(words, (w) => `${TEXT_OF.word(w)} ${meaning(w.english)}`, (w) => ({ ...link('word:' + w.id, w.gurmukhi, [w.roman, meaning(w.english)].filter(Boolean).join(' · '), '/learn'), names: [w.gurmukhi, w.roman, w.english] })),
      ],
      calendar: row(events, TEXT_OF.event, (e) => days.get('event:' + e.id)),
      gurdwaras: row(toHistoric(content.historic_gurdwaras), TEXT_OF.gurdwara, (g) => ({ ...link('gurdwara:' + g.id, g.name, `${g.place} · ${g.country}`, '/historic-gurdwaras'), gurmukhi: g.gurmukhi })),
      radio: row(stationGroups(radioRows, { group: RADIO_GROUP, href: SCREEN_HREF }, on('amritvela')).flatMap((g) => g.rows), TEXT_OF.radio,
        (r) => radioItems([{ title: r.detail, rows: [r] }])[0]),
      katha: [
        ...row(katha, (r) => `${named(r.title)} ${TEXT_OF.link(r)}`, (r) => ({ ...link('katha:' + r.id, r.title, say(r.group), '/katha'), title: named(r.title) })),
        ...(on('vyakhya') ? row(kathaRecordings(vyakhya), (it) => kathaText(it, (id) => NITNEM.find((n) => n.id === id)?.title ?? ''), (it) => link('katha:' + it.id, it.title, creditLine(it), '/katha')) : []),
      ],
    };
  }, [content, sakhis, gurus, events, words, radioRows, katha, vyakhya, source, say, meaning, named, lesson]); // eslint-disable-line react-hooks/exhaustive-deps

  // Gurbani was what was looked for: the text names a bani, or a bani or a Gurbani line fits it well.
  const gurbani = useMemo(() => gurbaniFound([...local, ...lines], jump), [local, lines, jump]);
  const sections = useMemo(() => {
    const ranked = (items: Item[]) => rankFound(query, items);
    const all = sectionsFor(shownScopes, scope, source).map((s): Section => {
      if (s.id === 'granths') return { scope: s, total: lines.length, hits: lines, open: true };
      if (s.id === 'kirtan' || s.id === 'library') {
        const r = s.id === 'kirtan' ? kirtan : library;
        const wanted = !!API_URL && query.length >= 2;
        return { scope: s, total: r?.total ?? 0, hits: ranked(r?.items ?? []), loading: wanted && !r, failed: r?.failed, near: r?.near };
      }
      if (s.id === 'names') return { scope: s, total: names.total, hits: ranked(nameItems(names.names.slice(0, MAX_SHOWN))), loading: names.loading, near: findRows(names.names, query, TEXT_OF.name, nameMeanings).near };
      if (s.id === 'other') {
        const hits = local.filter((x) => (x.item.kind === 'go' || x.item.kind === 'person' || x.item.kind === 'vyakhya') && x.item.id !== jump?.item.id);
        return { scope: s, total: hits.length, hits };
      }
      const { rows: found, near } = findRows(lists[s.id], query, (x) => x.text);
      return { scope: s, total: found.length, hits: ranked(found.map((x) => x.it)), near };
    });
    const found = (scope === 'all' ? sureSections(all, query, !!jump) : all).map((s): Section => {
      // In "everywhere", the jump row is already on top, a thing is listed once, and when Gurbani was found baby names
      // stay only on a real name match.
      if (scope !== 'all') return s;
      const once = dedupe(s.hits);
      const kept = withoutStrayNames(once, query, gurbani);
      // Only names left out make the count unknown; a copy or the jump row taken out just lowers it.
      const trimmed = kept.length < once.length;
      const hits = belowJump(kept, jump);
      const total = trimmed ? hits.length : s.total - (s.hits.length - hits.length);
      return { ...s, hits, total, trimmed };
    }).filter((s) => s.total || s.loading || (s.failed && !(offline && scope === 'all')));
    // Everywhere: pages, people and days that the words name come before verses (H35), as in the plain list (groupRank).
    return scope === 'all' ? leadSections(found, query) : found;
  }, [shownScopes.map((s) => s.id).join(), scope, source, query, lines, kirtan, library, names.names, names.total, names.loading, local, lists, jump, gurbani, offline]); // eslint-disable-line react-hooks/exhaustive-deps

  // What the words of Learn mean in Punjabi and Hindi comes with the Learn pages (src/learn/lessonText.ts): read in when such a word
  // is found, or "ਸਮਾਂ" stood in the results with "time" under it until Learn had been opened.
  const learns = chromeLang !== 'en' && sections.some((s) => s.scope.id === 'learn');
  useEffect(() => { if (learns && !lesson) import('@/learn/allPages').then(() => setLesson(true), () => {}); }, [learns, lesson]);

  const seeAllOf = (s: Section) => {
    const { id, href } = s.scope;
    if (!href || ((id === 'banis' || id === 'granths') && !on('sources'))) return null;
    return () => { onRecent(query); router.push({ pathname: href, params: { q: query } } as Href); };
  };
  const loading = busy || sections.some((s) => s.loading);

  return (
    <View accessibilityLiveRegion="polite">
      {jump && scope === 'all' ? <View style={{ marginTop: 8 }}><ListGroup><ResultRow it={jump.item} lang={lang} jump onOpen={onOpen} /></ListGroup></View> : null}
      {sections.map((s) => {
        const to = seeAllOf(s);
        const shown = s.hits.slice(0, scope === 'all' && to ? FIRST : MAX_SHOWN);
        return (
          <View key={s.scope.id}>
            <SectionTitle title={`${s.scope.label[lang]}${s.total ? ` (${s.total.toLocaleString('en-IN')})` : ''}`} />
            {s.loading && !s.total ? <Text style={[typo('small', SS.searching[lang]), { color: th.sub }]}>{SS.searching[lang]}</Text> : null}
            {s.failed ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
                <Text style={[typo('small', SS.error[lang]), { color: th.sub, flex: 1 }]}>{SS.error[lang]}</Text>
                <Pill label={SS.retry[lang]} icon="refresh" onPress={() => setAttempt((n) => n + 1)} />
              </View>
            ) : null}
            {shown.length ? <ListGroup>{shown.map((x) => <ResultRow key={x.item.id} it={x.item} lang={lang} onOpen={onOpen} />)}</ListGroup> : null}
            {to && s.total ? (
              <Button tone="ghost" onPress={to} title={s.scope.id === 'granths' || s.trimmed || s.total <= shown.length /* all are here already */ ? `${SS.openIn[lang]} ${s.scope.label[lang]}` : seeAll(s.total, s.scope.label, lang)} />
            ) : null}
          </View>
        );
      })}
      {!sections.length && !(jump && scope === 'all') && !loading ? (onClear ? <NoResults lang={lang} onClear={onClear} /> : <StateNote art={EmptySearch} title={SS.none[lang]} body={SS.noneHint[lang]} />) : null}
      {scope !== 'all' && sections[0]?.total ? <Text style={[typo('small', resultCount(sections[0].total, lang)), { color: th.sub, marginTop: 8 }]}>{resultCount(sections[0].total, lang)}</Text> : null}
    </View>
  );
}
