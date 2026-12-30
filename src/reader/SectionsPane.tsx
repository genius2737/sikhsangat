// Sections pane (feat_path_side_pane, off by default): the side list of every ashtpadi / pauri / shabad of a bani, with a
// search box, "where am I", "Continue from here" and "Join at section N". Built from BaniDB's own structure
// (src/reader/sections.ts); the lines are shown exactly as BaniDB gives them, in the script the person picks.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, PanResponder, Pressable, Text, View } from 'react-native';
import { Icon } from '@/art/Icon';
import { SearchField, StateNote } from '@/page/parts';
import { TextBox } from '@/keyboard/Keyboard';
import { ScrollRow } from '@/ScrollRow';
import { EmptySaved } from '@/art';
import { GURMUKHI_LINE, MIN_TOUCH, Pill, fonts, radius, typo, useA11yPass, useTheme } from '@/ui';
import { decorative, gurmukhiLang } from '@/a11y';
import type { Lang } from '@/paath/logic';
import { SCRIPTS, SEARCH_MAX, lineIn, searchLines, sectionByNumber, type PathSection, type ScriptKey, type SectionList, type SectionVerse } from './sections';
import { hindiLine } from './hindi';
import { SECTION_TEXT, sectionName } from './sectionStrings';
import { loadScript, saveScript } from './placeStore';

export type PaneProps = {
  verses: SectionVerse[]; model: SectionList; current: number; // current: position in model.list of the section on screen, -1 for none
  lang: Lang; wide: boolean; still: boolean; follows: boolean; // follows: the section is following a playing recording
  placeVerse: number; // the verse the person marked as where they stopped, -1 for none
  onJump: (verse: number, mark: boolean) => void; onSavePlace: () => void; onClose: () => void;
};

// In a low window (a laptop, a small phone) the choices above the list took half of it, so two sections were in sight. There only
// the search box stays above; the rest stands at the top of the list and scrolls away with it.
const ROOMY = 720;

