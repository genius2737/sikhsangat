// The pieces that Learn Gurmukhi / Punjabi and Learn Harmonium share, so both open the same easy way: one large card with
// the next lesson, a row that opens in place for everything else, and a bar at the bottom of a lesson whose Next never
// moves. The words come in already in the app language; these pieces only draw them.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { column, MIN_TOUCH, ProgressBar, radius, raised, typo, useA11yPass } from '@/ui';
import { Icon, type IconName } from '@/art/Icon';
import { decorative } from '@/a11y';
import { useMiniPlayerSpace } from '@/listen/placement';
import { GameButton } from './components';
import { useLook } from './hooks';
import { learnSpace, type Experience } from './logic';

/** The next lesson: what it is, how far the learner has come, and one large button. The one thing to do on a home. */
export function NextLesson({ x, kicker, title, detail, art, value, count, action, onAction, icon = 'arrow-forward', children }: {
  x: Experience; kicker: string; title: string; detail?: string; art?: React.ReactNode;
  value: number; count: string; // 0 to 1 for the bar, and the same thing in words
  action: string; onAction: () => void; icon?: IconName; children?: React.ReactNode;
}) {
  const look = useLook(x);
  const { t } = look;
  const a11y = useA11yPass();
  const sp = learnSpace(x);
  const s = x.textScale;
  return (
    <View style={[raised(t), { padding: Math.max(16, sp.cardPad), gap: 10 }]}>
      <Text style={[typo('small', kicker, 14 * s, 20 * s * sp.line), { color: look.sub, textAlign: 'center' }]}>{kicker}</Text>
      {art ? <View style={{ alignItems: 'center' }}>{art}</View> : null}
      <Text accessibilityRole="header" style={[typo('title', title, 25 * s, 34 * s * sp.line), { color: t.ink, textAlign: 'center' }]}>{title}</Text>
      {detail ? <Text style={[typo('body', detail, 16 * s, 24 * s * sp.line), { color: t.ink, textAlign: 'center' }]}>{detail}</Text> : null}
      <Pressable
        onPress={onAction}
        accessibilityRole="button"
        style={({ pressed }) => ({ width: '100%', maxWidth: 460, alignSelf: 'center', marginTop: 4, minHeight: MIN_TOUCH + 12, paddingHorizontal: 18, paddingVertical: 8, borderRadius: radius.control, backgroundColor: t.accent, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: pressed ? 0.85 : 1 })}
      >
        <Text style={[typo('bodyStrong', action, 17 * s), { color: t.onAccent, flexShrink: 1, textAlign: 'center' }]}>{action}</Text>
        <View {...decorative(a11y)}><Icon name={icon} size={20 * s} color={t.onAccent} /></View>
      </Pressable>
      <View style={{ gap: 6, marginTop: 2 }}>
        <ProgressBar value={value} />
        <Text style={[typo('small', count, 14 * s, 20 * s * sp.line), { color: look.sub, textAlign: 'center' }]}>{count}</Text>
      </View>
      {children}
    </View>
  );
}

