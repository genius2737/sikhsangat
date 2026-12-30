// The one drop-down box for a long list of choices (ragis, reciters, cities, raags, sources, categories ...).
// A closed box shows the current choice; a tap opens the list directly under it (above it when there is no room), with a
// search box when there are more than 8 choices, the current choice marked, 44 px rows, and closes on a tap outside, on
// Escape, on the Android back button or on a choice. Keys: arrows, Home, End, Enter, Escape; a screen reader hears the box
// as a collapsed or expanded button and each row as selected or not. Text goes in a TextBox (the app's keyboard).
// Screens pass the same choices they showed as chips; what a choice does stays in the screen's onChange.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Platform, Pressable, StyleProp, Text, useWindowDimensions, View, ViewStyle } from 'react-native';
import { Modal } from '@/page/Modal';
import { Icon } from '@/art/Icon';
import { KeyboardArea, TextBox } from '@/keyboard/Keyboard';
import { useAppLang } from '@/onboarding/store';
import { MIN_TOUCH, radius, shadow, typo, useTheme } from '@/ui';
import { useLines, useTextScale } from '@/display/lines';
import { Choice, filterChoices, listWidth, moveLit, needsSearch, placeList, rowHeight, shownLabel, startRow, twoLines, WHOLE } from './logic';

export type { Choice };

// Punjabi and Hindi: native reader check pending (job 80).
const WORDS = {
  search: { en: 'Search', pa: 'ਖੋਜੋ', hi: 'खोजें' },
  none: { en: 'Nothing matches', pa: 'ਕੋਈ ਮੇਲ ਨਹੀਂ', hi: 'कोई मेल नहीं' },
  close: { en: 'Close the list', pa: 'ਸੂਚੀ ਬੰਦ ਕਰੋ', hi: 'सूची बंद करें' },
  current: { en: 'current choice', pa: 'ਮੌਜੂਦਾ ਚੋਣ', hi: 'वर्तमान चुनाव' },
};
const SEARCH_BOX = 56;
const BAR = 48;

type Props<V extends string | number> = {
  label: string; // what is being chosen ("Ragi"): a small caption in the box and the screen reader's name for it
  value: V | null | undefined;
  choices: Choice<V>[];
  onChange: (value: V) => void;
  placeholder?: string; // shown while nothing is chosen
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  searchable?: boolean; // default: more than 8 choices
  filter?: (choices: Choice<V>[], query: string) => Choice<V>[]; // a screen's own search (for example across scripts)
  testID?: string;
  bare?: boolean; // only the current choice and the arrow, no caption and no box: for the top bar
  bar?: React.ReactNode; // a row kept in reach at the top of the open list (the player's Play / Pause over its ragi list)
};

// The list closes when Escape goes down; a form in a Modal closes when it comes up (react-native-web). On a quick press the form under the
// list could close with it, and all that was typed in it was gone (seen in scripts/reminders-web.test.mjs).
const keepEscapeHere = () => window.addEventListener('keyup', (e) => { if (e.key === 'Escape') e.stopPropagation(); }, { capture: true, once: true });

