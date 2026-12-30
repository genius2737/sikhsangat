// The slide show of one page: it moves on by itself, and can be stopped, gone back and gone forward. A sheet over the page.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '@/art/Icon';
import { useContent } from '@/content';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { Modal } from '@/page/Modal';
import { useSheet } from '@/page/sheet';
import { Button, MIN_TOUCH, radius, space, typo, useMotionOff, useTheme } from '@/ui';
import { HOW } from './Button';
import { says, showsRows, slideMs, slidesFor } from './logic';
import type { Guide, Say } from './make';
import { Picture, WhereMark } from './Picture';

const T = {
  close: { en: 'Close', pa: 'ਬੰਦ ਕਰੋ', hi: 'बंद करें' }, back: { en: 'Go back one', pa: 'ਇੱਕ ਪਿੱਛੇ', hi: 'एक पीछे' }, next: { en: 'Go to the next', pa: 'ਅਗਲਾ', hi: 'अगला' },
  stop: { en: 'Stop here', pa: 'ਇੱਥੇ ਰੋਕੋ', hi: 'यहाँ रोकें' }, go: { en: 'Go on by itself', pa: 'ਆਪੇ ਚੱਲਣ ਦਿਓ', hi: 'अपने आप चलने दें' },
  again: { en: 'See it again', pa: 'ਫਿਰ ਵੇਖੋ', hi: 'फिर देखें' }, done: { en: 'Done', pa: 'ਠੀਕ ਹੈ', hi: 'ठीक है' },
};

export default function Show({ page, guides, onClose }: { page: string; guides: Guide[]; onClose: () => void }) {
  const guide = guides.find((g) => g.at.includes(page));
  return guide ? <Slides guide={guide} onClose={onClose} /> : null;
}

