import React, { memo, useEffect, useState } from 'react';
import { Image, Pressable, StyleProp, Text, View, ViewStyle } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { LangHint } from '@/keyboard/LangSwitcher';
import { asciiDigits } from '@/keyboard/logic';
import { edge, fonts, GURMUKHI_LINE, IconName, MIN_TOUCH, radius, Screen, type, typo } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptySaved } from '@/art';
import { Icon } from '@/art/Icon';
import { useContent } from '@/content';
import { displayName, lifeYears, type Person, type Relation } from './logic';
import { takeBack, useFamily, useLook, useRemoved, useWords, type Look } from './hooks';
import { photoUri } from './files';
import { useChromeLang } from '@/chrome/useChrome';
import { relationPath } from './logic';
import type { Words } from './strings';
import { HomeButton } from '@/page/WayOn';
import { router } from 'expo-router';

// Shown instead of a Family tree screen while the feature is switched off (e.g. an old link).
export function FamilyGate({ children }: { children: React.ReactNode }) {
  const { on } = useContent();
  const S = useWords();
  if (on('familytree')) return <>{children}</>;
  return <Screen><StateNote art={EmptySaved} body={S.notOn}><HomeButton /></StateNote></Screen>;
}

export function NotFound() {
  const S = useWords();
  return (
    <Screen>
      <StateNote art={EmptySaved} body={S.notFound} action={S.myTrees} onAction={() => router.replace('/familytree')} />
    </Screen>
  );
}

// A part of a page: set off by a hairline, not boxed.
export function Block({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const look = useLook();
  return <View style={[{ borderTopWidth: look.border, borderTopColor: look.line, paddingVertical: 14 }, style]}>{children}</View>;
}

// One row that opens the parts a beginner does not need yet. `startOpen` for a part that already holds something.
// `wrong`: what a Save found wrong in it; it opens then, each time, so that the message is seen.
export function More({ label, startOpen = false, wrong, children }: { label: string; startOpen?: boolean; wrong?: object; children: React.ReactNode }) {
  const look = useLook();
  const [open, setOpen] = useState(startOpen);
  useEffect(() => { if (wrong) setOpen(true); }, [wrong]);
  return (
    <View style={{ borderTopWidth: look.border, borderBottomWidth: look.border, borderColor: look.line, marginVertical: 10 }}>
      <Pressable onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityState={{ expanded: open }} aria-expanded={open}
        style={({ pressed }) => ({ minHeight: Math.max(56, look.fs(48)), flexDirection: 'row', alignItems: 'center', gap: 10, opacity: pressed ? 0.7 : 1 })}>
        <T bold style={{ flex: 1 }}>{label}</T>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={look.fs(20)} color={look.t.icon} />
      </Pressable>
      {open ? <View style={{ paddingTop: 6, paddingBottom: 14 }}>{children}</View> : null}
    </View>
  );
}

// "Gurdev Singh was removed from the tree. Undo": on every family tree screen after a person or a whole tree is removed.
export function TakeBack({ treeId }: { treeId?: string }) {
  const look = useLook();
  const S = useWords();
  const r = useRemoved();
  if (!r || (treeId && r.treeId !== treeId)) return null;
  return (
    <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: look.t.sand, borderRadius: radius.card, padding: 10, paddingLeft: 16, marginBottom: 12 }}>
      <T style={{ flex: 1 }}>{r.kind === 'tree' ? S.treeDeleted(r.name) : S.removed(r.name)}</T>
      <View style={{ width: '42%' }}><BigButton wide label={S.undo} icon="refresh" onPress={takeBack} /></View>
    </View>
  );
}

// Plain text, sized by the Large text setting.
export function T({ children, size = 15, bold, muted, style, lines, selectable }: { children: React.ReactNode; size?: number; bold?: boolean; muted?: boolean; style?: object; lines?: number; selectable?: boolean }) {
  const look = useLook();
  const base = typo(bold ? 'bodyStrong' : 'body', children, look.fs(size), Math.round(look.fs(size) * 1.4));
  return (
    <Text numberOfLines={lines} selectable={selectable} style={[base, { color: muted ? look.sub : look.ink }, style]}>
      {children}
    </Text>
  );
}

