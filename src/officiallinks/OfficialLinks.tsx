import React, { useCallback, useMemo, useState } from 'react';
import { hasSavedCopy, isDeadHere } from '@/links/useWebDead';
import { Pressable, Text, View } from 'react-native';
import { Button, ListGroup, P, radius, SectionTitle, type, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { EmptySearch } from '@/art';
import { PlayMark, Tabs } from '@/listen/page';
import { EntryRow, StateNote } from '@/page/parts';
import { SearchBox } from '@/library/components';
import { useListen } from '@/listen/PlayerProvider';
import { useOfficialLinks } from './hooks';
import { API_URL, useContent } from '@/content';
import { useChrome, useChromeLang, useSaid } from '@/chrome/useChrome';
import { FIRST_ROWS, PAGE_NAMES, REVIEW_SECTIONS, TEXT, buttonText, detailOf, eventIn, groupsOf, sectionCounts, sectionLabel, sectionName, sectionsOf, plan, tapAction, toPlayerItem, type LinkRow, type ListId } from './logic';
import { useRowName } from './useRowName';
import { openLink } from '@/links/open';
import { plainName } from '@/links/videoWords';
import { opensAsRecordings } from '@/pageaudio/logic';
import { useInPage, useRowPlay } from '@/inpage/hooks';
import { InPageMark } from '@/inpage/Mark';
import { onPhoneNote } from '@/inpage/logic';
import { useKeepOnWeb } from './webPages';
import { useSavedPages } from '@/savedpages/store';
import { useAppLang } from '@/onboarding/store';
import { Platform } from 'react-native';
import { shownOn } from '@/links/logic';
import { embedFor } from '@/links/embed';
import { ScopedBox, useScopeQuery, useScopesOn } from '@/search/Scoped';
import { TEXT_OF } from '@/search/scopes';
import { closestFirst, filterRows } from '@/search/logic';
import { WithSave } from '@/favourites/FavSheet';
import { saveLink, saveListen } from '@/favourites/recordings';
import { KathaFound, useKathaFound } from './KathaFound';
import { LABELS } from '@/sikhnetplay/logic';

const FOLD_FROM = 4; // more groups than this stand as rows that open

// One list of official links (SikhNet Play, SikhLive.com), grouped by sub-section, with section tabs when the list has
// more than one, a search box for longer lists, and the credit line. Used inside the Kirtan library, Katha, Videos and
// more, Paath and Gurus screens. A tap opens the official site (or plays an official stream in the player bar).
// sectionTop: something shown at the top of one section (History puts the app's own Gurus timeline in The 10 Guru Sahib).
export function OfficialLinks({ list, heading, intro, sectionTop }: { list: ListId; heading?: string; intro?: string; sectionTop?: Record<string, React.ReactNode> }) {
  const th = useTheme();
  const ct = useChrome();
  const say = useSaid(); // the names of the groups, which are our own words (src/chrome/pageStrings.ts)
  const chromeLang = useChromeLang();
  const named = useRowName(); // a row of plain words, and a bani, in the app language
  const { rows: all, state } = useOfficialLinks(list);
  // On the web, rows whose site forbids being shown inside other sites are hidden (they open inside the phone app's
  // own viewer). Nothing on this list opens outside the app (owner, 30 Nov 2026).
  // A row with a saved copy (src/savedpages, such as a sikh-history.com page) is listed: the app's own reader shows it.
  const { content, online } = useContent();
  // hasSaved: the list of saved pages, so the rows are worked out again when it arrives.
  const { has: hasSaved } = useSavedPages();
  const listed = useMemo(() => all.filter((r) => shownOn(Platform.OS, r.url, !!embedFor(r.url), hasSaved(r.url)) || !isDeadHere(r.url)), [all, hasSaved]);
  // feat_web_hide_pages (off by default), website only: rows the website can neither play nor show are left out and
  // counted in one line at the end, instead of each ending on a "cannot be shown" card. The phone app lists them all.
  // History too (owner, 20 Dec 2026: no row on the website ends on that card); a section with its own top (the Gurus
  // timeline) stays even when the website leaves all its rows out.
  const keep = useKeepOnWeb();
  const lang = useAppLang();
  // History rows open as the page itself (asPage), which the website cannot show for any site, SikhLive.com included:
  // there only a page the app keeps a saved copy of stays.
  const rows = useMemo(() => listed.filter(keep).filter((r) => !(list === 'history_links' && Platform.OS === 'web' && !hasSavedCopy(r.url))), [listed, keep, list, hasSaved]); // eslint-disable-line react-hooks/exhaustive-deps
  // Every row the website leaves out is counted (also those of sites that refuse to be shown), so the number is true.
  const onPhone = onPhoneNote(all.length - rows.length, lang);
  const { item: current, phase, play, toggle } = useListen();
  const rowPlayOf = useRowPlay(); // feat_inpage_play; History rows are reading pages, not audio
  const inPage = useInPage();
  const sections = useMemo(() => sectionsOf(list, rows, Object.keys(sectionTop || {})), [list, rows, sectionTop]);
  const counts = useMemo(() => sectionCounts(rows), [rows]);
  const [section, setSection] = useState('');
  const [typed, setQ] = useState('');
  const scopes = useScopesOn();
  const find = useScopeQuery(list);
  const q = scopes ? find.q : typed;
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [failed, setFailed] = useState('');
  // One section left with its own top (History's Gurus timeline on the website) is still shown as that section.
  const active = sections.includes(section) ? section : sections.length > 1 || (sections.length === 1 && !!sectionTop?.[sections[0]]) ? sections[0] : '';
  // A row is found by the name it shows too (ਪੋਡਕਾਸਟ), not only by its source's.
  const textOf = useCallback((r: LinkRow) => { const shown = named(r.title); return shown === r.title ? TEXT_OF.link(r) : `${shown} ${TEXT_OF.link(r)}`; }, [named]);
  const found = useMemo(() => (scopes && q ? closestFirst(filterRows(rows, q, textOf), q, textOf) : null), [scopes, rows, q, textOf]);
  const recordings = useKathaFound(list === 'katha_links' && scopes ? q : ''); // the katha recordings themselves
  const groups = useMemo(() => (found ? groupsOf(found, '') : groupsOf(rows, q.trim() ? '' : active, q)), [found, rows, active, q]);
  const folded = (groups.length > FOLD_FROM || list === 'meditative_links') && !q.trim() && list !== 'history_links'; // Meditative Gurbani is folders, however few
  const drawn = useMemo(() => plan(groups, open, !!q.trim()), [groups, open, q]);
  const gatkaOn = list === 'videos_links' && ['on', 'review'].includes(String(content.config.feat_gatka_turban || ''));
  const gatkaEmpty = gatkaOn && !REVIEW_SECTIONS.some((s) => (counts[s] || 0) > 0);
  // A list with no rows left but a section with its own top (History's Gurus timeline on the website) still shows it.
  const ownTop = active && sectionTop && sectionTop[active] ? <View style={{ marginTop: 12 }}>{sectionTop[active]}</View> : null;
  // The list is on its way (it is no longer in the app's first script): say so, never an empty page.
  if (state === 'loading') return <View style={{ marginTop: 16 }}>{heading ? <SectionTitle title={ct(heading)} /> : null}{ownTop}<StateNote kind="loading" body={ct('Loading')} /></View>;
  if (state === 'failed' && !ownTop) return <StateNote kind="offline" body={ct('No internet connection')} />;
  if (!rows.length && ownTop) return <View style={{ marginTop: 16 }}>{heading ? <SectionTitle title={ct(heading)} /> : null}{ownTop}{onPhone ? <P muted>{onPhone}</P> : null}</View>;
  if (!rows.length) return gatkaEmpty ? <StateNote body={ct(TEXT.reviewEmpty)} /> : onPhone ? <View style={{ marginTop: 16 }}>{heading ? <SectionTitle title={ct(heading)} /> : null}<P muted>{onPhone}</P></View> : null;

  const reading = list === 'history_links';
  // The video after this one in its own folder, for the player's Next (none after the last).
  const nextOf = (r: LinkRow) => {
    const mine = groups.find((g) => g.rows.some((x) => x.id === r.id))?.rows.filter((x) => tapAction(x) === 'embed') ?? [];
    const n = mine[mine.findIndex((x) => x.id === r.id) + 1];
    return n && tapAction(r) === 'embed' ? { title: nameOf(n), go: () => { tap(n); } } : undefined;
  };
  const tap = async (r: LinkRow) => {
    setFailed('');
    if (tapAction(r) === 'play') {
      const it = toPlayerItem(r, list);
      if (current && current.key === it.key) toggle(); else play(it);
      return;
    }
    // History rows are reading pages: they open as the page itself, never as a list of recordings.
    if (!openLink(r.url, { title: nameOf(r), kept: r.title, source: r.credit, asPage: reading, next: nextOf(r) })) setFailed(`${ct(TEXT.failed)} ${r.url}`);
  };

  // The names of the History pages are written in the three languages (src/chrome/pageStrings.ts); a row the owner adds keeps his own words.
  const nameOf = (r: LinkRow) => (reading ? ct(r.title) : named(r.title));
  const linkRow = (r: LinkRow) => {
    const name = nameOf(r);
    const plays = tapAction(r) === 'play';
    const mine = plays && !!current && current.key === toPlayerItem(r).key;
    const playing = mine && phase !== 'paused' && phase !== 'error'; // as the player has it, so a paused one shows Play again
    const detail = detailOf({ ...r, group: '', site: reading ? r.site : '', event: eventIn(r.event, ct, chromeLang) }); // the group is the heading above the row, and every site is named at the end of the list
    const here = rowPlayOf && !plays && list !== 'history_links' ? rowPlayOf(r.url, name) : null;
    const words = here ? here.words : ct(buttonText(r, reading));
    const listens = !reading && !plays && !here?.play && opensAsRecordings(r.url); // opens the recordings of this name
    const under = [detail, reading || (!plays && !here?.play && !listens) ? words : ''].filter(Boolean).join(' · '); // the mark says the rest
    const pressable = (
      <Pressable onPress={() => tap(r)} accessibilityRole={plays || here?.play ? 'button' : 'link'}
        accessibilityLabel={plays ? [ct(playing ? 'Pause {title}' : 'Play {title}', { title: name }), detail].filter(Boolean).join('. ') : here ? [here.name, detail].filter(Boolean).join('. ') : `${name}${detail ? `. ${detail}` : ''}. ${ct(buttonText(r, reading))}`}
        style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 6, paddingVertical: 12, backgroundColor: pressed ? th.sand : 'transparent' })}>
        <View style={{ flex: 1 }}>
          <Text style={[typo('label', name, 16), { color: th.ink }]}>{name}</Text>
          {under ? <Text style={[typo('small', under), { color: th.sub }]}>{under}</Text> : null}
        </View>
        {here?.play ? <InPageMark current={inPage?.url === r.url} />
          : plays ? <PlayMark playing={playing} current={mine} />
          : <Icon name={listens ? 'chevron-forward' : tapAction(r) === 'embed' ? 'play-circle-outline' : 'document-text-outline'} size={20} color={th.icon} />}
      </Pressable>
    );
    if (reading) return <View key={r.id}>{pressable}</View>; // a page to read, not a recording
    const save = plays ? saveListen(toPlayerItem(r, list), API_URL) : saveLink(r.url, r.title, (tapAction(r) === 'embed' && plainName(r.credit)) || r.group || plainName(r.site), { video: list === 'videos_links', server: API_URL });
    return <WithSave key={r.id} item={save} name={name}>{pressable}</WithSave>;
  };

  return (
    <View style={{ marginTop: 16 }}>
      {heading ? <SectionTitle title={ct(heading)} /> : null}
      {intro ? <P muted>{ct(intro)}</P> : null}
      {API_URL && !online && !reading ? <Text accessibilityLiveRegion="polite" style={[typo('small', LABELS[chromeLang].offline), { color: th.ink, backgroundColor: th.sand, borderRadius: radius.card, padding: 12, marginTop: 12 }]}>{LABELS[chromeLang].offline}</Text> : null}
      {sections.length > 1 && !q.trim() ? (
        <Tabs role="button" items={sections.map((x) => ({ key: x, label: sectionLabel(ct(sectionName(x)), counts[x] || 0), a11y: ct('{name} section, {n}', { name: ct(sectionName(x)), n: counts[x] || 0 }) }))} value={active} onChange={setSection} style={{ marginBottom: 4 }} />
      ) : null}
      {!q.trim() && active && sectionTop && sectionTop[active] ? <View style={{ marginTop: 12 }}>{sectionTop[active]}</View> : null}
      {scopes && list === 'katha_links' ? <View style={{ marginTop: 14 }}><ScopedBox scope="katha" query={find.query} setQuery={find.setQuery} count={found && !recordings.searching ? found.length + recordings.total : null} searching={recordings.searching} /></View>
        : scopes && rows.length > 12 ? <View style={{ marginTop: 14 }}><ScopedBox name={PAGE_NAMES[list]} query={find.query} setQuery={find.setQuery} count={found ? found.length : null} /></View>
        : rows.length > 12 ? <View style={{ marginTop: 14 }}><SearchBox value={typed} onChange={setQ} placeholder={ct(TEXT.search)} /></View> : null}
      {failed ? <View style={{ marginTop: 12, backgroundColor: th.sand, borderRadius: radius.chip, padding: 14 }}><Text accessibilityLiveRegion="polite" selectable style={[typo('body', failed), { color: th.ink }]}>{failed}</Text></View> : null}
      {!groups.length && !scopes && !(active && sectionTop && sectionTop[active] && !q.trim()) ? <StateNote art={EmptySearch} body={ct(TEXT.none)} /> : null}
      {groups.map((g, k) => {
        const opened = !!open[g.name];
        // Many names on one page (Dhadi Vaar has a jatha per group): each is one row that opens (owner, 29 Dec 2026: less space).
        if (folded) return (
          <View key={g.name} style={{ marginTop: k ? 0 : 12 }}>
            <EntryRow label={`${say(g.name)}, ${g.rows.length}`} expanded={opened} mark={opened ? 'chevron-up' : 'chevron-down'} onPress={() => setOpen({ ...open, [g.name]: !opened })}>
              <Text style={[typo('label', say(g.name), 16), { color: th.ink }]}>{`${say(g.name)}\u00a0·\u00a0${g.rows.length}`}</Text>
            </EntryRow>
            {opened ? <View style={{ marginVertical: 8 }}><ListGroup>{g.rows.map(linkRow)}</ListGroup></View> : null}
          </View>
        );
        const { shown, more } = drawn[k];
        const groupName = say(g.name);
        return (
          <View key={g.name} style={{ marginTop: 20 }}>
            <Text accessibilityRole="header" style={[typo('heading', groupName, 18, 28), { color: th.ink, marginBottom: 6 }]}>{`${groupName}\u00a0·\u00a0${g.rows.length}`}</Text>
            {shown.length ? <ListGroup>{shown.map(linkRow)}</ListGroup> : null}
            {more || (opened && g.rows.length > FIRST_ROWS) ? (
              <Button title={opened ? ct(TEXT.showLess) : `${ct(TEXT.showAll)} (${g.rows.length})`} tone="ghost" onPress={() => setOpen({ ...open, [g.name]: !opened })} style={{ marginTop: 6 }} />
            ) : null}
          </View>
        );
      })}
      {recordings.q ? <KathaFound found={recordings} /> : null}
      {gatkaEmpty && !q.trim() ? <P muted>{ct(TEXT.reviewEmpty)}</P> : null}
      {onPhone ? <P muted>{onPhone}</P> : null}
    </View>
  );
}
