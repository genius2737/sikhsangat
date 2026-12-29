// A text of our own with its names as links. A press opens a small card over the page (a picture, a line or two, "Open the full page"), so the
// reader keeps the place; closing it leaves the page as it was. Never used on Gurbani (src/topics/logic.ts).
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions, type TextStyle } from 'react-native';
import { Modal } from '@/page/Modal';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, GText, MIN_TOUCH, P, space, typo, useTheme } from '@/ui';
import { TEXT_MAX, type TypeVariant } from '@/theme';
import { Icon } from '@/art/Icon';
import { useSheet } from '@/page/sheet';
import { useContent } from '@/content';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { said, toPictures } from '@/discover/logic';
import { Picture } from '@/discover/Picture';
import { paragraphs, type Lang } from '@/review/logic';
import { linked, nameIn, type Entry } from './logic';
import { useGlossary } from './hooks';

export function TermCard({ entry, onClose }: { entry: Entry; onClose: () => void }) {
  const t = useTheme(), ct = useChrome(), lang = useChromeLang();
  const { content, on } = useContent();
  const sheet = useSheet(), insets = useSafeAreaInsets(), { width } = useWindowDimensions();
  const picture = on('pictures') && entry.picture ? toPictures(content.pictures).find((p) => p.id === entry.picture) : undefined;
  const name = nameIn(entry, lang), line = said(entry.line, lang), room = Math.min(width, 560) - 2 * space.xl;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(12,23,24,0.55)', ...sheet.place }}>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={ct('Close')} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        <View accessibilityViewIsModal style={{ backgroundColor: t.bg, ...sheet.corners, padding: space.xl, paddingBottom: space.xl + (sheet.centred ? 0 : insets.bottom), maxHeight: '85%', width: '100%', maxWidth: 560, alignSelf: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Text accessibilityRole="header" style={[typo('title', name), { color: t.ink }]}>{name}</Text>
              {entry.name.pa && entry.name.pa !== name ? <GText size={18} muted>{entry.name.pa}</GText> : null}
            </View>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={ct('Close')} hitSlop={4} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', marginTop: -8, marginRight: -8 }}>
              <Icon name="close" size={24} color={t.ink} />
            </Pressable>
          </View>
          <ScrollView style={{ flexGrow: 0, marginTop: 12 }}>
            {picture ? <View style={{ marginBottom: 14 }}><Picture row={picture} width={picture.guru ? Math.min(room, 200) : room} title={false} /></View> : null}
            <P>{line}</P>
          </ScrollView>
          <Button title={ct('Open the full page')} style={{ marginTop: 16 }} onPress={() => { onClose(); router.push(entry.href as never); }} />
        </View>
      </View>
    </Modal>
  );
}

/** Paragraphs of our own words. A name is a link once in the whole text, three at most in a paragraph; `self` is the page's own key. */
export function Linked({ text, lang, self, gap = 8, variant = 'body', style }: { text: string; lang: Lang; self?: string; gap?: number; variant?: TypeVariant; style?: TextStyle }) {
  const t = useTheme(), ct = useChrome(), list = useGlossary();
  const [open, setOpen] = useState<Entry | null>(null);
  const lines = useMemo(() => { const used = new Set<string>(); return paragraphs(text).map((p) => ({ text: p, pieces: linked(p, lang, list, used, self) })); }, [text, lang, list, self]);
  return (
    <>
      {lines.map((x, n) => (
        <Text key={n} style={[typo(variant, x.text), { color: t.ink, maxWidth: TEXT_MAX, marginBottom: n < lines.length - 1 ? gap : 0 }, style]}>
          {x.pieces.map((p, i) => (p.entry ? (
            <Text key={i} accessibilityRole="link" accessibilityHint={ct('Opens a short note')} onPress={() => setOpen(p.entry ?? null)} style={{ color: t.icon, textDecorationLine: 'underline' }}>{p.text}</Text>
          ) : p.text))}
        </Text>
      ))}
      {open ? <TermCard entry={open} onClose={() => setOpen(null)} /> : null}
    </>
  );
}
