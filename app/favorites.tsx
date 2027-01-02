import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { Button, Card, IconChip, ListGroup, ListItem, MIN_TOUCH, Pill, Screen, SectionTitle, space, type, typo, useTheme, type IconName } from '@/ui';
import { ScrollRow } from '@/ScrollRow';
import { QUOTES, SAVED_DESIGN_FLAG, SECTION_ICON, currentPick, pills, quotesShown, shownSections, type Pick } from '@/favourites/savedLayout';
import { dateLocale, useChrome, useChromeLang, useSaid } from '@/chrome/useChrome';
import { localDate } from '@/chrome/dates';
import { Icon } from '@/art/Icon';
import { confirmAction as askConfirm } from '@/ask';
import { EmptySaved } from '@/art';
import { StateNote, Group } from '@/page/parts';
import { useApp } from '@/store';
import { useRecordingChanges } from '@/library/hooks';
import { getHukamnamaOn } from '@/api/banidb';
import { LEGACY_NOTE, dateOfKey, isLegacyKey, loadSaved, orphans } from '@/favourites/savedHukam';
import { NITNEM } from '@/data/nitnem';
import { baniName, plainRoman } from '@/paath/logic';
import { useSakhiIn, useSakhis } from '@/sakhis/hooks';
import { useNamesById } from '@/names/hooks';
import { shortlistIds } from '@/names/logic';
import { usePlaySaved } from '@/favourites/usePlaySaved';
import FavFolders from '@/favourites/FavFolders';
import { useFavFolders } from '@/favourites/FavSheet';
import { kindOf, offersRemove, removeFromFavourites, routeFor } from '@/favourites/logic';
import { useRadioRows } from '@/listen/hooks';
import { allStations, stationGroups, stationIds } from '@/radio/logic';
import { parseReaderKey, targetParams } from '@/sources/logic';
import { granthTitle } from '@/favourites/granthTitle';
import { useRegroup } from '@/structure/regroup';
import { useContent } from '@/content';
import { SavedQuotes } from '@/dailyquote/SavedQuotes';
import { useSavedQuotes } from '@/dailyquote/savedStore';
import { HOME_TITLE } from '@/rakhya/logic';
import { useAboutShabad, useSavedShabads } from '@/rakhya/saved';
import { C as RAKHYA } from '@/rakhya/storage';
import { Dropdown } from '@/dropdown/Dropdown';
import { needsDropdown } from '@/dropdown/logic';
import { baniIn } from '@/nitnem/baniIn';
import { stationTitle } from '@/listen/logic';
import { useRowName } from '@/officiallinks/useRowName';

type Saved = { key: string; kind: string; title: string; note?: string; line?: string; gone?: boolean; legacy?: boolean; icon: IconName; open?: () => void; removable?: boolean };

// "2026-10-22" -> "22 Oct 2026"
function dayLabel(v: string, lang: string) {
  const [y, m, d] = v.split('-').map(Number);
  return y && m && d ? localDate(new Date(y, m - 1, d), dateLocale(lang), { day: 'numeric', month: 'short', year: 'numeric' }) : v;
}

// Saved items are favourite keys "<kind>:<id>": bani, hukamnama, ang, sakhi, name, src (Granths and Banis).
// Recordings, videos and stations come first: they play from here.
const KINDS: { kind: string; label: string }[] = [
  { kind: 'rec', label: 'Recordings' }, // the Library's (track) are in it too
  { kind: 'video', label: 'Videos' },
  { kind: 'radio', label: 'Radio stations' },
  { kind: 'bani', label: 'Nitnem' },
  { kind: 'hukamnama', label: 'Hukamnama' },
  { kind: 'ang', label: 'Guru Granth Sahib' },
  { kind: 'shabad', label: 'Shabads' },
  { kind: 'sakhi', label: 'Stories' },
  { kind: 'name', label: 'Baby names' },
  { kind: 'src', label: 'Granths and Banis' }, // shown as Granths while feat_granths_regroup is on
  { kind: 'rakhya', label: HOME_TITLE },
  { kind: 'other', label: 'Other' },
];

// The Ang of each saved Hukamnama. Items saved before lines were kept get theirs fetched and kept here; copies of
// removed items are cleared. Offline, the list still shows and the item fetches when it is opened.
function useSavedAngs(favorites: string[], ready: boolean) {
  const [angs, setAngs] = useState<Record<string, number | null>>({});
  useEffect(() => {
    if (!ready) return;
    let alive = true;
    (async () => {
      // Nothing is cleared when the list is empty: that may be a list that failed to load.
      const gone = favorites.length ? orphans(await AsyncStorage.getAllKeys(), favorites) : [];
      if (gone.length) await AsyncStorage.multiRemove(gone);
      for (const date of favorites.map(dateOfKey).filter((d): d is string => !!d).slice(-30)) {
        const s = await loadSaved(AsyncStorage, date, getHukamnamaOn).catch(() => null);
        if (!alive) return;
        if (s) setAngs((a) => ({ ...a, [date]: s.ang }));
      }
    })().catch(() => {});
    return () => { alive = false; };
  }, [ready]);
  return angs;
}

