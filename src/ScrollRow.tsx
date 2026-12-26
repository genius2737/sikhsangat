// Every sideways row in the app (chips, pickers, filters, tabs): arrows and a fade only while there is more that way,
// the chosen chip kept in view, and arrow keys on the web. A row that fits looks as it always did.
import React, { useCallback, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewProps, type StyleProp, type ViewStyle, type ScrollViewInstance } from 'react-native';
import { Icon } from '@/art/Icon';
import { useAppLang } from '@/onboarding/store';
import { useReducedMotion } from '@/simran/hooks';
import { MIN_TOUCH, radius, RowContext, useTheme } from '@/ui';
import { edges, focusStep, pageTarget, revealTarget } from './scrollRowLogic';

// Punjabi and Hindi: native reader check pending (job 80).
const WORDS = {
  left: { en: 'Scroll left', pa: 'ਖੱਬੇ ਪਾਸੇ ਸਰਕਾਓ', hi: 'बाईं ओर सरकाएँ' },
  right: { en: 'Scroll right', pa: 'ਸੱਜੇ ਪਾਸੇ ਸਰਕਾਓ', hi: 'दाईं ओर सरकाएँ' },
};

// The fade at a cut edge, as steps of the row's own colour (no gradients: docs/DESIGN-RULES.md).
const FADE: [width: number, opacity: number][] = [[36, 0.95], [8, 0.75], [8, 0.5], [8, 0.25]];

type Props = ScrollViewProps & {
  compact?: boolean; // smaller chips, long labels shortened
  navy?: boolean; // the row sits on a navy bar
  bg?: string; // the colour behind the row, for the fade; the page by default
};

export function ScrollRow({ children, compact, navy, bg, style, contentContainerStyle, ...rest }: Props) {
  const t = useTheme();
  const lang = useAppLang();
  const still = useReducedMotion();
  const row = useRef<ScrollViewInstance>(null);
  const at = useRef({ x: 0, view: 0, content: 0 });
  const want = useRef<{ x: number; w: number } | null>(null);
  const [more, setMore] = useState({ left: false, right: false });

  const update = useCallback(() => {
    const { x, view, content } = at.current;
    const next = edges(x, view, content);
    setMore((cur) => (cur.left === next.left && cur.right === next.right ? cur : next));
  }, []);
  // The chosen (or focused) chip is brought into view once the row and the chip have both been measured.
  const settle = useCallback(() => {
    const c = want.current;
    const { x, view, content } = at.current;
    if (!c || !view || !content) return;
    want.current = null;
    const to = revealTarget(c.x, c.w, x, view, content, MIN_TOUCH);
    if (to !== null) row.current?.scrollTo({ x: to, animated: false });
  }, []);
  const reveal = useCallback((x: number, w: number) => { want.current = { x, w }; requestAnimationFrame(settle); }, [settle]);

  const onLayout = (e: LayoutChangeEvent) => { at.current.view = e.nativeEvent.layout.width; update(); settle(); };
  const onContent = (w: number) => { at.current.content = w; update(); settle(); };
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => { at.current.x = e.nativeEvent.contentOffset.x; update(); };
  const page = (dir: 1 | -1) => row.current?.scrollTo({ x: pageTarget(at.current.x, at.current.view, at.current.content, dir), animated: !still });

  // Web keyboard: left and right (Home, End) move between the chips, and the focused one stays clear of the arrows.
  const show = (node: any) => {
    const box = (row.current as any)?.getScrollableNode?.();
    if (!box || !node?.matches?.(':focus-visible')) return;
    const a = node.getBoundingClientRect();
    reveal(a.left - box.getBoundingClientRect().left + box.scrollLeft, a.width);
  };
  const web = Platform.OS === 'web' ? {
    onFocus: (e: any) => show(e.target),
    onKeyDown: (e: any) => {
      const box = (row.current as any)?.getScrollableNode?.();
      if (!box) return;
      const items = Array.from<any>(box.querySelectorAll('button,[role="button"],[role="tab"]'));
      const to = focusStep(e.key, items.indexOf(e.target), items.length);
      if (to === null) return;
      e.preventDefault();
      e.stopPropagation();
      items[to].focus({ preventScroll: true });
      show(items[to]);
    },
  } : {};

  const pad = StyleSheet.flatten(contentContainerStyle) as ViewStyle | undefined;
  const arrow = (side: 'left' | 'right') => (
    <View pointerEvents="box-none" style={[styles.edge, side === 'left' ? { left: 0, justifyContent: 'flex-start' } : { right: 0, justifyContent: 'flex-end' }, { top: Number(pad?.paddingTop ?? pad?.paddingVertical ?? 0), bottom: Number(pad?.paddingBottom ?? pad?.paddingVertical ?? 0) }]}>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { flexDirection: side === 'left' ? 'row' : 'row-reverse' }]}>
        {FADE.map(([width, opacity], i) => <View key={i} style={{ width, opacity, backgroundColor: bg ?? (navy ? t.navy : t.bg) }} />)}
      </View>
      <Pressable
        onPress={() => page(side === 'left' ? -1 : 1)}
        accessibilityRole="button"
        accessibilityLabel={WORDS[side][lang]}
        style={({ pressed }) => [styles.target, { alignItems: side === 'left' ? 'flex-start' : 'flex-end', opacity: pressed ? 0.7 : 1 }]}
      >
        <View style={[styles.button, { borderColor: navy ? t.onNavySub : t.line, backgroundColor: navy ? t.navy : t.card }]}>
          <Icon name={side === 'left' ? 'chevron-back' : 'chevron-forward'} size={20} color={navy ? t.onNavy : t.ink} />
        </View>
      </Pressable>
    </View>
  );

  return (
    <RowContext.Provider value={{ compact, navy, reveal }}>
      <View {...(web as object)} style={style as StyleProp<ViewStyle>}>
        <ScrollView
          showsHorizontalScrollIndicator={false}
          {...rest}
          ref={row}
          horizontal
          scrollEventThrottle={16}
          onScroll={onScroll}
          onLayout={onLayout}
          onContentSizeChange={onContent}
          contentContainerStyle={contentContainerStyle}
        >
          {children}
        </ScrollView>
        {more.left ? arrow('left') : null}
        {more.right ? arrow('right') : null}
      </View>
    </RowContext.Provider>
  );
}

const styles = StyleSheet.create({
  edge: { position: 'absolute', width: FADE.reduce((n, [w]) => n + w, 0), alignItems: 'center', flexDirection: 'row' },
  target: { width: MIN_TOUCH, height: MIN_TOUCH, justifyContent: 'center' },
  button: { width: 36, height: 40, borderRadius: radius.control, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
