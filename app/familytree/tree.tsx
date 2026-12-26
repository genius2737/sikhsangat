import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, PanResponder, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useContent } from '@/content';
import { searchAny } from '@/keyboard/logic';
import { IconName, MIN_TOUCH, radius, typo, column, type } from '@/ui';
import { useDisplay } from '@/display/context';
import { Icon } from '@/art/Icon';
import { BigButton, cardWidth, FamilyGate, Field, Notice, NotFound, PersonCard, SwitchRow, T, TakeBack, useRelationText } from '@/familytree/components';
import { currentTree, useFamily, useLook, useWords, type Look } from '@/familytree/hooks';
import { useChromeLang } from '@/chrome/useChrome';
import {
  autoCollapse, displayName, indexTree, layout, lifeYears, relationsFrom, searchPeople, toggleCollapsed, visibleSlice, type Index, type Relation, type Row, type Tree,
} from '@/familytree/logic';
import { printTree, saveBackup } from '@/familytree/files';
import { DEBUG } from '@/debug';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';

const GAP = 8, GROUP_PAD = 8, GROUP_GAP = 14, SIDE = 16;
const groupWidth = (n: number, cw: number) => n * cw + (n - 1) * GAP + GROUP_PAD * 2 + 2; // cards, gaps, padding, 1px border each side
const ZOOMS = [0.6, 0.75, 0.9, 1, 1.15, 1.35, 1.6];
const FOLD_OVER = 80; // trees bigger than this open with big branches folded
const autoFolded = new Set<string>(); // once per tree per app start, so "Open all branches" sticks

export default function TreeScreen() {
  return <FamilyGate><TreeView /></FamilyGate>;
}

