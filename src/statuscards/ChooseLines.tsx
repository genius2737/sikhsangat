// "Choose lines" on the status card page: the text the card is from, with the chosen lines ticked. What a press does is in
// closing.ts (up to four lines that stand together); the picture behind follows each press.
import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Modal } from '@/page/Modal';
import { useSheet } from '@/page/sheet';
import { Button, MIN_TOUCH, fonts, GURMUKHI_LINE, space, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { joinClosingMarks, keepMark } from '@/reader/closing';
import type { Lang } from '@/dailyhukamnama/logic';
import { tapLine } from './closing';
import { tr, type CardLine } from './logic';

export function ChooseLines({ lines, chosen, lang, note, onChange, onBack, onClose }: {
  lines: CardLine[]; chosen: number[]; lang: Lang; note: string; onChange: (chosen: number[]) => void;
  onBack?: () => void; // back to the closing lines; not there when they are the ones chosen, or for a text that has none
  onClose: () => void;
}) {
  const t = useTheme();
  const sheet = useSheet();
  const [full, setFull] = useState(false);
  const scroll = useRef<ScrollView>(null);
  const first = useRef<number | null>(chosen[0] ?? 0); // the list opens at the chosen lines, once
  const press = (i: number) => { const r = tapLine(chosen, i, lines); setFull(r.full); if (!r.full) onChange(r.chosen); };
  const say = full ? tr('chooseFull', lang) : note;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(12,23,24,0.55)', ...sheet.place }}>
        <View accessibilityViewIsModal style={{ backgroundColor: t.bg, ...sheet.corners, padding: space.lg, maxHeight: '88%', width: '100%', maxWidth: 640, alignSelf: 'center' }}>
          <Text accessibilityRole="header" style={[typo('title', tr('choose', lang)), { color: t.ink }]}>{tr('choose', lang)}</Text>
          <Text style={[typo('small', tr('chooseHow', lang)), { color: t.sub, marginBottom: space.sm }]}>{tr('chooseHow', lang)}</Text>
          <ScrollView ref={scroll} style={{ flexShrink: 1, borderTopWidth: 1, borderBottomWidth: 1, borderColor: t.line }}>
            {lines.map((l, i) => {
              if (l.heading) return <Text key={i} style={{ color: t.sub, fontFamily: fonts.gurmukhi, fontSize: 16, lineHeight: GURMUKHI_LINE(16), textAlign: 'center', paddingVertical: 6 }}>{l.gurmukhi}</Text>;
              const has = chosen.includes(i);
              return (
                <Pressable key={i} onPress={() => press(i)} accessibilityRole="checkbox" accessibilityLabel={l.gurmukhi} accessibilityState={{ checked: has }} aria-checked={has}
                  onLayout={(e) => { if (first.current === i) { first.current = null; scroll.current?.scrollTo({ y: Math.max(0, e.nativeEvent.layout.y - 100), animated: false }); } }}
                  style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: 8, paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: t.line, backgroundColor: has ? t.sand : 'transparent', opacity: pressed ? 0.7 : 1 })}>
                  <Icon name={has ? 'checkbox' : 'square-outline'} size={24} color={t.icon} />
                  <Text style={{ color: t.ink, flex: 1, fontFamily: fonts.gurmukhi, fontSize: 19, lineHeight: GURMUKHI_LINE(19) }}>{keepMark(joinClosingMarks(l.gurmukhi))}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          {say ? <Text accessibilityLiveRegion="polite" style={[typo('bodyStrong', say), { color: t.ink, marginTop: space.sm }]}>{say}</Text> : null}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: space.md }}>
            <Button title={tr('done', lang)} icon="checkmark" onPress={onClose} />
            {onBack ? <Button title={tr('backClosing', lang)} icon="refresh" tone="ghost" onPress={() => { setFull(false); onBack(); }} /> : null}
          </View>
        </View>
      </View>
    </Modal>
  );
}