/** A row that opens where it stands: a unit of the path, or the door to everything else. Closed, it is one line. */
export function Fold({ x, icon, mark, title, detail, open, onToggle, children, value }: {
  x: Experience; icon?: IconName; mark?: React.ReactNode; title: string; detail?: string; open: boolean; onToggle: () => void;
  children?: React.ReactNode; value?: number; // value: a thin bar under the words, for a unit that has been started
}) {
  const look = useLook(x);
  const { t } = look;
  const a11y = useA11yPass();
  const sp = learnSpace(x);
  const s = x.textScale;
  return (
    <View style={[raised(t), { marginTop: sp.gap, overflow: 'hidden' }]}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        aria-expanded={open}
        accessibilityLabel={detail ? `${title}. ${detail}` : title}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TOUCH + 16 + sp.rowExtra / 2, paddingHorizontal: 14, paddingVertical: sp.rowPad, backgroundColor: pressed ? t.sand : 'transparent' })}
      >
        {mark ?? (icon ? <View {...decorative(a11y)} style={{ width: 40, alignItems: 'center' }}><Icon name={icon} size={24} color={t.icon} /></View> : null)}
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[typo('bodyStrong', title, 17 * s, 25 * s * sp.line), { color: t.ink }]}>{title}</Text>
          {detail ? <Text style={[typo('small', detail, 14 * s, 20 * s * sp.line), { color: look.sub }]}>{detail}</Text> : null}
          {value ? <View style={{ marginTop: 6 }}><ProgressBar value={value} /></View> : null}
        </View>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={20} color={look.sub} />
      </Pressable>
      {open ? <View style={{ paddingHorizontal: 10, paddingBottom: 14, borderTopWidth: look.border, borderTopColor: look.line }}>{children}</View> : null}
    </View>
  );
}

/** How a unit stands: a tick when all of it is done, otherwise its number, filled while it is the one in hand. */
export function UnitMark({ x, n, done, current }: { x: Experience; n: number; done: boolean; current: boolean }) {
  const look = useLook(x);
  const { t } = look;
  return (
    <View style={{ width: 40, height: 40, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center', borderWidth: look.border, borderColor: done ? t.gold : current ? t.accent : look.line, backgroundColor: done ? t.sand : current ? t.accent : t.bg }}>
      {done ? <Icon name="checkmark" size={20} color={t.ink} /> : <Text style={[typo('bodyStrong', String(n)), { color: current ? t.onAccent : look.sub }]}>{n}</Text>}
    </View>
  );
}

/** The bar at the bottom of a lesson: Back on the left, one large button on the right, always in the same place. It
 *  stands above the player when one is playing, so nothing covers it. */
export function LessonBar({ x, back, onBack, next, onNext, icon = 'arrow-forward', children }: {
  x: Experience; back: string; onBack: () => void; next: string; onNext: () => void; icon?: IconName;
  children?: React.ReactNode; // a button of the page's own in the place of Next (the last page of a step that is read along)
}) {
  const look = useLook(x);
  const { t } = look;
  const insets = useSafeAreaInsets();
  const player = useMiniPlayerSpace();
  return (
    <View style={{ backgroundColor: t.bg, borderTopWidth: look.border, borderTopColor: look.line, paddingTop: 10, paddingBottom: 10 + insets.bottom + player, paddingLeft: 16 + insets.left, paddingRight: 16 + insets.right }}>
      <View style={[column, { flexDirection: 'row', gap: 10 }]}>
        <View style={{ flex: 1 }}><GameButton title={back} icon="arrow-back" onPress={onBack} x={x} /></View>
        <View style={{ flex: 2 }}>{children ?? <GameButton title={next} icon={icon} tone="accent" onPress={onNext} x={x} />}</View>
      </View>
    </View>
  );
}

/** The longer words of a page, out of the way until they are asked for. `words`: what it says closed and open. */
export function ReadMore({ x, words, children }: { x: Experience; words: { more: string; less: string }; children: React.ReactNode }) {
  const look = useLook(x);
  const { t } = look;
  const [open, setOpen] = useState(false);
  const s = x.textScale;
  const word = open ? words.less : words.more;
  return (
    <View style={{ gap: 10 }}>
      <Pressable onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityState={{ expanded: open }} aria-expanded={open} accessibilityLabel={word}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: MIN_TOUCH, alignSelf: 'flex-start', paddingRight: 12, borderRadius: radius.chip, backgroundColor: pressed ? t.sand : 'transparent' })}>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={20} color={t.icon} />
        <Text style={[typo('bodyStrong', word, 16 * s), { color: t.ink, flexShrink: 1 }]}>{word}</Text>
      </Pressable>
      {open ? children : null}
    </View>
  );
}