function TreeView() {
  const hideDev = useHideDevNotes();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, ready, saveTree, setPrefs } = useFamily();
  const tree = state.trees.find((t) => t.id === id);
  const look = useLook();
  const S = useWords();
  const lang = useChromeLang();
  const relText = useRelationText();
  const { t } = look;
  const { width: winW } = useWindowDimensions();
  const { content } = useDisplay();
  const [zoom, setZoom] = useState(1);
  const [q, setQ] = useState('');
  const three = useContent().on('keypads');
  const [panel, setPanel] = useState(false);
  const [msg, setMsg] = useState<{ text: string; bad?: boolean }>({ text: '' });
  const [height, setHeight] = useState(0);
  // Sideways scroll position in half-screen steps, so cards are swapped in and out only now and then.
  const [band, setBand] = useState(0);

  // Big trees open with branches folded, so only a part is drawn.
  useEffect(() => {
    if (!tree || autoFolded.has(tree.id)) return;
    autoFolded.add(tree.id);
    if (!tree.collapsed.length && Object.keys(tree.people).length > FOLD_OVER) saveTree({ ...tree, collapsed: autoCollapse(tree, tree.rootId, FOLD_OVER) });
  }, [tree, saveTree]);

  const idx = useMemo(() => (tree ? indexTree(tree) : null), [tree]);
  const L = useMemo(() => (tree && idx ? layout(tree, tree.rootId, tree.collapsed, idx) : null), [tree, idx]);
  const rels = useMemo(() => (tree && idx ? relationsFrom(tree, tree.meId, idx) : new Map<string, Relation>()), [tree, idx]);
  const results = useMemo(() => (tree && q.trim() ? searchAny(three, q, (s) => searchPeople(tree, s)) : []), [three, tree, q]);

  // Pinch with two fingers to zoom (Android, iPhone and touch screens); the buttons do the same.
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const pinch = useRef({ dist: 0, start: 1 });
  const responder = useMemo(() => {
    const dist = (e: { nativeEvent: { touches: { pageX: number; pageY: number }[] } }) => {
      const [a, b] = e.nativeEvent.touches;
      return Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY);
    };
    const two = (e: { nativeEvent: { touches: unknown[] } }) => e.nativeEvent.touches.length === 2;
    return PanResponder.create({
      onStartShouldSetPanResponderCapture: two,
      onMoveShouldSetPanResponderCapture: two,
      onPanResponderGrant: (e) => { if (two(e)) pinch.current = { dist: dist(e), start: zoomRef.current }; },
      onPanResponderMove: (e) => {
        if (!two(e)) return;
        if (!pinch.current.dist) { pinch.current = { dist: dist(e), start: zoomRef.current }; return; }
        const z = Math.min(ZOOMS[ZOOMS.length - 1], Math.max(ZOOMS[0], pinch.current.start * (dist(e) / pinch.current.dist)));
        if (Math.abs(z - zoomRef.current) > 0.04) setZoom(Math.round(z * 100) / 100);
      },
      onPanResponderRelease: () => { pinch.current.dist = 0; },
      onPanResponderTerminate: () => { pinch.current.dist = 0; },
    });
  }, []);

  const openPerson = useCallback((pid: string) => router.push({ pathname: '/familytree/person', params: { tree: id, id: pid } }), [id]);
  const toggle = useCallback((pid: string) => { const cur = currentTree(id); if (cur) saveTree(toggleCollapsed(cur, pid)); }, [id, saveTree]);

  if (!ready) return <View style={{ flex: 1, backgroundColor: t.bg }} />;
  if (!tree || !L || !idx) return <NotFound />;

  const cw = cardWidth(zoom, look.scale);
  const rowW = (r: Row) => r.groups.reduce((s, g) => s + groupWidth(g.members.length, cw), 0) + (r.groups.length - 1) * GROUP_GAP + SIDE * 2;
  const area = content ?? winW; // beside the side menu of a computer window
  const widest = Math.max(...L.rows.map(rowW));
  const contentW = Math.max(area, widest);
  const fits = widest <= area; // a tree with room to spare stands in the middle
  const step = (d: number) => { const i = ZOOMS.findIndex((z) => z >= zoom - 0.001); setZoom(ZOOMS[Math.min(ZOOMS.length - 1, Math.max(0, (i < 0 ? 3 : i) + d))]); };
  const half = winW / 2;
  const left = band * half - winW, right = band * half + 2 * winW; // a screen either side of what shows
  const me = displayName(tree.people[tree.meId]) || S.unknownName;
  const count = Object.keys(tree.people).length;
  const small = count <= 3; // a new tree: only what to press next, not the tools of a large one
  const run = async (f: () => Promise<void>, ok: string) => {
    setMsg({ text: '' });
    try { await f(); if (ok) setMsg({ text: ok }); } catch (e) { setMsg({ text: (e as Error).message || S.shareError, bad: true }); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Stack.Screen options={{ title: tree.name }} />
      <View style={{ paddingHorizontal: SIDE, paddingTop: 10, paddingBottom: 8, borderBottomWidth: look.border, borderBottomColor: look.line }}>
        <View style={[column, fits ? null : { alignSelf: 'flex-start' }]}>{/* over the tree, which starts at the left edge when it is wider than the screen */}
        <TakeBack treeId={tree.id} />
        {count > 6 ? <Field label={S.search} value={q} onChange={setQ} placeholder={S.searchHint} /> : null}
        {small ? <T style={{ marginBottom: 10 }}>{S.startHint}</T> : null}
        {count === 1 ? <View style={{ marginBottom: 14 }}><BigButton wide tone="primary" icon="people" label={S.addFamilyOf(me)} onPress={() => openPerson(tree.rootId)} /></View> : null}
        {!q.trim() ? (
          <>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: -4 }}>
              {count > 1 ? <Tool icon="remove" label={S.zoomOut} onPress={() => step(-1)} look={look} disabled={zoom <= ZOOMS[0]} /> : null}
              {count > 1 ? <Tool icon="add" label={S.zoomIn} onPress={() => step(1)} look={look} disabled={zoom >= ZOOMS[ZOOMS.length - 1]} /> : null}
              {count <= 12 && !tree.collapsed.length ? null : tree.collapsed.length ? <Tool icon="expand" label={S.showAll} onPress={() => saveTree({ ...tree, collapsed: [] })} look={look} />
                : <Tool icon="contract" label={S.foldAll} onPress={() => saveTree({ ...tree, collapsed: autoCollapse(tree, tree.rootId, 40) })} look={look} />}
              <Tool icon={panel ? 'close' : 'document-text-outline'} label={S.backup} onPress={() => setPanel(!panel)} look={look} />
            </View>
            {count > 1 ? <T muted size={13} style={{ marginTop: 6 }}>{S.viewFrom(me)} {(DEBUG && !hideDev) ? S.reviewNote : ''}</T> : null}
            {L.visible < count ? <T muted size={13}>{S.bigTree}</T> : null}
            {panel ? (
              <View style={{ marginTop: 8 }}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 }}>
                  <BigButton label={S.exportJson} icon="save-outline" onPress={() => run(() => saveBackup(tree, S), S.exported)} />
                  <BigButton label={S.printPdf} icon="print-outline" onPress={() => run(() => printTree(tree, state.prefs.phonesInPrint, S, lang), '')} />
                </View>
                <T muted size={13} style={{ marginTop: 4 }}>{S.exportJsonDetail}</T>
                <SwitchRow label={S.phonesInPrint} value={state.prefs.phonesInPrint} onChange={(v) => setPrefs({ phonesInPrint: v })} />
              </View>
            ) : null}
            <Notice text={msg.text} bad={msg.bad} />
          </>
        ) : null}
        </View>
      </View>

      {q.trim() ? (
        <ScrollView contentContainerStyle={[column, { padding: SIDE, paddingBottom: 48 }]} keyboardShouldPersistTaps="handled">
          {results.length === 0 ? <T muted>{S.noMatch}</T> : results.map((pid) => {
            const p = tree.people[pid];
            const r = relText(rels.get(pid));
            return (
              <Pressable key={pid} onPress={() => openPerson(pid)} accessibilityRole="button"
                style={({ pressed }) => ({ minHeight: 56, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: look.line, opacity: pressed ? 0.8 : 1 })}>
                <T bold>{displayName(p) || S.unknownName}{p.gurmukhi && p.name ? `  ${p.gurmukhi}` : ''}</T>
                <T muted size={13}>{[[r.pa, r.roman].filter(Boolean).join(' '), r.english, lifeYears(p, S), p.place].filter(Boolean).join(' · ')}</T>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }} onLayout={(e) => setHeight(e.nativeEvent.layout.height)} {...responder.panHandlers}>
          {small ? null : <T muted size={13} style={{ paddingHorizontal: SIDE, paddingTop: 4, textAlign: fits ? 'center' : 'left' }}>{S.pinchHint}</T>}
          {height > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator scrollEventThrottle={100}
              onScroll={(e) => { const b = Math.floor(e.nativeEvent.contentOffset.x / half); setBand((x) => (x === b ? x : b)); }}>
              <FlatList
                style={{ width: contentW, height: height - 20 }}
                contentContainerStyle={{ paddingBottom: 64 }}
                data={L.rows}
                extraData={band}
                keyExtractor={(r) => String(r.gen)}
                initialNumToRender={3}
                windowSize={5}
                maxToRenderPerBatch={2}
                renderItem={({ item }) => (
                  <RowView row={item} tree={tree} idx={idx} rels={rels} zoom={zoom} look={look} hiddenUnder={L.hiddenUnder} onPress={openPerson} onToggle={toggle} left={left} right={right} middle={fits} />
                )}
              />
            </ScrollView>
          ) : null}
        </View>
      )}
    </View>
  );
}

