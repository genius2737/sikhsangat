import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { Modal } from '@/page/Modal';
import { useSheet } from '@/page/sheet';
import { KeyboardArea, TextBox } from '@/keyboard/Keyboard';
import { Button, MIN_TOUCH, radius, space, type, typo, useTheme } from '@/ui';
import { useLines, useTextScale } from '@/display/lines';
import { Icon } from '@/art/Icon';
import { SearchField } from '@/page/parts';
import { useChrome, useSaid, useWords } from '@/chrome/useChrome';
import { LIMITS, TEXT as EN, ownNameProblem, pickMatches } from './logic';

// One compact line that opens a searchable list, like a city picker: the line shows what is chosen, a tap opens a sheet with a
// search box and the options, a tap on an option chooses it and closes the sheet. With `other`, the last row is "Other": it
// opens a box to type your own name, which is saved (kept on this phone, and offered to everyone once a post using it is approved).
export type PickOption = { id: string; label: string };
export type PickOther = { title: string; hint: string; onSave: (text: string) => void };

export function Picker({ label, value, empty, options, selected, onSelect, other, invalid }: {
  label: string;
  value: string; // what is chosen, in words ('' = nothing yet)
  empty: string; // the line when nothing is chosen
  options: readonly PickOption[];
  selected: string; // the id that is chosen
  onSelect: (id: string) => void;
  other?: PickOther;
  invalid?: boolean;
}) {
  const sheet = useSheet();
  const t = useTheme();
  const lines = useLines();
  const tall = useTextScale() >= 1.5; // large letters: the name above, the choice under it, so the choice is not one word on a line
  const TEXT = useWords(EN);
  const say = useSaid();
  const ct = useChrome();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [step, setStep] = useState<'list' | 'other'>('list');
  const [own, setOwn] = useState('');
  const [problem, setProblem] = useState('');
  const shown = useMemo(() => pickMatches(options, q), [options, q]);
  const short = options.length <= 8 && !other; // a few choices are all on the screen: no search box, and the sheet is only as tall as they are
  const close = () => { setOpen(false); setQ(''); setStep('list'); setOwn(''); setProblem(''); };
  const choose = (id: string) => { onSelect(id); close(); };
  const typed = q.trim();
  const toOther = (start: string) => { setOwn(start.slice(0, LIMITS.custom)); setProblem(''); setStep('other'); };
  const saveOwn = () => {
    const msg = ownNameProblem(own);
    if (msg) { setProblem(msg); return; }
    other?.onSave(own.trim());
    close();
  };

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value || empty}`}
        accessibilityHint={TEXT.pickerHint}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: MIN_TOUCH, marginTop: 8, paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.field, borderWidth: 1, borderColor: invalid ? t.danger : t.line, backgroundColor: t.card, opacity: pressed ? 0.75 : 1 })}
      >
        <View style={tall ? { flex: 1 } : { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Text style={[typo('small', label), { color: t.sub }]}>{label}</Text>
          <Text numberOfLines={lines(2)} style={[typo('bodyStrong', value || empty), { color: value ? t.ink : t.sub }, tall ? null : { flex: 1, textAlign: 'right' }]}>{value || empty}</Text>
        </View>
        <Icon name="chevron-down" size={18} color={t.icon} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <KeyboardArea>
          <View style={{ flex: 1, backgroundColor: 'rgba(12,23,24,0.55)', ...sheet.place }}>
            <Pressable accessibilityLabel={TEXT.pickerClose} onPress={close} style={{ flex: 1 }} />
            <View accessibilityViewIsModal style={{ backgroundColor: t.bg, ...sheet.corners, padding: space.lg, maxHeight: '85%', minHeight: short ? undefined : '55%', width: '100%', maxWidth: 560, alignSelf: 'center', gap: space.sm }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text accessibilityRole="header" style={[typo('heading', label), { color: t.ink, flex: 1 }]}>{label}</Text>
                <Pressable onPress={close} accessibilityRole="button" accessibilityLabel={TEXT.pickerClose} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="close" size={22} color={t.icon} />
                </Pressable>
              </View>

              {step === 'list' ? (
                <>
                  {short ? null : <SearchField value={q} onChangeText={setQ} placeholder={TEXT.pickerSearch} accessibilityLabel={TEXT.pickerSearch} autoCapitalize="none" />}
                  <FlatList
                    data={shown}
                    keyExtractor={(o) => o.id}
                    keyboardShouldPersistTaps="handled"
                    style={{ flexGrow: 0 }}
                    ListEmptyComponent={<Text style={[typo('body', TEXT.pickerNone), { color: t.sub, paddingVertical: 12 }]}>{TEXT.pickerNone}</Text>}
                    renderItem={({ item }) => {
                      const on = item.id === selected;
                      return (
                        <Pressable
                          onPress={() => choose(item.id)}
                          accessibilityRole="button"
                          accessibilityState={{ selected: on }}
                          aria-selected={on}
                          accessibilityLabel={item.label}
                          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: MIN_TOUCH, paddingVertical: 8, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: t.line, opacity: pressed ? 0.7 : 1 })}
                        >
                          <Text style={[typo(on ? 'bodyStrong' : 'body', item.label), { color: t.ink, flex: 1 }]}>{item.label}</Text>
                          {on ? <Icon name="checkmark" size={20} color={t.primary} /> : null}
                        </Pressable>
                      );
                    }}
                    ListFooterComponent={other ? (
                      <>
                        {typed ? (
                          <Pressable onPress={() => toOther(typed)} accessibilityRole="button" accessibilityLabel={ct('Use "{text}"', { text: typed })} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: MIN_TOUCH, paddingVertical: 8, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: t.line, opacity: pressed ? 0.7 : 1 })}>
                            <Icon name="add" size={20} color={t.primary} />
                            <Text style={[typo('bodyStrong', ct('Use "{text}"', { text: typed })), { color: t.ink, flex: 1 }]}>{ct('Use "{text}"', { text: typed })}</Text>
                          </Pressable>
                        ) : null}
                        <Pressable onPress={() => toOther('')} accessibilityRole="button" accessibilityLabel={`${TEXT.otherLabel}. ${other.title}`} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: MIN_TOUCH, paddingVertical: 8, paddingHorizontal: 4, opacity: pressed ? 0.7 : 1 })}>
                          <Text style={[typo('bodyStrong', TEXT.otherLabel), { color: t.ink, flex: 1 }]}>{TEXT.otherLabel}</Text>
                          <Icon name="chevron-forward" size={18} color={t.icon} />
                        </Pressable>
                      </>
                    ) : null}
                  />
                </>
              ) : (
                <View style={{ gap: space.sm }}>
                  <Pressable onPress={() => setStep('list')} accessibilityRole="button" accessibilityLabel={TEXT.otherBack} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: MIN_TOUCH }}>
                    <Icon name="chevron-back" size={18} color={t.icon} />
                    <Text style={[typo('label', TEXT.otherBack), { color: t.ink }]}>{TEXT.otherBack}</Text>
                  </Pressable>
                  <Text style={[typo('label', other?.title), { color: t.ink }]}>{other?.title}</Text>
                  <TextBox
                    value={own}
                    onChangeText={(v: string) => { setOwn(v); setProblem(''); }}
                    accessibilityLabel={other?.title}
                    accessibilityHint={other?.hint}
                    placeholder={other?.hint}
                    placeholderTextColor={t.sub}
                    maxLength={LIMITS.custom}
                    autoFocus
                    returnKeyType="done"
                    onSubmitEditing={saveOwn}
                    style={[type.body, { color: t.ink, minHeight: MIN_TOUCH, borderWidth: 1, borderColor: problem ? t.danger : t.line, borderRadius: radius.chip, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: t.card }]}
                  />
                  <Text style={[type.small, { color: t.sub, textAlign: 'right' }]}>{`${own.length} / ${LIMITS.custom}`}</Text>
                  {problem ? <Text accessibilityLiveRegion="polite" style={[typo('small', say(problem)), { color: t.danger }]}>{say(problem)}</Text> : null}
                  <Text style={[typo('small', TEXT.otherRemembered), { color: t.sub }]}>{TEXT.otherRemembered}</Text>
                  <Button title={TEXT.otherSave} onPress={saveOwn} />
                </View>
              )}
            </View>
            {sheet.centred ? <Pressable accessibilityLabel={TEXT.pickerClose} onPress={close} style={{ flex: 1 }} /> : null}
          </View>
        </KeyboardArea>
      </Modal>
    </>
  );
}