export default function Favorites() {
  const regroup = useRegroup();
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  const say = useSaid(), subOf = (s?: string) => (!s ? s : s === 'Unknown' ? ct('Unknown artist') : say(s)); // the folder it stood in is our own words
  const stationName = (st?: { label: string; gurmukhi?: string }, kept = '') => (st ? stationTitle({ kind: 'radio', title: st.label, gurmukhi: st.gurmukhi ?? '' }, lang, ct) : named(kept)); // as Radio names it
  const named = useRowName(); // "Live Recordings" saved from a list is said as the list says it
  const { state, ready, whole, updateFav } = useApp();
  // The note about an old Hukamnama is said only for that row. Titles and notes are already in the app language.
  // The shared confirm box (works on the web too), with its heading and buttons in the app language.
  const confirmAction = (title: string, message: string, okText: string, onOk: () => void, opts: { destructive?: boolean } = {}) =>
    askConfirm(ct(title), message, ct(okText), onOk, { ...opts, cancelText: ct('Cancel') });
  const remove = (x: Saved) => confirmAction('Remove from Saved?', x.legacy ? `${x.title}. ${x.note}` : x.title, 'Remove', () => updateFav((s) => removeFromFavourites(s, x.key)), { destructive: true });
  const angs = useSavedAngs(state.favorites, ready && whole);
  const sakhis = useSakhis();
  const sakhiIn = useSakhiIn();
  const folders = useFavFolders();
  const names = useNamesById(shortlistIds(state.favorites));
  const changes = useRecordingChanges();
  const radioRows = useRadioRows();
  const stations = allStations(stationGroups(radioRows, { group: { title: '', rows: [] }, href: '' }, false));
  // Saved quotes (feat_saved_quotes): the Pangtis saved on the Pangti of the day, below the other saved items.
  const { on } = useContent();
  const quotes = useSavedQuotes();
  const hasQuotes = on('saved_quotes') && quotes.list.length > 0;
  useSavedShabads(); // puts what an older version kept apart (Sankat Mochan Shabad) into this list
  const aboutShabad = useAboutShabad();
  const more = hasQuotes;
  const media = usePlaySaved();
  const [pick, setPick] = useState<Pick>('all'); // the filter pill chosen (feat_design_saved)

  const toItem = (key: string): Saved => {
    const i = key.indexOf(':');
    const kind = i < 0 ? key : key.slice(0, i);
    const v = i < 0 ? '' : key.slice(i + 1);
    switch (kind) {
      case 'bani': {
        const title = NITNEM.find((x) => String(x.id) === v)?.title || baniName(Number(v)); // every BaniDB bani has an English name
        return { key, kind, title: baniIn(lang, v, title), icon: 'book-outline', open: () => router.push({ pathname: '/bani/[id]', params: { id: v, title } }) };
      }
      case 'hukamnama': {
        // A dated item opens the shabad kept for that day. The bare key of very old versions has no date to go by.
        const date = dateOfKey(key);
        // It cannot be turned back into its own shabad, so it says so plainly, opens today's, and can be removed here.
        if (!date || isLegacyKey(key)) return { key, kind, title: ct('Hukamnama, day not known'), note: LEGACY_NOTE, legacy: true, icon: 'sunny-outline', removable: true, open: () => router.push('/hukamnama') };
        return { key, kind, title: ct('Hukamnama, {day}', { day: dayLabel(date, lang) }), note: angs[date] ? ct('Ang {n}', { n: angs[date]! }) : undefined, icon: 'sunny-outline', open: () => router.push({ pathname: '/hukamnama', params: { date } }) };
      }
      case 'ang':
        return { key, kind, title: ct('Ang {n}', { n: v }), icon: 'book', open: () => router.push({ pathname: '/sggs', params: { ang: v } }) };
      case 'sakhi': {
        const story = sakhis.find((s) => s.id === v);
        // A story deleted in the admin opens the detail screen's "not available" message, which links back.
        return { key, kind, title: (story && sakhiIn(story).title) || ct('Story (no longer available)'), icon: 'book-outline', open: () => router.push({ pathname: '/sakhi/[id]', params: { id: v } }) };
      }
      case 'name':
        return { key, kind, title: names.get(v)?.name || ct('Baby name (removed)'), icon: 'heart-outline', open: () => router.push(names.get(v) ? { pathname: '/names', params: { open: v } } : '/names') };
      case 'src': {
        const to = parseReaderKey(key);
        if (to) return { key, kind, title: granthTitle(to, lang, to.kind === 'bani' ? baniIn(lang, to.n) : undefined), icon: 'albums-outline', open: () => router.push({ pathname: '/granths/read', params: targetParams(to) }) };
        return { key, kind: 'other', title: key, icon: 'heart-outline' };
      }
      case 'radio':
        // A station the owner has since hidden still opens Radio, which will not list it.
        return { key, kind, title: stationName(stations.find((s) => stationIds(s).includes(v)), state.favMeta[key]?.title) || ct('Radio station (no longer listed)'), note: state.favMeta[key]?.sub, icon: 'radio-outline', open: () => router.push('/radio') };
      case 'shabad': case 'track': case 'rec': case 'news': case 'lesson': case 'video': case 'pothi': case 'gutka': {
        // Kinds saved with the folder picker (feat_fav_folders): the title was kept when it was saved.
        // A recording the owner removed stays in the list and says so (GET /api/kirtan-removed).
        if (kind === 'track' && changes.removed.has(v)) return { key, kind, title: state.favMeta[key]?.title || ct('Recording'), note: ct('This recording was removed'), gone: true, icon: 'heart-outline' };
        const to = routeFor(key);
        const icon: IconName = kind === 'rec' || kind === 'track' ? 'musical-notes-outline' : kind === 'news' ? 'newspaper-outline' : kind === 'video' ? 'play-circle-outline' : 'heart-outline';
        // A Shabad saved by an older version kept BaniDB's spelling ("har gun baa(n)Te ||"): shown as plain words.
        const kept = state.favMeta[key]?.title || '';
        const title = kind === 'shabad' && /\(n\)|[a-z][A-Z]|\|/.test(kept) ? plainRoman(kept) || kept : kept;
        return { key, kind, title: (title && (kind === 'rec' || kind === 'video') ? named(title) : title) || (kind === 'rec' ? ct('Recording') : key), note: kind === 'track' ? changes.ragi(v, state.favMeta[key]?.sub) : subOf(state.favMeta[key]?.sub), icon, open: to ? () => router.push({ pathname: to.pathname, params: to.params } as never) : undefined };
      }
      case 'rakhya': {
        const r = RAKHYA.byId.get(v), to = routeFor(key), about = r ? aboutShabad(r) : state.favMeta[key];
        return { key, kind, title: about?.title || ct(HOME_TITLE), line: r?.line, note: about?.sub, icon: 'heart-outline', open: to ? () => router.push({ pathname: to.pathname, params: to.params } as never) : undefined };
      }
      default:
        return { key, kind: 'other', title: key, icon: 'heart-outline' };
    }
  };

  // The old Hukamnama's note is put in the app language here, once (its English stays LEGACY_NOTE in savedHukam.ts).
  const items = state.favorites.map(toItem).map((x) => (x.legacy && x.note ? { ...x, note: ct(x.note) } : x));
  if (folders) return <Screen grid><FavFolders items={items.map((i) => ({ ...i, kind: kindOf(i.key) }))} more={more} moreCount={hasQuotes ? quotes.list.length : 0}><SavedQuotes /></FavFolders></Screen>;
  const groups = KINDS.map((g) => {
    // A kind saved while feat_fav_folders was on (a news item, a lesson) still shows, under Other.
    const list = items.filter((x) => x.kind === g.kind || (g.kind === 'rec' && x.kind === 'track') || (g.kind === 'other' && x.kind !== 'track' && !KINDS.some((k) => k.kind === x.kind)));
    // Angs read in book order; everything else in the order it was saved.
    if (g.kind === 'ang') list.sort((a, b) => Number(a.key.slice(4)) - Number(b.key.slice(4)));
    return { ...g, label: ct(regroup && g.kind === 'src' ? 'Granths' : g.label), list };
  }).filter((g) => g.list.length > 0);

  const rowIn = (within: Saved[]) => (saved: Saved) => {
    // A recording, a video or a station plays from here; anything else opens.
    const m = saved.gone ? null : media.look(saved.key, saved.title);
    const x: Saved & { mark?: React.ReactNode; name?: string } = m
      ? { ...saved, removable: true, note: [m.lists && saved.note ? '' : m.note, saved.note].filter(Boolean).join(' · '), mark: m.mark, name: m.label, open: () => { media.press(saved.key, within.map((y) => y.key)); } } : saved;
    return offersRemove(x) ? (
      <View key={x.key}>
        {/* Remove sits beside the row, not inside it: a button inside the row's own button cannot be reached by a
            screen reader (VoiceOver and TalkBack read the row as one button), and nested buttons are invalid on the web. */}
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}><ListItem icon={x.mark ? undefined : x.icon} label={x.title} detail={x.note} a11y={x.name} right={x.mark} onPress={x.open} /></View>
          <Pressable onPress={() => remove(x)} accessibilityRole="button" accessibilityLabel={ct('Remove: {title}', { title: x.title })} hitSlop={4}
            style={({ pressed }) => ({ width: MIN_TOUCH, height: MIN_TOUCH, marginRight: 6, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
            <Icon name="trash" size={22} color={t.icon} />
          </Pressable>
        </View>
        {m?.under}
      </View>
    ) : <ListItem key={x.key} icon={x.icon} label={x.title} detail={x.note} onPress={x.open} />;
  };

  // The Saved screen layout (feat_design_saved): summary card, filter pills, a heading with icon and count per section.
  if (on(SAVED_DESIGN_FLAG)) {
    const nQuotes = hasQuotes ? quotes.list.length : 0;
    const chosen = currentPick(pick, groups, nQuotes);
    // The labels of the groups are already in the app language; "All" and "Saved quotes" come from the layout in English.
    const total = groups.reduce((a, g) => a + g.list.length, 0) + nQuotes;
    const head = {
      headline: ct(total === 1 ? '{n} saved item' : '{n} saved items', { n: total }),
      parts: [...groups.map((g) => `${g.label} ${g.list.length}`), ...(nQuotes ? [`${ct('Saved quotes')} ${nQuotes}`] : [])].join(' · '),
    };
    const choices = pills(groups, nQuotes).map((c) => (c.id === 'all' || c.id === QUOTES ? { ...c, label: ct(c.label) } : c));
    return (
      <Screen grid>
        {items.length === 0 && !more ? (
          <StateNote art={EmptySaved} title={ct('Nothing saved yet')} body={ct('Tap “Save” inside any reader or story, and it waits for you here.')}>
            <Button title={ct('Open Nitnem')} tone="ghost" onPress={() => router.push('/nitnem')} />
          </StateNote>
        ) : (
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: space.md }}>
            <IconChip icon="heart-outline" />
            <View style={{ flex: 1 }} accessible accessibilityLabel={`${head.headline}. ${head.parts}`}>
              <Text accessibilityRole="header" style={[typo('heading', head.headline), { color: t.ink }]}>{head.headline}</Text>
              <Text style={[typo('small', head.parts), { color: t.sub, marginTop: 2 }]}>{head.parts}</Text>
            </View>
          </Card>
        )}
        {choices.length && needsDropdown(choices.length) ? (
          <View style={{ marginVertical: 2 }}>
            <Dropdown label={ct('Show')} value={chosen} choices={choices.map((c) => ({ value: c.id, label: c.label, detail: String(c.count) }))} onChange={setPick} />
          </View>
        ) : choices.length ? (
          <ScrollRow contentContainerStyle={{ gap: space.sm, paddingVertical: 2 }} accessibilityLabel={ct('Show')}>
            {choices.map((c) => (
              <Pill key={c.id} label={`${c.label} ${c.count}`} active={chosen === c.id} onPress={() => setPick(c.id)} accessibilityLabel={`${c.label}, ${c.count}`} />
            ))}
          </ScrollRow>
        ) : null}
        {shownSections(groups, chosen).map((g) => (
          <React.Fragment key={g.kind}>
            <SectionTitle title={`${g.label} · ${g.list.length}`} mark={SECTION_ICON[g.kind] ?? 'heart-outline'} />
            <ListGroup>{g.list.map(rowIn(g.list))}</ListGroup>
          </React.Fragment>
        ))}
        {quotesShown(chosen) ? <SavedQuotes /> : null}
      </Screen>
    );
  }

  return (
    <Screen grid>
      {items.length === 0 && !more ? (
        <StateNote art={EmptySaved} body={ct('Nothing saved yet. Tap “Save” inside any reader or story.')}>
          {on('nitnem') ? <Button title={ct('Open Nitnem')} tone="ghost" onPress={() => router.push('/nitnem')} /> : null}
        </StateNote>
      ) : null}
      {groups.map((g) => (
        <Group key={g.kind} title={g.label}>
          {g.list.map(rowIn(g.list))}
        </Group>
      ))}
      <SavedQuotes />
    </Screen>
  );
}