export function Dropdown<V extends string | number>({ label, value, choices, onChange, placeholder, disabled, style, searchable, filter, testID, bar, bare }: Props<V>) {
  const t = useTheme();
  const lines = useLines();
  const k = useTextScale();
  const lang = useAppLang();
  const win = useWindowDimensions();
  const box = useRef<View>(null);
  const [rect, setRect] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const boxWidth = rect?.width ?? 0;
  const width = useMemo(() => listWidth(boxWidth, win.width, k, choices, bare ? 180 : 240), [boxWidth, win.width, k, choices, bare]);
  const two = useMemo(() => twoLines(k, choices, width), [k, choices, width]);
  const ROW_HEIGHT = rowHeight(two ? Math.max(k, 1.3) : k);
  const rowLines = two ? 2 : 1;
  const [query, setQuery] = useState('');
  const [lit, setLit] = useState(-1);
  const [room, setRoom] = useState(0); // the height left over the app's own keyboard, once measured
  const rows = useRef(new Map<number, any>());
  const list = useRef<FlatList<Choice<V>>>(null);
  const moved = useRef(false); // the open list has been put at the current choice
  const open = rect !== null;
  const withSearch = searchable ?? needsSearch(choices.length);
  const shown = useMemo(() => (filter ? (query.trim() ? filter(choices, query) : choices) : filterChoices(choices, query)), [choices, query, filter]);
  const pick = placeholder ?? label;
  const closed = shownLabel(choices, value, pick);
  const isWeb = Platform.OS === 'web';

  const close = useCallback((back = true) => {
    setRect(null); setQuery(''); setLit(-1);
    if (back && isWeb) setTimeout(() => (box.current as any)?.focus?.(), 0);
  }, [isWeb]);
  const show = useCallback(() => {
    if (disabled) return;
    box.current?.measureInWindow((x, y, width, height) => {
      moved.current = false;
      setRect({ x, y, width, height });
      const at = choices.findIndex((c) => c.value === value);
      setLit(at);
    });
  }, [choices, disabled, value]);
  const choose = useCallback((c: Choice<V>) => { close(); onChange(c.value); }, [close, onChange]);

  // The list opens on the current choice.
  const startAt = useMemo(() => Math.max(0, shown.findIndex((c) => c.value === value)), [shown, value]);
  useEffect(() => {
    if (!open) return;
    if (!withSearch && isWeb) setTimeout(() => rows.current.get(Math.max(0, lit))?.focus?.(), 30); // the arrow keys work from the first press
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const press = (key: string) => {
    if (key === 'Escape') { close(); if (isWeb) keepEscapeHere(); return true; }
    if (key === 'Enter') { if (withSearch && lit >= 0 && shown[lit]) { choose(shown[lit]); return true; } return false; }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End', 'PageDown', 'PageUp'].includes(key)) {
      const next = moveLit(lit, key, shown.length);
      setLit(next);
      if (next >= 0) {
        list.current?.scrollToIndex({ index: next, viewPosition: 0.5, animated: false });
        if (!withSearch && isWeb) setTimeout(() => rows.current.get(next)?.focus?.(), 0);
      }
      return true;
    }
    return false;
  };
  // On the way down: the search box (react-native-web) lets no key come up from it, so the arrows did nothing while it had the focus.
  // Enter is the list's only from the search box; on a row, or on a button of `bar`, it presses what has the focus.
  const webKeys = isWeb ? {
    onKeyDownCapture: (e: any) => {
      const key = e.nativeEvent?.key;
      if (!key || e.nativeEvent.isComposing || (key === 'Enter' && e.target?.tagName !== 'INPUT')) return;
      if (press(key)) { e.preventDefault?.(); e.stopPropagation?.(); }
    },
  } : {};

  // Typing starts at the first match, wherever the list was scrolled to.
  useEffect(() => { if (open && query) list.current?.scrollToOffset({ offset: 0, animated: false }); }, [open, query]);

  const place = rect ? placeList(rect, room ? Math.min(room, win.height) : win.height, Math.max(1, shown.length) * ROW_HEIGHT, (withSearch ? SEARCH_BOX : 0) + (bar ? BAR : 0)) : null;
  const left = rect ? Math.max(12, Math.min(rect.x, win.width - 12 - width)) : 0;
  const boxProps: any = isWeb
    ? { 'aria-haspopup': 'listbox', onKeyDown: (e: any) => { const k = e.nativeEvent?.key; if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault?.(); show(); } } }
    : {};

  return (
    <View style={style}>
      <Pressable
        ref={box}
        testID={testID}
        onPress={() => (open ? close() : show())}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${closed}`}
        accessibilityState={{ expanded: open, disabled: !!disabled }} aria-expanded={open}
        {...boxProps}
        style={({ pressed }) => ({
          minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 4,
          borderRadius: radius.field, borderWidth: 1, borderColor: open ? t.primary : t.line, backgroundColor: t.card,
          opacity: disabled ? 0.55 : 1, ...(bare ? { gap: 2, paddingHorizontal: 8, borderColor: 'transparent', backgroundColor: 'transparent' } : null), ...(pressed ? { backgroundColor: t.sand } : null),
        })}
      >
        <View style={{ flex: bare ? undefined : 1, minWidth: 0 }}>
          {value != null && placeholder === undefined && !bare ? <Text numberOfLines={lines(1)} style={[typo('small', label), { color: t.sub }]}>{label}</Text> : null}
          <Text numberOfLines={lines(1)} style={[typo(bare ? 'label' : 'bodyStrong', closed), { color: value != null ? t.ink : t.sub }]}>{closed}</Text>
        </View>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={bare ? 16 : 20} color={t.icon} />
      </Pressable>

      {open && place ? (
        <Modal transparent visible animationType="none" onRequestClose={() => close()} statusBarTranslucent>
          <KeyboardArea style={{ flex: 1 }}>
            <Pressable
              onPress={() => close()}
              onLayout={(e) => setRoom(e.nativeEvent.layout.height)}
              accessibilityRole="button"
              accessibilityLabel={WORDS.close[lang] ?? WORDS.close.en}
              style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
            />
            <View
              {...(isWeb ? ({ role: 'listbox', 'aria-label': label } as any) : null)}
              {...webKeys}
              style={[{
                position: 'absolute', left, top: place.top, width, maxHeight: place.maxHeight, backgroundColor: t.card,
                borderRadius: radius.field, borderWidth: 1, borderColor: t.line, overflow: 'hidden',
              }, shadow as any]}
            >
              {bar ? <View style={{ height: BAR, flexDirection: 'row' }}>{bar}</View> : null}
              {withSearch ? (
                <View style={{ height: SEARCH_BOX, padding: 6, borderBottomWidth: 1, borderBottomColor: t.line }}>
                  <TextBox
                    value={query}
                    onChangeText={(q) => { setQuery(q); setLit(q.trim() ? 0 : Math.max(0, choices.findIndex((c) => c.value === value))); }}
                    placeholder={WORDS.search[lang] ?? WORDS.search.en}
                    accessibilityLabel={`${WORDS.search[lang] ?? WORDS.search.en}: ${label}`}
                    autoFocus={isWeb}
                    autoCorrect={false}
                    returnKeyType="done"
                    onSubmitEditing={() => { if (!isWeb && shown[lit < 0 ? 0 : lit]) choose(shown[lit < 0 ? 0 : lit]); }}
                    placeholderTextColor={t.sub}
                    style={[{ flex: 1, minHeight: 40, paddingHorizontal: 10, borderRadius: radius.field, backgroundColor: t.bg, color: t.ink }, typo('body', query)]}
                  />
                </View>
              ) : null}
              {shown.length === 0 ? (
                <View style={{ height: ROW_HEIGHT, justifyContent: 'center', paddingHorizontal: 14 }}>
                  <Text style={[typo('body'), { color: t.sub }]}>{WORDS.none[lang] ?? WORDS.none.en}</Text>
                </View>
              ) : (
                <FlatList
                  ref={list}
                  data={shown}
                  keyExtractor={(c) => String(c.value)}
                  keyboardShouldPersistTaps="handled"
                  keyboardDismissMode={isWeb ? 'none' : 'on-drag'}
                  getItemLayout={(_, index) => ({ length: ROW_HEIGHT, offset: ROW_HEIGHT * index, index })}
                  // On Android a list that starts at a row draws nothing above it, and one that fits its box cannot be pulled down to
                  // draw the rest: after the last of four choices was picked, the other three were gone (owner, 29 Dec 2026). So a
                  // short list is always drawn whole, and a long one never starts so low that its box is not full (startRow).
                  initialNumToRender={shown.length <= WHOLE ? Math.max(1, shown.length) : 20}
                  initialScrollIndex={query || shown.length <= WHOLE ? undefined : startRow(startAt, shown.length, place.maxHeight, ROW_HEIGHT)}
                  onLayout={(e) => {
                    if (moved.current || query || shown.length > WHOLE) return;
                    moved.current = true;
                    const h = e.nativeEvent.layout.height, all = shown.length * ROW_HEIGHT;
                    if (all > h + 1) list.current?.scrollToOffset({ offset: Math.max(0, Math.min(all - h, startAt * ROW_HEIGHT - h / 2 + ROW_HEIGHT / 2)), animated: false });
                  }}
                  onScrollToIndexFailed={() => {}}
                  renderItem={({ item, index }) => {
                    const on = item.value === value;
                    const lighter = index === lit;
                    const state: any = isWeb
                      ? { role: 'option', 'aria-selected': on }
                      : { accessibilityRole: 'radio', accessibilityState: { checked: on, selected: on } };
                    return (
                      <Pressable
                        ref={(r) => { if (r) rows.current.set(index, r); else rows.current.delete(index); }}
                        onPress={() => choose(item)}
                        accessibilityLabel={item.detail ? `${item.label}, ${item.detail}${on ? ', ' + (WORDS.current[lang] ?? WORDS.current.en) : ''}` : on ? `${item.label}, ${WORDS.current[lang] ?? WORDS.current.en}` : item.label}
                        {...state}
                        style={({ pressed }) => ({
                          height: ROW_HEIGHT, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14,
                          backgroundColor: on ? t.sand : lighter || pressed ? t.mint : 'transparent',
                        })}
                      >
                        <Text numberOfLines={rowLines} style={[typo(on ? 'bodyStrong' : 'body', item.label), { flex: 1, color: t.ink }]}>{item.label}</Text>
                        {item.detail ? <Text numberOfLines={rowLines} style={[typo('small', item.detail), { color: t.sub, maxWidth: '40%' }]}>{item.detail}</Text> : null}
                        {on ? <Icon name="checkmark" size={20} color={t.primary} /> : <View style={{ width: 20 }} />}
                      </Pressable>
                    );
                  }}
                />
              )}
            </View>
          </KeyboardArea>
        </Modal>
      ) : null}
    </View>
  );
}