function Tool({ icon, label, onPress, look, disabled }: { icon: IconName; label: string; onPress: () => void; look: Look; disabled?: boolean }) {
  const { t } = look;
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => ({
        minHeight: Math.max(MIN_TOUCH, look.fs(44)), paddingHorizontal: 12, borderRadius: radius.control, borderWidth: look.border, borderColor: look.line, backgroundColor: t.card,
        flexDirection: 'row', alignItems: 'center', gap: 6, opacity: disabled ? 0.45 : pressed ? 0.8 : 1,
      })}>
      <Icon name={icon} size={look.fs(18)} color={t.icon} />
      <Text style={[typo('label', label, look.fs(14)), { color: t.ink }]}>{label}</Text>
    </Pressable>
  );
}

const RowView = memo(function RowView({ row, tree, idx, rels, zoom, look, hiddenUnder, onPress, onToggle, left, right, middle }: {
  row: Row; tree: Tree; idx: Index; rels: Map<string, Relation>; zoom: number; look: Look; hiddenUnder: Map<string, number>;
  onPress: (id: string) => void; onToggle: (id: string) => void; left: number; right: number; middle: boolean;
}) {
  const { t } = look;
  const S = useWords();
  const names = (ids: string[]) => ids.map((x) => displayName(tree.people[x]) || S.unknownName).join(' & ');
  const cw = cardWidth(zoom, look.scale);
  // Cards far to the side become spacers of the same width (see visibleSlice).
  let x = SIDE, skipped = false;
  const slices = row.groups.map((g) => {
    const s = visibleSlice(g.members.length, x + 1 + GROUP_PAD, cw, GAP, left, right);
    x += groupWidth(g.members.length, cw) + GROUP_GAP;
    if (s[1] - s[0] < g.members.length) skipped = true;
    return s;
  });
  const spacer = (k: number, key: string) => (k > 0 ? <View key={key} style={{ width: k * cw + (k - 1) * GAP }} /> : null);
  return (
    <View style={{ paddingHorizontal: SIDE, paddingTop: 10, alignItems: middle ? 'center' : undefined }}>
      {row.apart ? <Text style={[typo('heading', S.notLinked, look.fs(16)), { color: t.ink, marginTop: 10 }]}>{S.notLinked}</Text> : null}
      <Text accessibilityRole="header" style={[typo('overline', S.generation(row.gen + 1), look.fs(11)), { color: look.sub, marginBottom: 6 }]}>{S.generation(row.gen + 1).toUpperCase()}</Text>
      <View style={{ flexDirection: 'row', gap: GROUP_GAP, alignItems: 'flex-start', minHeight: skipped ? Math.round(150 * zoom * look.scale) + MIN_TOUCH : undefined }}>
        {row.groups.map((g, gi) => (
          <View key={g.key} style={{ borderWidth: 1, borderStyle: g.parents.length ? 'dashed' : 'solid', borderColor: g.parents.length ? look.line : 'transparent', borderRadius: radius.chip, padding: GROUP_PAD }}>
            {g.parents.length ? <Text numberOfLines={1} style={[typo('small', S.childrenOf(names(g.parents)), look.fs(12) * zoom), { color: look.sub, marginBottom: 4, maxWidth: g.members.length * cardWidth(zoom, look.scale) }]}>{S.childrenOf(names(g.parents))}</Text> : null}
            <View style={{ flexDirection: 'row', gap: GAP }}>
              {spacer(slices[gi][0], 'before')}
              {g.members.slice(slices[gi][0], slices[gi][1]).map((m) => (
                <PersonCard key={m.id} p={tree.people[m.id]} rel={rels.get(m.id)} zoom={zoom} look={look} spouse={m.spouse}
                  folded={tree.collapsed.includes(m.id) ? hiddenUnder.get(m.id) ?? 0 : undefined} hasChildren={(idx.children.get(m.id)?.length ?? 0) > 0}
                  onPress={onPress} onToggle={onToggle} />
              ))}
              {spacer(g.members.length - slices[gi][1], 'after')}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
});