export function SectionsPane({ verses, model, current, lang, wide, follows, placeVerse, onJump, onSavePlace, onClose }: PaneProps) {
  const t = useTheme();
  const a11y = useA11yPass();
  const L = SECTION_TEXT[lang];
  const [script, setScript] = useState<ScriptKey>('gurmukhi');
  const [q, setQ] = useState('');
  const [join, setJoin] = useState('');
  const [bad, setBad] = useState(false);
  const [saved, setSaved] = useState(false);
  // Decided once, when the pane opens: a keyboard that opens later makes it lower too, and must not move the box being typed in.
  const [low, setLow] = useState<boolean | null>(null);
  const headH = useRef(0);
  const list = useRef<FlatList<PathSection | number>>(null);
  useEffect(() => { loadScript().then((s) => { if (s && (SCRIPTS as string[]).includes(s)) setScript(s as ScriptKey); }); }, []);
  const pick = (s: ScriptKey) => { setScript(s); saveScript(s); };
  const has = useMemo(() => ({ roman: verses.some((v) => v.translit), devanagari: verses.some((v) => v.hindiTranslit), english: verses.some((v) => v.english) }), [verses]);
  const scripts = SCRIPTS.filter((s) => s === 'gurmukhi' || has[s as 'roman']);
  const hits = useMemo(() => (q.trim() ? searchLines(verses, q) : null), [verses, q]);
  const data: (PathSection | number)[] = hits ?? model.list;
  // The pane opens scrolled to the section on screen, and follows it while the audio plays.
  useEffect(() => {
    if (hits || current < 0) return;
    const h = setTimeout(() => { try { list.current?.scrollToIndex({ index: current, viewPosition: 0.3, animated: false }); } catch {} }, 60);
    return () => clearTimeout(h);
  }, [current, hits === null, low]);
  // Swipe to close: a firm swipe toward the screen edge.
  const swipe = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 24 && Math.abs(g.dx) > Math.abs(g.dy) * 2,
    onPanResponderRelease: (_, g) => { if (g.dx < -60) onClose(); },
  }), [onClose]);
  const goJoin = () => {
    const s = sectionByNumber(model, join);
    if (!s) { setBad(true); return; }
    setBad(false); onJump(s.index, true); if (!wide) onClose();
  };
  const jump = (verse: number) => { onJump(verse, true); if (!wide) onClose(); };

  const text = (verse: number, size: number, soft = false) => {
    const v = verses[verse];
    if (!v) return null;
    const s = lineIn(v, script);
    const gur = s === v.gurmukhi && (script === 'gurmukhi' || !has[script as 'roman']);
    const common = { color: soft ? t.sub : t.ink };
    return gur
      ? <Text {...(gurmukhiLang(a11y) as object)} style={{ ...common, fontFamily: fonts.gurmukhi, fontSize: size, lineHeight: GURMUKHI_LINE(size) }}>{s}</Text>
      // By the letters asked for, not by the first sign: a Hindi line with ੴ in it was given the Gurmukhi font, which has no Hindi letters.
      : <Text style={[typo('body', s, size - 2), common, script === 'devanagari' ? { fontFamily: fonts.devanagari } : null, { lineHeight: Math.ceil((size - 2) * (script === 'devanagari' ? 1.9 : 1.65)) }]}>{hindiLine(s)}</Text>;
  };
  const nameOf = (s: PathSection | undefined) => sectionName(L, model, s);
  const most = model.unit ? model.last ?? 0 : model.list.length;
  const joinLabel = model.unit ? L.joinUnit[model.unit] : L.join;
  const caption = (s: PathSection) => {
    if (model.kind === 'page') return L.page(s.page ?? s.n);
    if (model.kind === 'lines') return L.lines(s.index + 1, s.end);
    if (model.kind === 'paragraph' || (s.unit && s.num)) return nameOf(s);
    return '';
  };

  const row = ({ item }: { item: PathSection | number }) => {
    if (typeof item === 'number') {
      const si = model.list.find((s) => item >= s.index && item < s.end) ?? model.list[0];
      return (
        <Pressable onPress={() => jump(item)} accessibilityRole="button" accessibilityLabel={`${nameOf(si)}. ${lineIn(verses[item], script)}`}
          style={({ pressed }) => ({ minHeight: MIN_TOUCH, paddingVertical: 10, paddingHorizontal: 14, gap: 4, borderBottomWidth: 1, borderBottomColor: t.line, opacity: pressed ? 0.6 : 1 })}>
          {nameOf(si) ? <Text style={[typo('small', nameOf(si)), { color: t.sub }]}>{nameOf(si)}</Text> : null}
          {text(item, 18)}
        </Pressable>
      );
    }
    const s = item, on = model.list[current] === s, mine = placeVerse >= s.index && placeVerse < s.end;
    const head = s.title >= 0 ? text(s.title, 14, true) : null;
    // The number in the ring is the bani's own (pauri 25 is 25); a part outside its count has none.
    const mark = model.unit ? (s.num && s.unit === model.unit ? String(s.num) : '') : String(s.n);
    return (
      <Pressable onPress={() => jump(s.index)} accessibilityRole="button"
        accessibilityLabel={[nameOf(s), on ? L.now : '', mine ? L.placeSaved : '', s.title >= 0 ? lineIn(verses[s.title], script) : caption(s), lineIn(verses[s.first], script)].filter(Boolean).join('. ')}
        accessibilityState={{ selected: on }} aria-selected={on}
        style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', gap: 12, paddingVertical: 10, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: t.line, backgroundColor: on ? t.sand : 'transparent', borderLeftWidth: 4, borderLeftColor: on ? t.gold : 'transparent', opacity: pressed ? 0.6 : 1 })}>
        <View style={{ minWidth: 36, height: 36, borderRadius: radius.round, borderWidth: 1, borderColor: on ? t.gold : t.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}>
          <Text style={[typo('small', mark), { color: t.ink, fontFamily: fonts.medium }]}>{mark}</Text>
        </View>
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          {head || caption(s) ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {head}
              {s.own && !s.unit ? <Text style={[typo('small', L.own(s.own)), { color: t.sub }]}>{L.own(s.own)}</Text> : null}
              {(!head || (s.unit && s.num)) && caption(s) ? <Text style={[typo('small', caption(s)), { color: t.sub }]}>{caption(s)}</Text> : null}
            </View>
          ) : null}
          {text(s.first, 18)}
          {on ? <Text style={[typo('small', L.now), { color: t.sub }]}>{follows ? L.playing : L.now}</Text> : null}
        </View>
        {mine ? <View {...decorative(a11y)}><Icon name="bookmark" size={20} color={t.icon} /></View> : null}
      </Pressable>
    );
  };

  const choices = (
    <>
      <Text style={[typo('small', L.searchHint), { color: t.sub }]}>{L.searchHint}</Text>
      {scripts.length > 1 ? (
        <ScrollRow compact contentContainerStyle={{ gap: 6 }}>{/* one line, so the sections themselves stay in sight */}
          {scripts.map((s) => <Pill key={s} label={L.scripts[s]} active={s === script} onPress={() => pick(s)} />)}
        </ScrollRow>
      ) : null}
      {model.list.length > 1 && !hits ? (
        <View style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={[typo('label', joinLabel), { color: t.ink }]}>{joinLabel}</Text>
            <TextBox value={join} onChangeText={(v: string) => { setJoin(v.replace(/[^0-9]/g, '').slice(0, 4)); setBad(false); }} keyboardType="number-pad" inputMode="numeric" placeholder={`1–${most}`}
              accessibilityLabel={joinLabel} placeholderTextColor={t.sub} onSubmitEditing={goJoin} returnKeyType="go"
              style={[typo('body', '1'), { width: 84, minHeight: MIN_TOUCH, color: t.ink, textAlign: 'center', borderWidth: 1, borderColor: bad ? t.danger : t.line, borderRadius: radius.field, backgroundColor: t.sunk }]} />
            <Pill label={L.joinGo} onPress={goJoin} />
          </View>
          {bad ? <Text accessibilityLiveRegion="polite" style={[typo('small', L.joinBad(most)), { color: t.danger }]}>{L.joinBad(most)}</Text> : null}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Pill label={saved ? L.placeSaved : L.savePlace} icon={saved ? 'checkmark' : 'bookmark'} onPress={() => { onSavePlace(); setSaved(true); setTimeout(() => setSaved(false), 2000); }} />
        {placeVerse >= 0 ? <Pill label={L.continueAt(nameOf(model.list.find((s) => placeVerse >= s.index && placeVerse < s.end)) || lineIn(verses[placeVerse], script))} icon="arrow-forward" onPress={() => jump(placeVerse)} /> : null}
      </View>
      {!hits && model.list.length && !(model.kind === 'paragraph' && model.unit) ? <Text style={[typo('small', L.kind[model.kind]), { color: t.sub }]}>{L.kind[model.kind]}</Text> : null}
    </>
  );
  const rows = model.list.length > 0 && !(hits && !hits.length);

  return (
    <View {...swipe.panHandlers} onLayout={(e) => { const h = e.nativeEvent.layout.height; setLow((was) => was ?? h < ROOMY); }} accessibilityViewIsModal={!wide} style={{ flex: 1, backgroundColor: t.bg, borderRightWidth: 1, borderRightColor: t.line }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 16, borderBottomWidth: 1, borderBottomColor: t.line }}>
        <Text accessibilityRole="header" style={[typo('label', L.title), { flex: 1, color: t.ink }]}>{L.title}{model.unit ? ` · ${L.count[model.unit](most)}` : model.list.length ? ` · ${model.list.length}` : ''}</Text>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={L.close} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="close" size={22} color={t.ink} />
        </Pressable>
      </View>
      <View style={{ padding: 12, gap: 10 }}>
        <SearchField value={q} onChangeText={setQ} placeholder={L.search} accessibilityLabel={L.search} />
        {low && rows ? null : choices}
      </View>
      {!model.list.length ? <StateNote art={EmptySaved} body={L.noSections} /> : hits && !hits.length ? <StateNote art={EmptySaved} body={L.none} /> : (
        <FlatList
          ref={list}
          ListHeaderComponent={low ? <View onLayout={(e) => { headH.current = e.nativeEvent.layout.height; }} style={{ paddingHorizontal: 12, paddingBottom: 10, gap: 10 }}>{choices}</View> : null}
          data={data}
          keyExtractor={(x) => (typeof x === 'number' ? 'v' + x : 's' + x.n)}
          renderItem={row}
          initialNumToRender={20}
          windowSize={7}
          keyboardShouldPersistTaps="handled"
          onScrollToIndexFailed={(info) => { list.current?.scrollToOffset({ offset: Math.max(0, (low ? headH.current : 0) + info.averageItemLength * info.index - 120), animated: false }); }}
          ListFooterComponent={hits && hits.length >= SEARCH_MAX ? <Text style={[typo('small', L.capped(SEARCH_MAX)), { color: t.sub, padding: 14 }]}>{L.capped(SEARCH_MAX)}</Text> : null}
        />
      )}
    </View>
  );
}
