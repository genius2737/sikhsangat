// In-app keyboard (feat_keyboard, off by default): English, Hindi and Punjabi keys for every text box in the app.
//   <KeyboardArea> holds the panel. The root layout has one under every screen; a Modal has its own, because a Modal
//   draws above the root. The panel sits under the screen (the screen gets shorter), with a line showing the text being
//   typed, so the box is never hidden behind it.
//   <TextBox> is the one text box every screen uses (a TextInput with the same props). While feat_keyboard is off it is
//   exactly a TextInput. While it is on, a small globe in the box opens the panel; in Settings the in-app keyboard can be
//   made the keyboard for every box (the phone's own keyboard is the default).
// The keys, Phonetic typing and the edits are in backend/keyboard.js (shared with the admin dashboard).
import React, { createContext, forwardRef, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  BackHandler, Keyboard as DeviceKeyboard, Platform, Pressable, StyleSheet, Text, TextInput, View,
  type NativeSyntheticEvent, type StyleProp, type TextInputProps, type TextInputSelectionChangeEventData, type TextStyle, type ViewStyle,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, latinText, MIN_TOUCH, typo, useTheme, radius } from '@/ui';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { useContent } from '@/content';
import { pressedState } from '@/a11y';
import { useApp } from '@/store';
import {
  KB_TEXT, LANG_LABEL, LANG_NAME, LANG_WORD, backspace, boxKind, isMark, keyFace, keysFor, nextLang, oneLineRoom, previewOf, scriptOf,
  startFor, state, typeKey, type BoxKind, type EditState, type Lang, type Page, type Prefs,
} from './logic';
import { useKeypadPrefs } from './prefs';
import { LangSwitcher, fontFor, lineFor } from './LangSwitcher';

// A box the panel types into. Every method reads the box's latest props, so the object itself never changes.
type Target = {
  id: number;
  info: () => { kind: BoxKind; digits: boolean; secure: boolean; multiline: boolean; maxLength?: number; label: string };
  get: () => EditState;
  apply: (st: EditState) => void;
  submit: () => void;
};
type Host = { activeId: number | null; open: (t: Target) => void; close: (id?: number) => void };
const HostCtx = createContext<Host | null>(null);