// A big, clear button: icon above or beside a short label. At least 56 points high.
export function BigButton({ label, icon, onPress, tone = 'card', wide, disabled }: { label: string; icon?: IconName; onPress: () => void; tone?: 'card' | 'primary' | 'accent' | 'danger'; wide?: boolean; disabled?: boolean }) {
  const look = useLook();
  const { t } = look;
  const c = tone === 'primary' ? { bg: t.primary, fg: t.onPrimary, bd: t.primary }
    : tone === 'accent' ? { bg: t.accent, fg: t.onAccent, bd: t.accent }
    : tone === 'danger' ? { bg: t.card, fg: t.danger, bd: t.danger }
    : { bg: t.card, fg: t.ink, bd: look.line };
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => ({
        width: wide ? '100%' : '48%', minHeight: Math.max(56, look.fs(56)), borderRadius: radius.chip, borderWidth: look.border, borderColor: c.bd, borderBottomWidth: edge.width, borderBottomColor: look.highContrast ? c.bd : t.edge, backgroundColor: c.bg,
        flexDirection: 'row', alignItems: 'center', justifyContent: wide ? 'center' : 'flex-start', gap: 10, paddingHorizontal: 14, paddingVertical: 10,
        opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
      })}
    >
      {icon ? <Icon name={icon} size={look.fs(22)} color={tone === 'card' ? t.icon : c.fg} /> : null}
      <Text style={[typo('bodyStrong', label, look.fs(16), look.fs(22)), { color: c.fg, flexShrink: 1 }]}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, value, onChange, hint, placeholder, keyboard, multiline, gurmukhi, autoFocus, error, maxLength }: {
  label: string; value: string; onChange: (v: string) => void; hint?: string; placeholder?: string; keyboard?: 'default' | 'phone-pad' | 'numbers-and-punctuation';
  multiline?: boolean; gurmukhi?: boolean; autoFocus?: boolean; error?: string; maxLength?: number;
}) {
  const look = useLook();
  const { t } = look;
  const { on } = useContent();
  // Date and phone boxes take Gurmukhi and Hindi digits too (feat_keypads).
  const change = keyboard && keyboard !== 'default' && on('keypads') ? (v: string) => onChange(asciiDigits(v)) : onChange;
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={[typo('label', label, look.fs(15), look.fs(20)), { color: look.ink, marginBottom: 6 }]}>{label}</Text>
      <TextBox
        value={value}
        onChangeText={change}
        placeholder={placeholder}
        placeholderTextColor={look.sub}
        keyboardType={keyboard}
        multiline={multiline}
        autoFocus={autoFocus}
        maxLength={maxLength}
        accessibilityLabel={label}
        accessibilityHint={hint}
        style={{
          minHeight: multiline ? 88 : Math.max(MIN_TOUCH + 4, look.fs(48)), borderRadius: radius.chip, borderWidth: error ? 2 : look.border, borderColor: error ? t.danger : look.line,
          backgroundColor: t.card, color: t.ink, paddingHorizontal: 14, paddingVertical: 10, textAlignVertical: multiline ? 'top' : 'center',
          fontFamily: gurmukhi ? fonts.gurmukhi : typo('body', value || placeholder).fontFamily, fontSize: look.fs(gurmukhi ? 18 : 16),
        }}
      />
      {!keyboard || keyboard === 'default' ? <LangHint color={look.sub} /> : null}
      {error ? <Text accessibilityLiveRegion="polite" style={[typo('small', error, look.fs(13), look.fs(18)), { color: t.danger, marginTop: 4 }]}>{error}</Text>
        : hint ? <Text style={[typo('small', hint, look.fs(13), look.fs(18)), { color: look.sub, marginTop: 4 }]}>{hint}</Text> : null}
    </View>
  );
}

