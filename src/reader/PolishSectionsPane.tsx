// The Sections side pane in the reader (feat_design_polish, job 122). A button opens a pane from the left that lists the
// bani's own sections, marks the one being read, and jumps to the one chosen. Text size and translations stay in the
// reader's existing Text panel. The section names come from the reader's data, never typed here.
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Modal } from '@/page/Modal';
import { Icon } from '@/art/Icon';
import { IkOnkar } from '@/art/Symbols';
import { modalAnimation } from '@/a11y';
import { MIN_TOUCH, Pill, fonts, radius, type, typo, useMotionOff, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';

export type SectionItem = { label: string; index: number };

// The section being read: the last one that starts at or above the verse on screen.
export const currentSection = (sections: SectionItem[], verse: number) => {
  let at = -1;
  sections.forEach((s, k) => { if (s.index <= verse) at = k; });
  return at;
};

export function SectionsPane({ sections, title, current, onPick }: { sections: SectionItem[]; title: string; current: () => number; onPick: (s: SectionItem) => void }) {
  const t = useTheme();
  const motionOff = useMotionOff();
  const ct = useChrome();
  const reading = ct('Reading');
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(-1);
  const show = () => { setAt(currentSection(sections, current())); setOpen(true); };
  return (
    <View style={{ marginBottom: 24, alignItems: 'flex-start' }}>
      <Pill label={title} icon="list" onPress={show} accessibilityLabel={`${title}, ${sections.length}`} />
      <Modal visible={open} transparent animationType={modalAnimation(motionOff, 'fade')} onRequestClose={() => setOpen(false)} accessibilityViewIsModal>
        <View style={{ flex: 1, flexDirection: 'row' }}>
          <View accessibilityViewIsModal style={{ width: '82%', maxWidth: 360, backgroundColor: t.bg, paddingTop: 48, paddingHorizontal: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, gap: 8 }}>
              <IkOnkar size={28} color={t.icon} />
              <Text accessibilityRole="header" style={[typo('title', title), { color: t.ink, flex: 1 }]}>{title}</Text>
              <Pressable onPress={() => setOpen(false)} accessibilityRole="button" accessibilityLabel={ct('Close')} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="close" size={24} color={t.ink} />
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={{ paddingVertical: 8 }}>
              {sections.map((s, k) => {
                const here = k === at;
                return (
                  <Pressable
                    key={s.index}
                    onPress={() => { setOpen(false); onPick(s); }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: here }} aria-selected={here}
                    accessibilityLabel={`${k + 1}. ${s.label}${here ? ', ' + reading : ''}`}
                    style={{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, borderRadius: radius.field, backgroundColor: here ? t.card : 'transparent', borderLeftWidth: 4, borderLeftColor: here ? t.accent : 'transparent' }}
                  >
                    <Text style={[typo('body', `${k + 1}. ${s.label}`), { flex: 1, color: t.ink, fontFamily: here ? fonts.bold : fonts.body }]}>{`${k + 1}. ${s.label}`}</Text>
                    {here ? <Text style={[typo('small', reading), { color: t.icon, fontFamily: fonts.bold }]}>{reading}</Text> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
          <Pressable style={{ flex: 1, backgroundColor: 'rgba(11,30,40,0.45)' }} onPress={() => setOpen(false)} accessibilityRole="button" accessibilityLabel={ct('Close sections')} />
        </View>
      </Modal>
    </View>
  );
}