export function KeyboardArea({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { on } = useContent();
  const enabled = on('keyboard');
  const [target, setTarget] = useState<Target | null>(null);
  const [kb, setKb] = useState<{ lang: Lang; page: Page; phonetic: boolean }>({ lang: 'en', page: 'base', phonetic: false });
  const three = on('keypads');
  const [saved, savePrefs] = useKeypadPrefs(three, enabled);
  const prefs = useRef<Prefs>(saved);
  prefs.current = saved;
  useEffect(() => { if (!enabled) setTarget(null); }, [enabled]);
  const current = useRef<Target | null>(null);
  current.current = target;
  const open = useCallback((t: Target) => {
    // A new box starts on its own page and language (English for email and passwords, ?123 for numbers).
    if (current.current?.id !== t.id) setKb(startFor(prefs.current, t.info().kind, three ? 'pa' : 'en'));
    current.current = t;
    setTarget(t);
  }, [three]);
  const close = useCallback((id?: number) => setTarget((cur) => (id == null || cur?.id === id ? null : cur)), []);
  const closeAll = useCallback(() => close(), [close]);
  const host = useMemo<Host>(() => ({ activeId: enabled && target ? target.id : null, open, close }), [enabled, target, open, close]);
  return (
    <HostCtx.Provider value={host}>
      <View style={[{ flex: 1 }, style]}>
        <View style={{ flex: 1 }}>{children}</View>
        {enabled && target ? (
          <Panel
            target={target}
            kb={kb}
            setKb={setKb}
            remember={savePrefs}
            three={three}
            onClose={closeAll}
          />
        ) : null}
      </View>
    </HostCtx.Provider>
  );
}

function Panel({ target, kb, setKb, remember, onClose, three }: {
  target: Target; kb: { lang: Lang; page: Page; phonetic: boolean }; setKb: (k: { lang: Lang; page: Page; phonetic: boolean }) => void;
  remember: (p: Prefs) => void; onClose: () => void; three: boolean;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const info = target.info();
  // Re-render after each key so the preview line follows the text.
  const [, setTick] = useState(0);
  const apply = (next: EditState) => { target.apply(next); setTick((n) => n + 1); };
  const press = (key: string) => {
    apply(typeKey(target.get(), key, { lang: kb.lang, phonetic: kb.phonetic, maxLength: info.maxLength }));
    if (kb.page === 'shift') setKb({ ...kb, page: 'base' });
  };
  const del = () => apply(backspace(target.get(), kb.lang));
  const enter = () => (info.multiline ? press('\n') : target.submit());
  const nextL = nextLang(kb.lang);
  const switchLang = (lang: Lang) => {
    const k = { ...kb, lang, page: 'base' as Page };
    setKb(k);
    if (info.kind === 'text') remember({ lang: k.lang, phonetic: k.phonetic });
  };
  const togglePhonetic = () => {
    const k = { ...kb, phonetic: !kb.phonetic, page: 'base' as Page };
    setKb(k);
    if (info.kind === 'text') remember({ lang: k.lang, phonetic: k.phonetic });
  };

  // Delete repeats while held.
  const repeat = useRef<{ every?: ReturnType<typeof setInterval> }>({});
  const stopRepeat = () => { clearInterval(repeat.current.every); repeat.current = {}; };
  useEffect(() => stopRepeat, []);

  // Android back closes the panel first.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { onClose(); return true; });
    return () => sub.remove();
  }, [onClose]);

  // On the web a click on a key must not take the focus (and the cursor) away from the box.
  const panel = useRef<View>(null);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = panel.current as unknown as HTMLElement | null;
    const keep = (e: Event) => e.preventDefault();
    node?.addEventListener?.('mousedown', keep);
    return () => node?.removeEventListener?.('mousedown', keep);
  }, []);

  // The words of the panel follow the app language (drafts in src/chrome/pageStrings.ts); the keys keep their own letters.
  const ct = useChrome();
  const appLang = useChromeLang();
  const nameOf = (l: Lang) => (appLang === 'en' ? LANG_NAME[l] : ct(LANG_WORD[l]));
  const typing = ct(kb.phonetic && kb.lang !== 'en' ? 'Typing in {language} (Phonetic)' : 'Typing in {language}', { language: nameOf(kb.lang) });
  // A box that takes whole numbers only (a goal, an Ang, a year count): the digits and Delete, no key the box would ignore.
  const digits = info.digits && kb.page === 'symbols';
  const rows = keysFor(kb.lang, kb.page, kb.phonetic).filter((r) => !digits || /^[0-9]$/.test(r[0]));
  const keyFont = kb.page === 'symbols' || (kb.phonetic && kb.lang !== 'en') ? fonts.medium : fontFor(kb.lang);
  const st = target.get();
  const preview = previewOf(st.text, info.secure);
  const previewFont = scriptOf(st.text) === 'pa' ? fonts.gurmukhi : scriptOf(st.text) === 'hi' ? fonts.devanagari : fonts.body;

  const icon = (name: React.ComponentProps<typeof Ionicons>['name'], on?: boolean) => <Ionicons name={name} size={22} color={on ? t.onAccent : t.ink} />;

  return (
    <View ref={panel} testID="kb-panel" style={[s.panel, { backgroundColor: t.bg, borderTopColor: t.line, paddingBottom: Math.max(insets.bottom, 4) }]}>
      <View style={s.inner}>
        <View style={s.head}>
          <Text style={[typo('small', typing), { color: t.sub, fontSize: 13 }, latinText(typing) && { fontFamily: fonts.medium }]}>{typing}</Text>
          <Text testID="kb-preview" numberOfLines={1} accessibilityLabel={info.label ? `${info.label}: ${info.secure ? '' : st.text}` : undefined}
            style={{ flex: 1, color: t.ink, fontFamily: previewFont, fontSize: 16, lineHeight: 26, marginHorizontal: 8 }}>{preview || ' '}</Text>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={ct(KB_TEXT.hide)} testID="kb-hide" hitSlop={4}
            style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="chevron-down" size={24} color={t.icon} />
          </Pressable>
        </View>
        {three && !digits ? <View style={{ marginBottom: 4 }}><LangSwitcher value={kb.lang} onChange={switchLang} /></View> : null}
        {rows.map((r, i) => {
          const last = i === rows.length - 1;
          return (
            <View key={`${kb.lang}-${kb.page}-${i}`} style={s.row}>
              {last && kb.page !== 'symbols' ? (
                <KeyButton t={t} baseFont={keyFont} label={icon(kb.page === 'shift' ? 'arrow-up-circle' : 'arrow-up-outline', kb.page === 'shift')} a11y={ct(KB_TEXT.shift)} tone="fn" flex={1.4}
                  active={kb.page === 'shift'} testID="kb-shift" onPress={() => setKb({ ...kb, page: kb.page === 'shift' ? 'base' : 'shift' })} />
              ) : null}
              {r.map((k) => (
                <KeyButton t={t} baseFont={keyFont} key={k} label={keyFace(k)} a11y={isMark(k) ? ct('sign {k}', { k }) : k} testID={`kb-key-${k}`} onPress={() => press(k)} />
              ))}
              {last ? (
                <KeyButton t={t} baseFont={keyFont} label={icon('backspace-outline')} a11y={ct(KB_TEXT.backspace)} tone="fn" flex={1.4} testID="kb-backspace"
                  onPress={del} onLongPress={() => { stopRepeat(); del(); repeat.current.every = setInterval(del, 80); }} onPressOut={stopRepeat} />
              ) : null}
            </View>
          );
        })}
        <View style={s.row}>
          {digits ? null : <KeyButton t={t} baseFont={keyFont} label={kb.page === 'symbols' ? (kb.lang === 'pa' ? 'ਕਖ' : kb.lang === 'hi' ? 'कख' : 'abc') : '?123'} font={kb.page === 'symbols' ? fontFor(kb.lang) : fonts.medium}
            a11y={ct(kb.page === 'symbols' ? KB_TEXT.letters : KB_TEXT.symbols)} tone="fn" flex={1.5} testID="kb-symbols"
            onPress={() => setKb({ ...kb, page: kb.page === 'symbols' ? 'base' : 'symbols' })} />}
          {three || digits ? null : (
            <KeyButton t={t} baseFont={keyFont} label={<View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>{icon('globe-outline')}<Text style={{ color: t.ink, fontFamily: fontFor(nextL), fontSize: 15, lineHeight: lineFor(fontFor(nextL), 15, 24) }}>{LANG_LABEL[nextL]}</Text></View>}
              a11y={ct('Language, now changes to {language}', { language: nameOf(nextL) })} tone="fn" flex={1.6} testID="kb-lang" onPress={() => switchLang(nextL)} />
          )}
          {kb.lang !== 'en' ? (
            <KeyButton t={t} baseFont={keyFont} label={kb.lang === 'pa' ? 'a→ਅ' : 'a→अ'} font={fontFor(kb.lang)} a11y={ct(kb.phonetic ? KB_TEXT.phoneticOn : KB_TEXT.phoneticOff)} tone="fn" flex={1.5}
              active={kb.phonetic} testID="kb-phonetic" onPress={togglePhonetic} />
          ) : null}
          {digits ? null : <KeyButton t={t} baseFont={keyFont} label=" " a11y={ct(KB_TEXT.space)} flex={3.5} testID="kb-space" onPress={() => press(' ')} />}
          <KeyButton t={t} baseFont={keyFont} label={icon(info.multiline ? 'return-down-back' : 'arrow-forward-circle-outline')} a11y={ct(info.multiline ? KB_TEXT.newline : KB_TEXT.enter)} tone="fn" flex={1.5}
            testID="kb-enter" onPress={enter} />
        </View>
      </View>
    </View>
  );
}