// The optional Gurmukhi name: a button until it is wanted (or already filled in), then a field.
export function GurmukhiName({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(!!value);
  const S = useWords();
  if (!open && !value) return <View style={{ marginBottom: 14 }}><BigButton wide label={S.addGurmukhi} icon="add-circle-outline" onPress={() => setOpen(true)} /></View>;
  return <Field label={S.nameGurmukhi} value={value} onChange={onChange} hint={S.gurmukhiHint} gurmukhi autoFocus={!value} />;
}

// Choose one of a few options, as big pills.
export function Choice<V extends string>({ label, value, options, onChange }: { label: string; value: V; options: { value: V; label: string }[]; onChange: (v: V) => void }) {
  const look = useLook();
  const { t } = look;
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={[typo('label', label, look.fs(15)), { color: look.ink, marginBottom: 6 }]}>{label}</Text>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Pressable
              key={o.value}
              onPress={() => onChange(o.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }} aria-checked={on}
              style={({ pressed }) => ({
                minHeight: Math.max(MIN_TOUCH, look.fs(44)), paddingHorizontal: 18, borderRadius: radius.control, borderWidth: on ? 2 : look.border,
                borderColor: on ? t.primary : look.line, backgroundColor: on ? t.primary : t.card, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.85 : 1,
              })}
            >
              <Text style={[typo('label', o.label), { color: on ? t.onPrimary : t.ink, fontSize: look.fs(15) }]}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function SwitchRow({ label, detail, value, onChange }: { label: string; detail?: string; value: boolean; onChange: (v: boolean) => void }) {
  const look = useLook();
  const { t } = look;
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }} aria-checked={value}
      accessibilityLabel={label}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 8, opacity: pressed ? 0.85 : 1 })}
    >
      <View style={{ flex: 1 }}>
        <T bold>{label}</T>
        {detail ? <T size={13} muted>{detail}</T> : null}
      </View>
      <View style={{ width: 52, height: 30, borderRadius: radius.round, padding: 3, backgroundColor: value ? t.primary : t.track, alignItems: value ? 'flex-end' : 'flex-start', borderWidth: look.highContrast ? 2 : 0, borderColor: t.ink }}>
        <View style={{ width: 24, height: 24, borderRadius: radius.round, backgroundColor: value ? t.onPrimary : t.card }} />
      </View>
    </Pressable>
  );
}

export function DisplayPrefs() {
  const { state, setPrefs } = useFamily();
  const S = useWords();
  return (
    <View>
      <T bold size={17}>{S.displayTitle}</T>
      <SwitchRow label={S.largeText} detail={S.largeTextDetail} value={state.prefs.largeText} onChange={(v) => setPrefs({ largeText: v })} />
      <SwitchRow label={S.highContrast} detail={S.highContrastDetail} value={state.prefs.highContrast} onChange={(v) => setPrefs({ highContrast: v })} />
    </View>
  );
}

// A short message in a coloured box (errors and confirmations), read out by screen readers.
export function Notice({ text, bad }: { text: string; bad?: boolean }) {
  const look = useLook();
  const { t } = look;
  if (!text) return null;
  return (
    <View accessibilityLiveRegion="polite" style={{ borderRadius: radius.chip, padding: 12, marginBottom: 12, backgroundColor: bad ? t.sand : t.mint, borderWidth: bad ? look.border : look.highContrast ? 2 : 0, borderColor: bad ? t.danger : t.ink }}>
      <Text style={[typo('body', text, look.fs(15), look.fs(21)), { color: bad ? t.danger : t.ink }]}>{text}</Text>
    </View>
  );
}

const initials = (p: Person) => (displayName(p) || '?').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
export function Avatar({ p, size }: { p: Person; size: number }) {
  const look = useLook();
  const { t } = look;
  if (p.photo) return <Image source={{ uri: photoUri(p.photo) }} accessibilityLabel={displayName(p) || undefined} accessibilityIgnoresInvertColors style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: t.sand }} />;
  const bg = p.gender === 'f' ? t.sand : p.gender === 'm' ? t.mint : t.track;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', borderWidth: look.highContrast ? 1 : 0, borderColor: t.ink }}>
      <Text style={{ fontFamily: initials(p).match(/[਀-੿]/) ? fonts.gurmukhiBold : fonts.bold, fontSize: size * 0.38, color: t.ink }}>{initials(p)}</Text>
    </View>
  );
}

// The words for a relation. `pa` is the relation name in the script of the app language (Gurmukhi, or Devanagari when
// the app language is Hindi; `script` says which), `roman` the Roman spelling of the Punjabi name (English only:
// a Punjabi reader has it in Gurmukhi), and `english` the family path ("Father's brother") in the app language.
export type RelationText = { pa: string; roman: string; english: string; script: 'pa' | 'hi' };
export function relationText(r: Relation | undefined, S: Words, lang: 'en' | 'pa' | 'hi' = 'en'): RelationText {
  const script = lang === 'hi' ? 'hi' : 'pa';
  if (!r) return { pa: '', roman: '', english: '', script };
  if (r.path === '') return { pa: '', roman: '', english: S.you, script };
  return {
    pa: (lang === 'hi' ? r.term?.hi : r.term?.pa) ?? '',
    roman: lang === 'en' ? r.term?.roman ?? '' : '',
    // One step away the path is the relation's own name ("ਪਿਤਾ" after "ਪਿਤਾ ਜੀ"): said once.
    english: lang !== 'en' && r.term && !r.path.includes('.') ? '' : relationPath(r, lang),
    script,
  };
}
// The same, for the screens: follows the app language.
export function useRelationText() {
  const S = useWords();
  const lang = useChromeLang();
  return (r: Relation | undefined) => relationText(r, S, lang);
}