function Slides({ guide, onClose }: { guide: Guide; onClose: () => void }) {
  const t = useTheme(), lang = useChromeLang(), ct = useChrome(), still = useMotionOff(), sheet = useSheet(), insets = useSafeAreaInsets(), { content, on } = useContent();
  const { height } = useWindowDimensions();
  const say = useMemo(() => (x: Say) => (typeof x === 'string' ? ct(x) : says(x, lang)), [ct, lang]);
  const slides = useMemo(() => slidesFor(guide, { on: (f) => showsRows(f, on, content), phone: Platform.OS !== 'web' }), [guide, on, content]);
  const [at, setAt] = useState(0);
  const [run, setRun] = useState(true);
  const [ended, setEnded] = useState(false);
  // Nobody is read a slide that moves away under them: with a screen reader on, it waits for Next.
  useEffect(() => {
    let live = true;
    if (Platform.OS !== 'web') AccessibilityInfo.isScreenReaderEnabled().then((r) => { if (live && r) setRun(false); }).catch(() => {});
    return () => { live = false; };
  }, []);
  const slide = slides[Math.min(at, slides.length - 1)], text = says(slide.text, lang), last = at >= slides.length - 1;
  const bar = useRef(new Animated.Value(0)).current;
  const gone = useRef(0); // how much of this slide has passed, for Stop and Go on
  const go = (to: number) => { gone.current = 0; bar.setValue(0); setEnded(false); setAt(Math.max(0, Math.min(slides.length - 1, to))); };
  useEffect(() => {
    if (!run || ended) return;
    const all = slideMs(`${say(slide.title)} ${text}`), id = bar.addListener(({ value }) => { gone.current = value; });
    const move = Animated.timing(bar, { toValue: 1, duration: Math.max(300, all * (1 - gone.current)), easing: Easing.linear, useNativeDriver: false });
    move.start(({ finished }) => { if (!finished) return; if (last) setEnded(true); else go(at + 1); });
    return () => { move.stop(); bar.removeListener(id); };
  }, [at, run, ended, text]);
  // The website: arrows and space, and Escape through the Modal.
  const keys = useRef<(k: string) => boolean>(() => false);
  keys.current = (k) => { if (k === 'ArrowRight') go(at + 1); else if (k === 'ArrowLeft') go(at - 1); else return false; return true; };
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const h = (e: KeyboardEvent) => { if (keys.current(e.key)) e.preventDefault(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);
  const round = (icon: IconName, label: string, press: () => void, off = false, main = false) => (
    <Pressable onPress={press} disabled={off} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: off }}
      style={({ pressed }) => ({ width: main ? 60 : MIN_TOUCH + 4, height: main ? 60 : MIN_TOUCH + 4, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center', borderWidth: main ? 0 : 1, borderColor: t.line, backgroundColor: main ? t.accent : t.card, opacity: off ? 0.35 : pressed ? 0.6 : 1 })}>
      <Icon name={icon} size={main ? 27 : 23} color={main ? t.onAccent : t.ink} />
    </Pressable>
  );
  const name = say(slide.title), top = at === 0 ? HOW[lang] : say(guide.name); // the first slide has the page's name as its title
  return (
    <Modal visible transparent animationType={still ? 'none' : 'fade'} onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(12,23,24,0.55)', ...sheet.place }}>
        <View accessibilityViewIsModal style={{ backgroundColor: t.card, ...sheet.corners, width: '100%', maxWidth: 520, maxHeight: Math.min(height - insets.top - 12, 760), alignSelf: 'center', paddingHorizontal: space.lg, paddingTop: space.md, paddingBottom: space.lg + insets.bottom }}>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {slides.map((_, i) => (
              <View key={i} style={{ flex: 1, height: 5, borderRadius: radius.round, backgroundColor: t.track, overflow: 'hidden' }}>
                {i < at || (ended && i === at) ? <View style={{ flex: 1, backgroundColor: t.accent }} /> : i === at ? <Animated.View style={{ height: 5, backgroundColor: t.accent, width: bar.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} /> : null}
              </View>
            ))}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 }}>
            <View style={{ flex: 1 }}><Text numberOfLines={1} style={[typo('small', top), { color: t.sub }]}>{top}</Text></View>
            <Text style={[typo('small'), { color: t.sub }]}>{`${at + 1} / ${slides.length}`}</Text>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={T.close[lang]} style={({ pressed }) => ({ width: MIN_TOUCH, height: MIN_TOUCH, marginRight: -10, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}><Icon name="close" size={23} color={t.ink} /></Pressable>
          </View>
          <Picture key={at} pic={slide.pic} title={slide.title} say={say} run={run} still={still} />
          <ScrollView style={{ flexGrow: 0, flexShrink: 1, marginTop: space.md }} contentContainerStyle={{ minHeight: 172 }}>
            <View accessibilityLiveRegion={run ? 'none' : 'polite'}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Text accessibilityRole="header" style={[typo('title', name, 23), { color: t.ink, flex: 1 }]}>{name}</Text>
                {slide.at ? <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden aria-hidden><WhereMark at={slide.at} /></View> : null}
              </View>
              <Text style={[typo('reading', text), { color: t.ink, marginTop: 4 }]}>{text}</Text>
            </View>
          </ScrollView>
          {ended ? (
            <View style={{ flexDirection: 'row', gap: 10, marginTop: space.sm, minHeight: 60, alignItems: 'center' }}>
              <Button title={T.again[lang]} tone="ghost" style={{ flex: 1, paddingHorizontal: 8 }} onPress={() => { setRun(true); go(0); }} /><Button title={T.done[lang]} tone="accent" style={{ flex: 1, paddingHorizontal: 8 }} onPress={onClose} />
            </View>
          ) : (
            <View style={{ flexDirection: 'row', gap: 22, marginTop: space.sm, alignItems: 'center', justifyContent: 'center' }}>
              {round('chevron-back', T.back[lang], () => go(at - 1), at === 0)}
              {round(run ? 'pause' : 'play', run ? T.stop[lang] : T.go[lang], () => setRun(!run), false, true)}
              {round('chevron-forward', T.next[lang], () => (last ? setEnded(true) : go(at + 1)))}
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}