// One key. Top level (not made inside Panel), so a key keeps its press while the panel re-renders (Delete repeats).
type KeyProps = {
  t: ReturnType<typeof useTheme>; baseFont: string; font?: string;
  label: React.ReactNode; a11y: string; onPress?: () => void; flex?: number; tone?: 'key' | 'fn'; active?: boolean; testID?: string;
  onLongPress?: () => void; onPressOut?: () => void;
};
function KeyButton({ t, baseFont, font, label, a11y, onPress, flex = 1, tone = 'key', active, testID, onLongPress, onPressOut }: KeyProps) {
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      onPressOut={onPressOut}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      accessibilityState={active === undefined ? undefined : { selected: active }}
      testID={testID}
      style={({ pressed }) => [s.key, {
        flex,
        backgroundColor: active ? t.accent : pressed ? t.line : tone === 'fn' ? t.sand : t.card,
        borderColor: t.line,
      }]}
    >
      {typeof label === 'string'
        ? <Text numberOfLines={1} style={{ color: active ? t.onAccent : t.ink, fontFamily: font || baseFont, fontSize: [...label].length > 2 ? 15 : 20, lineHeight: lineFor(font || baseFont, [...label].length > 2 ? 15 : 20, 28) }}>{label}</Text>
        : label}
    </Pressable>
  );
}