// One person in the tree view. Width and text follow the zoom.
export const PersonCard = memo(function PersonCard({ p, rel, zoom, look, spouse, folded, hasChildren, onPress, onToggle }: {
  p: Person; rel: Relation | undefined; zoom: number; look: Look; spouse: boolean; folded: number | undefined; hasChildren: boolean;
  onPress: (id: string) => void; onToggle: (id: string) => void;
}) {
  const { t } = look;
  const z = zoom * look.scale;
  const S = useWords();
  const relText = useRelationText();
  const name = displayName(p) || S.unknownName;
  const r = relText(rel);
  const years = lifeYears(p, S);
  const me = rel?.path === '';
  return (
    <View style={{ width: cardWidth(zoom, look.scale), alignItems: 'stretch' }}>
      <Pressable
        onPress={() => onPress(p.id)}
        accessibilityRole="button"
        accessibilityLabel={[name, p.gurmukhi && p.name ? p.gurmukhi : '', r.roman || r.english || r.pa, years, spouse ? S.spouseMark : ''].filter(Boolean).join(', ')}
        style={({ pressed }) => ({
          minHeight: MIN_TOUCH, borderRadius: radius.control * zoom, borderWidth: me ? 2.5 : look.border, borderColor: me ? t.accent : look.line, borderBottomWidth: me ? 4 : edge.width, borderBottomColor: me ? t.accent : look.highContrast ? look.line : t.edge,
          backgroundColor: spouse ? t.sand : t.card, padding: 8 * z, alignItems: 'center', opacity: pressed ? 0.85 : 1,
        })}
      >
        {spouse ? <Icon name="heart" size={12 * z} color={t.icon} style={{ position: 'absolute', left: 6 * z, top: 6 * z }} /> : null}
        <Avatar p={p} size={40 * z} />
        <Text numberOfLines={2} style={[typo('bodyStrong', name, 14 * z, 18 * z), { color: t.ink, textAlign: 'center', marginTop: 4 * z }]}>{name}</Text>
        {p.gurmukhi && p.name ? <Text numberOfLines={1} style={{ fontFamily: fonts.gurmukhi, color: look.sub, fontSize: 13 * z, lineHeight: GURMUKHI_LINE(13 * z) }}>{p.gurmukhi}</Text> : null}
        {years ? <Text numberOfLines={1} style={[typo('small', years, 12 * z, 16 * z), { color: look.sub }]}>{years}</Text> : null}
        {r.pa ? <Text numberOfLines={1} style={{ fontFamily: r.script === 'hi' ? fonts.devanagari : fonts.gurmukhiBold, color: t.ink, fontSize: 13 * z, lineHeight: GURMUKHI_LINE(13 * z), marginTop: 2 * z }}>{r.pa}</Text> : null}
        {r.roman || r.english ? <Text numberOfLines={2} style={[typo('small', r.roman || r.english, 13 * z, 17 * z), { color: look.sub, textAlign: 'center' }]}>{r.roman || r.english}</Text> : null}
      </Pressable>
      {hasChildren ? (
        <Pressable
          onPress={() => onToggle(p.id)}
          accessibilityRole="button"
          accessibilityState={{ expanded: folded === undefined }} aria-expanded={folded === undefined}
          accessibilityLabel={folded !== undefined ? S.branchFolded(name, folded) : S.branchOpen(name)}
          hitSlop={4}
          style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, opacity: pressed ? 0.7 : 1 })}
        >
          <Icon name={folded !== undefined ? 'chevron-down-circle' : 'chevron-up-circle-outline'} size={18 * z} color={folded !== undefined ? t.icon : look.sub} />
          <Text style={[typo('small', S.hideBranch, 12 * z), { color: folded !== undefined ? t.ink : look.sub }]}>{folded !== undefined ? S.showBranch(folded) : S.hideBranch}</Text>
        </Pressable>
      ) : <View style={{ height: MIN_TOUCH }} />}
    </View>
  );
});
export const cardWidth = (zoom: number, scale: number) => Math.round(132 * zoom * scale);
