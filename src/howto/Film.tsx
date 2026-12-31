// "See how the app works": the film of the whole app, over Home, in the app's own video player and in the language the person picks.
// It opens in the app's own language. The links come from the dashboard (App settings, ./video.ts).
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/art/Icon';
import { useContent } from '@/content';
import { useChromeLang } from '@/chrome/useChrome';
import { EmbedView } from '@/links/EmbedView';
import { sound } from '@/listen/oneSound';
import { Modal } from '@/page/Modal';
import { useSheet } from '@/page/sheet';
import { MIN_TOUCH, radius, space, typo, useMotionOff, useTheme } from '@/ui';
import { SEE } from './FilmRow';
import { FILM_LANGS, filmsOf, type FilmLang } from './video';

const PICK = { en: 'Choose the language of the video', pa: 'ਵੀਡੀਓ ਦੀ ਭਾਸ਼ਾ ਚੁਣੋ', hi: 'वीडियो की भाषा चुनें' };
const CLOSE = { en: 'Close', pa: 'ਬੰਦ ਕਰੋ', hi: 'बंद करें' };

export default function Film({ onClose }: { onClose: () => void }) {
  const t = useTheme(), lang = useChromeLang(), { content } = useContent(), shut = useRef(onClose), sheet = useSheet(), insets = useSafeAreaInsets(), still = useMotionOff();
  const { height } = useWindowDimensions();
  shut.current = onClose;
  const films = filmsOf(content.config);
  const [pick, setPick] = useState<FilmLang | null>(null); // null: the app's own language
  const now = pick ?? lang;
  // One sound at a time: it stops what sounded before, and closes when another sound starts (Play on the lock screen).
  const [mine] = useState(() => sound(() => shut.current()));
  useEffect(() => { mine.starts(); return mine.off; }, [mine]);
  if (!films) return null;
  return (
    <Modal visible transparent animationType={still ? 'none' : 'fade'} onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(12,23,24,0.55)', ...sheet.place }}>
        <View accessibilityViewIsModal style={{ backgroundColor: t.card, ...sheet.corners, width: '100%', maxWidth: 860, maxHeight: height - insets.top - 12, alignSelf: 'center', paddingTop: space.sm, paddingBottom: insets.bottom }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 16, paddingRight: 6 }}>
            <Text accessibilityRole="header" style={[typo('title', SEE[lang], 20), { color: t.ink, flex: 1 }]}>{SEE[lang]}</Text>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={CLOSE[lang]} style={({ pressed }) => ({ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}><Icon name="close" size={23} color={t.ink} /></Pressable>
          </View>
          <View accessibilityRole="radiogroup" accessibilityLabel={PICK[lang]} style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 6 }}>
            {FILM_LANGS.map(({ id, name }) => {
              const sel = id === now;
              return (
                <Pressable key={id} onPress={() => setPick(id)} accessibilityRole="radio" accessibilityState={{ checked: sel }} aria-checked={sel} accessibilityLabel={name}
                  style={({ pressed }) => ({ flex: 1, minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', borderRadius: radius.chip, borderWidth: 1, borderColor: sel ? t.accent : t.line, backgroundColor: sel ? t.sand : t.card, opacity: pressed ? 0.6 : 1 })}>
                  <Text style={[typo('label', name), { color: t.ink }]}>{name}</Text>
                </Pressable>
              );
            })}
          </View>
          {/* Another language is another film: a new player, so the one before stops. */}
          <View style={{ flexShrink: 1 }}><EmbedView key={films[now]} url={films[now]} title={SEE[lang]} playNow room={height - insets.top - insets.bottom - 200} /></View>
        </View>
      </View>
    </Modal>
  );
}