// ---------- the text box every screen uses ----------
export type TextBoxProps = TextInputProps & {
  // false: never show the in-app keyboard on this box (it is still a TextBox).
  inAppKeyboard?: boolean;
};

// Style keys that place the box in its parent; they move to the wrapper that also holds the globe.
const OUTER = ['flex', 'flexGrow', 'flexShrink', 'flexBasis', 'width', 'minWidth', 'maxWidth', 'alignSelf', 'margin', 'marginTop', 'marginBottom', 'marginLeft',
  'marginRight', 'marginHorizontal', 'marginVertical', 'marginStart', 'marginEnd', 'position', 'top', 'left', 'right', 'bottom', 'zIndex'] as const;

let lastId = 0;
export const TextBox = forwardRef<TextInput, TextBoxProps>(function TextBox({ inAppKeyboard = true, ...props }, fwd) {
  const host = useContext(HostCtx);
  const ct = useChrome();
  const { on } = useContent();
  const { state: app } = useApp();
  const t = useTheme();
  const enabled = !!host && on('keyboard') && inAppKeyboard && props.editable !== false;
  const appMode = app.settings.keyboard === 'app';

  const id = useRef(0);
  if (!id.current) id.current = ++lastId;
  const input = useRef<TextInput | null>(null);
  const setRef = useCallback((r: TextInput | null) => {
    input.current = r;
    if (typeof fwd === 'function') fwd(r); else if (fwd) fwd.current = r;
  }, [fwd]);

  const [own, setOwn] = useState(props.defaultValue ?? '');
  const value = props.value !== undefined ? (props.value ?? '') : own;
  const latest = useRef({ props, value });
  latest.current = { props, value };
  const sel = useRef({ start: value.length, end: value.length });
  const roman = useRef('');
  const [forced, setForced] = useState<{ start: number; end: number } | null>(null);
  const hostRef = useRef(host);
  hostRef.current = host;
  const active = enabled && host!.activeId === id.current;

  const target = useRef<Target | null>(null);
  if (!target.current) {
    target.current = {
      id: id.current,
      info: () => {
        const p = latest.current.props;
        return { kind: boxKind(p), digits: p.keyboardType === 'number-pad', secure: !!p.secureTextEntry, multiline: !!p.multiline, maxLength: p.maxLength, label: p.accessibilityLabel || p.placeholder || '' };
      },
      get: () => state(latest.current.value, sel.current.start, sel.current.end, roman.current),
      apply: (st) => {
        roman.current = st.roman;
        sel.current = { start: st.start, end: st.end };
        setForced({ start: st.start, end: st.end });
        if (st.text !== latest.current.value) {
          const p = latest.current.props;
          if (p.value === undefined) setOwn(st.text);
          latest.current = { props: p, value: st.text };
          p.onChangeText?.(st.text);
        }
      },
      submit: () => {
        const p = latest.current.props;
        p.onSubmitEditing?.({ nativeEvent: { text: latest.current.value } } as Parameters<NonNullable<TextInputProps['onSubmitEditing']>>[0]);
        const behavior = (p as { submitBehavior?: string }).submitBehavior;
        if (p.blurOnSubmit !== false && behavior !== 'submit' && behavior !== 'newline') {
          hostRef.current?.close(id.current);
          input.current?.blur();
        }
      },
    };
  }
  // A box that goes away takes the panel with it.
  useEffect(() => () => hostRef.current?.close(id.current), []);
  useEffect(() => { if (!active) setForced(null); }, [active]);

  // Three keypads (feat_keypads), whatever keyboard types: Gurmukhi and Devanagari get their own font, and on the web
  // the box says which language it holds (spelling, screen readers).
  const three = on('keypads');
  const typed = three || enabled ? scriptOf(value) : '';
  // Empty, a box shows its hint: the app's own face has no Devanagari, so a Hindi hint gets the Hindi face too. Letters decide, not the
  // danda: Punjabi ends its sentences with the same sign, and in the Hindi face its letters were empty boxes (Kirat, 2 Jan 2027).
  const script = typed || (!value && /[\u0904-\u0939]/.test(props.placeholder ?? '') ? 'hi' : '');
  const langAttr = three && Platform.OS === 'web' && typed ? ({ lang: typed } as object) : null;

  const flat = (StyleSheet.flatten(props.style) || {}) as TextStyle & Record<string, unknown>;
  const room = Platform.OS === 'android' && !props.multiline ? oneLineRoom(flat, MIN_TOUCH) : null;

  if (!enabled) {
    const style = room ? [props.style, room] : props.style;
    if (!script) return <TextInput ref={setRef} {...props} style={style} />;
    return <TextInput ref={setRef} {...props} {...langAttr} style={script ? [style, { fontFamily: script === 'pa' ? fonts.gurmukhi : fonts.devanagari }] : style} />;
  }

  const outer: Record<string, unknown> = {};
  const inner: Record<string, unknown> = { ...flat, ...room };
  for (const k of OUTER) if (k in flat) { outer[k] = flat[k]; delete inner[k]; }
  if (flat.flex || flat.flexGrow) inner.flex = 1;
  if (script) inner.fontFamily = script === 'pa' ? fonts.gurmukhi : fonts.devanagari;
  inner.paddingRight = Math.max(Number(flat.paddingRight ?? flat.paddingHorizontal ?? flat.padding ?? 0) || 0, MIN_TOUCH);
  const quiet = appMode || active; // the phone's own keyboard stays down

  const toggle = () => {
    const h = hostRef.current;
    if (!h) return;
    if (active) {
      h.close(id.current);
      if (!appMode) { input.current?.blur(); setTimeout(() => input.current?.focus(), 60); }
      return;
    }
    if (Platform.OS !== 'web') DeviceKeyboard.dismiss();
    h.open(target.current!);
    setTimeout(() => input.current?.focus(), 60);
  };

  return (
    <View style={outer as ViewStyle}>
      <TextInput
        ref={setRef}
        {...props}
        {...langAttr}
        defaultValue={undefined}
        value={value}
        style={inner as TextStyle}
        selection={active && forced ? forced : props.selection}
        showSoftInputOnFocus={quiet ? false : props.showSoftInputOnFocus}
        inputMode={quiet ? 'none' : props.inputMode}
        onChangeText={(txt) => {
          roman.current = '';
          if (props.value === undefined) setOwn(txt);
          latest.current = { props, value: txt };
          props.onChangeText?.(txt);
        }}
        onSelectionChange={(e: NativeSyntheticEvent<TextInputSelectionChangeEventData>) => {
          const s2 = e.nativeEvent.selection;
          if (s2.start !== sel.current.start || s2.end !== sel.current.end) { roman.current = ''; setForced(null); }
          sel.current = { start: s2.start, end: s2.end };
          props.onSelectionChange?.(e);
        }}
        onFocus={(e) => {
          props.onFocus?.(e);
          const h = hostRef.current;
          if (!h) return;
          if (appMode) h.open(target.current!);
          else if (h.activeId !== null && h.activeId !== id.current) h.close();
        }}
      />
      <Pressable
        onPress={toggle}
        accessibilityRole="button"
        accessibilityLabel={ct(active ? KB_TEXT.globeClose : KB_TEXT.globe)}
        accessibilityState={{ selected: active }} {...pressedState(active)}
        testID="kb-globe"
        style={[s.globe, props.multiline ? { height: MIN_TOUCH } : { bottom: 0 }]}
      >
        <Ionicons name="globe-outline" size={20} color={active ? t.icon : t.sub} />
      </Pressable>
    </View>
  );
});

const s = StyleSheet.create({
  panel: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 2, paddingHorizontal: 3 },
  inner: { width: '100%', maxWidth: 760, alignSelf: 'center' },
  head: { flexDirection: 'row', alignItems: 'center', paddingLeft: 6, minHeight: MIN_TOUCH },
  row: { flexDirection: 'row', marginBottom: 4, gap: 4 },
  key: { minHeight: MIN_TOUCH, borderRadius: radius.chip, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 1 },
  globe: { position: 'absolute', right: 0, top: 0, width: MIN_TOUCH, minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
});
