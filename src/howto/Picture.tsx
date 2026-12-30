// The drawing of a slide: the button or the part of the page as the app draws it, in the app's colours and its own words, with a
// finger that presses it and what happens then. Drawn, not photographed: it follows the language, dark mode and the text size, and
// adds no picture to the app. No Gurbani is ever written here: a text is drawn as plain bars.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Icon, type IconName } from '@/art/Icon';
import { edge, motion, radius, raised, SwitchKnob, typo, useTheme } from '@/ui';
import type { Pic, Say, Where } from './make';

const BEFORE = 1300, ROUND = 4600; // the finger presses after 1.3 seconds; the drawing starts again after 4.6
export const STAGE = 250;

/** Whether the press has happened yet, and the moving finger. `run`: false holds it still; `still`: less motion, the picture after the press. */
export function useBeat(run: boolean, still: boolean) {
  const [after, setAfter] = useState(still);
  const tap = useRef(new Animated.Value(still ? 1 : 0)).current;
  useEffect(() => {
    if (still) { setAfter(true); tap.setValue(1); return; }
    if (!run) return;
    let timers: ReturnType<typeof setTimeout>[] = [];
    const round = () => {
      setAfter(false); tap.setValue(0);
      Animated.timing(tap, { toValue: 1, duration: BEFORE, easing: Easing.bezier(...motion.easeOut), useNativeDriver: false }).start();
      timers = [setTimeout(() => setAfter(true), BEFORE + 60), setTimeout(round, ROUND)];
    };
    round();
    return () => { timers.forEach(clearTimeout); tap.stopAnimation(); };
  }, [run, still, tap]);
  return { after, tap };
}
type Beat = ReturnType<typeof useBeat>;
type Tell = (x: Say) => string;

function Finger({ tap, after }: Beat) {
  const t = useTheme();
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', right: -8, bottom: -24, zIndex: 3, transform: [{ translateY: tap.interpolate({ inputRange: [0, 0.8, 1], outputRange: [34, 6, 0] }) }, { scale: after ? 0.94 : 1 }] }}>
      {after ? <View style={{ position: 'absolute', left: 1, top: -11, width: 26, height: 26, borderRadius: radius.round, borderWidth: 2, borderColor: t.icon, opacity: 0.8 }} /> : null}
      <Svg width={34} height={34} viewBox="0 0 24 24">
        <Path d="M8.300 13.600V4.400a1.700 1.700 0 0 1 3.400 0v5.900l5.300 1.200a2.500 2.500 0 0 1 1.900 2.800l-.6 4.200a3 3 0 0 1-3 2.600h-4.100a3.400 3.400 0 0 1-2.700-1.300L4 15.100a1.600 1.600 0 0 1 2.300-2.200Z" fill={t.card} stroke={t.ink} strokeWidth={1.4} strokeLinejoin="round" />
      </Svg>
    </Animated.View>
  );
}
// What is pressed: a gold ring round it and the finger on its corner.
function Aim({ beat, children, style, round = radius.control }: { beat: Beat; children: React.ReactNode; style?: StyleProp<ViewStyle>; round?: number }) {
  const t = useTheme();
  return (
    <View style={[{ zIndex: 2 }, style]}>
      <View style={{ borderRadius: round + 4, borderWidth: 2, borderColor: t.accent, padding: 2 }}>{children}</View>
      <Finger {...beat} />
    </View>
  );
}
function Words({ children, size = 15, color, bold, center, lines = 2 }: { children: string; size?: number; color?: string; bold?: boolean; center?: boolean; lines?: number }) {
  const t = useTheme();
  return <Text numberOfLines={lines} style={[typo(bold ? 'bodyStrong' : 'label', children, size), { color: color ?? t.ink, flexShrink: 1 }, center && { textAlign: 'center' }]}>{children}</Text>;
}
function Line({ w: width, tone, h = 9, style }: { w: `${number}%` | number; tone?: string; h?: number; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return <View style={[{ width, height: h, borderRadius: radius.round, backgroundColor: tone ?? t.track }, style]} />;
}
const Btn = ({ icon, label, tone = 'accent' }: { icon?: string; label: string; tone?: 'accent' | 'primary' | 'ghost' }) => {
  const t = useTheme();
  const [bg, fg, line] = tone === 'accent' ? [t.accent, t.onAccent, t.accent] : tone === 'primary' ? [t.primary, t.onPrimary, t.primary] : [t.card, t.ink, t.line];
  return (
    <View style={{ minHeight: 50, paddingHorizontal: 20, borderRadius: radius.control, borderWidth: 1, borderColor: line, backgroundColor: bg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 }}>
      <Words bold size={16} color={fg} center>{label}</Words>{icon ? <Icon name={icon as IconName} size={18} color={fg} /> : null}
    </View>
  );
};
function Seat({ icon, size = 44 }: { icon: string; size?: number }) {
  const t = useTheme();
  return <View style={{ width: size, height: size, borderRadius: radius.round, backgroundColor: t.sand, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon as IconName} size={size * 0.5} color={t.icon} /></View>;
}

/** The small page beside the slide's name, with a gold mark where on the page the thing stands. */
export function WhereMark({ at }: { at: Where }) {
  const t = useTheme();
  const top = { bar: 2, top: 9, middle: 18, end: 27, foot: 35 }[at];
  return (
    <View style={{ width: 27, height: 46, borderRadius: radius.mark, borderWidth: 1.5, borderColor: t.sub, backgroundColor: t.card }}>
      {[11, 18, 25, 31].map((y) => <View key={y} style={{ position: 'absolute', left: 5, right: 5, top: y, height: 2, backgroundColor: t.track }} />)}
      <View style={{ position: 'absolute', left: 3, right: 3, top, height: 6, borderRadius: radius.round, backgroundColor: t.accent }} />
    </View>
  );
}

const KEYS_W = [0, 1, 2, 3, 4, 5, 6, 7], KEYS_B = [0, 1, 3, 4, 5];
function Drawing({ pic, title, say, beat }: { pic: Pic; title: Say; say: Tell; beat: Beat }) {
  const t = useTheme();
  const { after } = beat;
  const card = raised(t), name = say(title), row: ViewStyle = { flexDirection: 'row', alignItems: 'center' };
  switch (pic.k) {
    case 'page': return (
      <View style={{ alignItems: 'center', gap: 14, width: '100%' }}>
        <Seat icon={pic.icon} size={84} />
        {pic.lines?.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
          {pic.lines.map((x, i) => <View key={i} style={{ paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.chip, borderWidth: 1, borderColor: t.line, backgroundColor: t.card }}><Words size={14} lines={1}>{say(x)}</Words></View>)}
        </View> : null}
      </View>
    );
    case 'button': return <Aim beat={beat} style={{ maxWidth: '100%' }}><Btn icon={after && pic.icon2 ? pic.icon2 : pic.icon} tone={pic.tone} label={say(pic.label ?? title)} /></Aim>;
    case 'icon': {
      const it = <Aim beat={beat} round={radius.chip}><View style={{ width: 52, height: 48, alignItems: 'center', justifyContent: 'center', backgroundColor: after && pic.after ? t.sand : 'transparent', borderRadius: radius.chip }}><Icon name={(after && pic.after ? pic.after : pic.icon) as IconName} size={27} color={t.icon} /></View></Aim>;
      if (!pic.bar) return <View style={[card, row, { gap: 16, paddingLeft: 18, paddingRight: 12, paddingVertical: 14, width: '92%' }]}><View style={{ flex: 1, gap: 9 }}><Line w="80%" tone={t.edge} /><Line w="55%" /></View>{it}</View>;
      return (
        <View style={{ width: '94%', gap: 14 }}>
          <View style={[row, { gap: 10, borderBottomWidth: 1, borderColor: t.line, paddingBottom: 12, paddingLeft: 4 }]}><View style={{ flex: 1 }}><Text numberOfLines={1} style={[typo('heading', say(pic.bar)), { color: t.ink }]}>{say(pic.bar)}</Text></View>{it}</View>
          <Line w="90%" /><Line w="70%" /><Line w="80%" />
        </View>
      );
    }
    case 'tiles': return (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, width: '100%' }}>
        {pic.items.map(([icon, label], i) => {
          const hit = i === (pic.pick ?? 0), tile = (
            <View style={[card, { borderTopLeftRadius: radius.tile, borderTopRightRadius: radius.tile, minHeight: 88, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, paddingVertical: 7, gap: 4 }, hit && after && { backgroundColor: t.sand }]}>
              <Seat icon={icon} size={36} /><Words size={13} center lines={3}>{say(label)}</Words>
            </View>);
          return <View key={i} style={{ width: '30.5%' }}>{hit ? <Aim beat={beat} round={radius.sheet}>{tile}</Aim> : <View style={{ padding: 4 }}>{tile}</View>}</View>;
        })}
      </View>
    );
    case 'rows': {
      const pick = pic.pick ?? 0, right = pic.right ?? 'chevron-forward';
      return (
        <View style={[card, { width: '94%' }]}>
          {pic.items.map((x, i) => {
            const hit = i === pick, on = hit && after;
            const mark = right === 'none' ? null : <Icon name={(on && right === 'play' ? 'pause' : on && right === 'heart-outline' ? 'heart' : on && right === 'chevron-down' ? 'chevron-up' : on && right === 'download' ? 'checkmark' : right) as IconName} size={right === 'play' ? 19 : 21} color={t.icon} />;
            const seat = right === 'play' ? <View style={{ width: 38, height: 38, borderRadius: radius.round, borderWidth: 1, borderColor: t.gold, alignItems: 'center', justifyContent: 'center' }}>{mark}</View> : mark;
            return (
              <View key={i} style={[row, { gap: 11, minHeight: 54, paddingHorizontal: 13, paddingVertical: 5, borderTopWidth: i ? 1 : 0, borderColor: t.line, backgroundColor: on ? t.sand : undefined, zIndex: hit ? 2 : 0 }, i ? null : { borderTopLeftRadius: radius.control, borderTopRightRadius: radius.control }, i < pic.items.length - 1 ? null : { borderBottomLeftRadius: radius.control, borderBottomRightRadius: radius.control }]}>
                {pic.numbers ? <View style={{ width: 27, height: 27, borderRadius: radius.round, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}><Words size={13} bold color={t.onAccent}>{String(i + 1)}</Words></View> : pic.icon ? <Icon name={pic.icon as IconName} size={21} color={t.icon} /> : null}
                <View style={{ flex: 1 }}><Words>{say(x)}</Words>{hit && pic.detail ? <Words size={13} color={t.sub} lines={1}>{say(pic.detail)}</Words> : null}</View>
                {hit && right !== 'none' ? <Aim beat={beat} round={radius.chip}><View style={{ minWidth: 38, minHeight: 36, alignItems: 'center', justifyContent: 'center' }}>{seat}</View></Aim> : seat}
                {hit && right === 'none' ? <Finger {...beat} /> : null}
              </View>
            );
          })}
        </View>
      );
    }
    case 'pills': {
      const to = pic.pick ?? 1, now = after ? to : to === 0 ? -1 : 0;
      return (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center', alignItems: 'center' }}>
          {pic.items.map((x, i) => {
            const p = <View style={{ minHeight: 44, paddingHorizontal: 15, borderRadius: radius.chip, borderWidth: 1, borderColor: i === now ? t.primary : t.line, backgroundColor: i === now ? t.primary : t.card, alignItems: 'center', justifyContent: 'center' }}><Words color={i === now ? t.onPrimary : t.ink} lines={1}>{say(x)}</Words></View>;
            return i === to ? <Aim key={i} beat={beat} round={radius.chip}>{p}</Aim> : <View key={i} style={{ padding: 4 }}>{p}</View>;
          })}
        </View>
      );
    }
    case 'switch': return (
      <View style={[card, row, { width: '94%', gap: 12, paddingHorizontal: 15, paddingVertical: 13 }]}>
        <View style={{ flex: 1 }}><Words size={16} lines={3}>{say(pic.label ?? title)}</Words></View>
        <Aim beat={beat} round={radius.round}><SwitchKnob value={after !== !!pic.off} /></Aim>
      </View>
    );
    case 'search': return (
      <View style={{ width: '94%', gap: 8 }}>
        <Aim beat={beat} round={radius.field}><View style={[row, { gap: 10, minHeight: 48, paddingHorizontal: 13, borderRadius: radius.field, backgroundColor: t.sunk }]}><Icon name="search" size={20} color={t.sub} /><View style={{ flex: 1 }}><Words size={16} color={after ? t.ink : t.sub} lines={1}>{after ? pic.typed : say(pic.hint ?? title)}</Words></View></View></Aim>
        <View style={[card, { opacity: after ? 1 : 0 }]}>{pic.found.slice(0, 3).map((x, i) => <View key={i} style={[row, { minHeight: 44, paddingHorizontal: 13, borderTopWidth: i ? 1 : 0, borderColor: t.line }]}><View style={{ flex: 1 }}><Words lines={1}>{say(x)}</Words></View><Icon name="chevron-forward" size={18} color={t.icon} /></View>)}</View>
      </View>
    );
    case 'dropdown': {
      const pick = pic.pick ?? 1;
      return (
        <View style={{ width: '88%', gap: 5 }}>
          <Aim beat={beat} round={radius.field}><View style={[row, { gap: 10, minHeight: 50, paddingHorizontal: 14, borderRadius: radius.field, borderWidth: 1, borderColor: t.line, backgroundColor: t.card }]}><View style={{ flex: 1 }}><Words size={13} color={t.sub} lines={1}>{say(pic.label ?? title)}</Words><Words lines={1}>{say(pic.items[after ? pick : 0])}</Words></View><Icon name={after ? 'chevron-up' : 'chevron-down'} size={20} color={t.icon} /></View></Aim>
          <View style={[card, { opacity: after ? 1 : 0 }]}>{pic.items.slice(0, 3).map((x, i) => <View key={i} style={[row, { minHeight: 40, paddingHorizontal: 14, borderTopWidth: i ? 1 : 0, borderColor: t.line, backgroundColor: i === pick ? t.sand : undefined }]}><View style={{ flex: 1 }}><Words lines={1}>{say(x)}</Words></View>{i === pick ? <Icon name="checkmark" size={18} color={t.icon} /> : null}</View>)}</View>
        </View>
      );
    }
    case 'slider': {
      const v = after ? pic.to ?? 0.8 : pic.from ?? 0.3;
      return (
        <View style={[card, { width: '94%', padding: 16, gap: 16 }]}>
          <View style={[row, { gap: 10 }]}>{pic.icon ? <Icon name={pic.icon as IconName} size={22} color={t.icon} /> : null}<View style={{ flex: 1 }}><Words size={16} lines={1}>{say(pic.label ?? title)}</Words></View><Words bold>{`${Math.round(v * 100)}%`}</Words></View>
          <View style={{ height: 30, justifyContent: 'center' }}>
            <View style={{ height: 6, borderRadius: radius.round, backgroundColor: t.track }}><View style={{ width: `${v * 100}%`, height: 6, borderRadius: radius.round, backgroundColor: t.accent }} /></View>
            <View style={{ position: 'absolute', left: `${v * 92}%`, width: 26, height: 26, borderRadius: radius.round, backgroundColor: t.accent, borderWidth: 2, borderColor: t.card }}><Finger {...beat} /></View>
          </View>
        </View>
      );
    }
    case 'stepper': {
      const box = (icon: IconName) => <View style={{ width: 48, height: 48, borderRadius: radius.control, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={22} color={t.icon} /></View>;
      return (
        <View style={{ alignItems: 'center', gap: 10 }}>
          <Words size={16} center>{say(pic.label ?? title)}</Words>
          <View style={[row, { gap: 14 }]}>{box('remove')}<View style={{ minWidth: 74, alignItems: 'center' }}><Text style={[typo('title', after ? pic.to : pic.from), { color: t.ink }]}>{after ? pic.to : pic.from}</Text></View><Aim beat={beat}>{box('add')}</Aim></View>
        </View>
      );
    }
    case 'player': {
      const press = pic.press ?? 'play', big = (icon: string, on?: boolean) => <View style={{ width: on === undefined ? 40 : 54, height: on === undefined ? 40 : 54, borderRadius: radius.round, backgroundColor: on === undefined ? 'transparent' : t.accent, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon as IconName} size={on === undefined ? 23 : 26} color={on === undefined ? t.onNavy : t.onAccent} /></View>;
      const part = (id: typeof press, el: React.ReactNode) => (id === press ? <Aim key={id} beat={beat} round={radius.round}>{el}</Aim> : <View key={id} style={{ padding: 4 }}>{el}</View>);
      const small = press === 'speed' ? <Words color={t.onNavy} bold>{after ? '1.25x' : '1x'}</Words> : null;
      const bar = <View style={{ height: 6, borderRadius: radius.round, backgroundColor: t.onNavySub }}><View style={{ width: after && press !== 'close' ? '62%' : '24%', height: 6, borderRadius: radius.round, backgroundColor: t.accent }} /></View>;
      return (
        <View style={{ width: '96%', borderRadius: radius.card, backgroundColor: t.navy, padding: 14, gap: 12 }}>
          <View style={[row, { gap: 10 }]}><View style={{ flex: 1 }}><Words size={16} color={t.onNavy} lines={1}>{say(pic.title)}</Words></View>{press === 'sleep' ? part('sleep', big('moon')) : press === 'close' ? part('close', big('close')) : press === 'repeat' ? part('repeat', big('repeat')) : press === 'speed' ? part('speed', <View style={{ minWidth: 48, height: 36, alignItems: 'center', justifyContent: 'center' }}>{small}</View>) : null}</View>
          {press === 'bar' ? <View><View style={{ paddingVertical: 8 }}>{bar}</View><View style={{ position: 'absolute', left: after ? '58%' : '20%', top: 0, width: 22, height: 22, borderRadius: radius.round, backgroundColor: t.accent }}><Finger {...beat} /></View></View> : bar}
          <View style={[row, { justifyContent: 'center', gap: 16 }]}>{part('back', big('play-skip-back'))}{part('play', big(after && press === 'play' ? 'pause' : 'play', true))}{part('next', big('play-skip-forward'))}</View>
        </View>
      );
    }
    case 'count': {
      const v = after ? pic.to : pic.from;
      return <Aim beat={beat} round={radius.round}><View style={{ width: 140, height: 140, borderRadius: radius.round, borderWidth: 6, borderColor: after ? t.accent : t.track, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center' }}><Text style={[typo('display', String(v)), { color: t.ink }]}>{v}</Text>{pic.of ? <Words size={13} color={t.sub}>{`/ ${pic.of}`}</Words> : null}</View></Aim>;
    }
    case 'reading': {
      const d = pic.does, big = d === 'bigger' && after, shift = d === 'scroll' && after ? -46 : 0;
      const widths: `${number}%`[] = ['92%', '78%', '86%', '64%', '90%', '72%'];
      const paper = (
        <View style={{ width: '94%', height: pic.by ? (pic.then ? 118 : 142) : pic.then ? 160 : 178, overflow: 'hidden', borderRadius: radius.card, borderWidth: 1, borderColor: t.line, backgroundColor: d === 'colour' && after ? t.navy : t.card, padding: pic.by ? 14 : 18 }}>
          <View style={{ marginTop: shift, gap: big ? 15 : 12 }}>
            {widths.map((wd, i) => (
              <View key={i} style={{ gap: 6, padding: d === 'follow' || d === 'jump' ? 3 : 0, borderRadius: radius.mark, backgroundColor: (d === 'follow' && i === (after ? 2 : 0)) || (d === 'jump' && after && i === 4) || (d === 'mark' && after && i === 2) ? t.sand : undefined }}>
                {d === 'join' && !after ? <View style={{ flexDirection: 'row', gap: 7 }}>{[22, 30, 16, 20].map((x, k) => <Line key={k} w={`${x}%`} tone={t.ink} />)}</View> : <Line w={wd} h={big ? 16 : 9} tone={d === 'colour' && after ? t.onNavy : t.ink} />}
                {d === 'meaning' && after ? <Line w="60%" h={7} tone={t.icon} /> : null}
              </View>
            ))}
          </View>
        </View>
      );
      if (!pic.by) return paper;
      return <View style={{ width: '100%', alignItems: 'center', gap: 8 }}>{paper}<Aim beat={beat}><View style={[row, { gap: 8, minHeight: 40, paddingHorizontal: 14, borderRadius: radius.control, backgroundColor: t.card }]}><Icon name={pic.by as IconName} size={20} color={t.icon} /><Words size={14} lines={1}>{name}</Words></View></Aim></View>;
    }
    case 'month': return (
      <View style={[card, { width: '90%', padding: 12, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }]}>
        {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => {
          const hit = d === pic.day, c = <View style={{ width: 32, height: 32, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center', backgroundColor: hit && after ? t.accent : undefined }}><Words size={14} color={hit && after ? t.onAccent : t.ink}>{String(d)}</Words></View>;
          return <View key={d} style={{ width: '14.2%', alignItems: 'center', height: 37, zIndex: hit ? 2 : 0 }}>{hit ? <View>{c}<Finger {...beat} /></View> : c}</View>;
        })}
      </View>
    );
    case 'map': return (
      <View style={{ width: '94%', height: 176, borderRadius: radius.card, borderWidth: 1, borderColor: t.line, backgroundColor: t.mint, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', left: -20, right: -20, top: 74, height: 12, backgroundColor: t.card, transform: [{ rotate: '-8deg' }] }} />
        <View style={{ position: 'absolute', left: '38%', top: -20, height: 230, width: 12, backgroundColor: t.card, transform: [{ rotate: '14deg' }] }} />
        {([['18%', 26], ['74%', 38], ['56%', 92]] as const).map(([left, top], i) => <View key={i} style={{ position: 'absolute', left, top }}><Icon name="pin" size={i === 2 ? 38 : 28} color={i === 2 && after ? t.danger : t.icon} />{i === 2 ? <Finger {...beat} /> : null}</View>)}
        {after ? <View style={[card, { position: 'absolute', left: 12, bottom: 12, paddingHorizontal: 12, paddingVertical: 5, maxWidth: '52%' }]}><Words size={14} lines={1}>{say(pic.label ?? title)}</Words></View> : null}
      </View>
    );
    case 'keys': return (
      <View style={{ flexDirection: 'row', gap: 2, paddingHorizontal: 4 }}>
        {KEYS_W.map((k) => <View key={k} style={{ width: 33, height: 140, borderBottomLeftRadius: radius.mark, borderBottomRightRadius: radius.mark, borderWidth: 1, borderColor: t.edge, backgroundColor: pic.press.includes(k) && (after || k === pic.press[0]) ? t.accent : t.card, zIndex: k === pic.press[0] ? 2 : 0 }}>{k === pic.press[0] ? <Finger {...beat} /> : null}</View>)}
        {KEYS_B.map((k) => <View key={`b${k}`} pointerEvents="none" style={{ position: 'absolute', left: 4 + (k + 1) * 35 - 12, top: 0, width: 22, height: 84, borderBottomLeftRadius: radius.mark, borderBottomRightRadius: radius.mark, backgroundColor: t.ink }} />)}
      </View>
    );
    case 'letters': return (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
        {pic.items.map((x, i) => { const hit = i === (pic.pick ?? 0), b = <View style={[card, { width: 66, height: 66, alignItems: 'center', justifyContent: 'center' }, hit && after && { backgroundColor: t.sand }]}><Text style={[typo('title', x, 28), { color: t.ink, lineHeight: 58 }]}>{x}</Text></View>; return hit ? <Aim key={i} beat={beat}>{b}</Aim> : <View key={i} style={{ padding: 4 }}>{b}</View>; })}
      </View>
    );
    case 'talk': return (
      <View style={{ width: '94%', gap: 10 }}>
        <View style={{ alignSelf: 'flex-end', maxWidth: '84%', borderRadius: radius.card, backgroundColor: t.navy, paddingHorizontal: 15, paddingVertical: 10 }}><Words color={t.onNavy} lines={3}>{say(pic.ask)}</Words></View>
        <View style={[card, { alignSelf: 'flex-start', maxWidth: '88%', paddingHorizontal: 15, paddingVertical: 10, opacity: after ? 1 : 0 }]}><Words lines={4}>{say(pic.answer)}</Words></View>
      </View>
    );
    case 'bars': return (
      <View style={{ alignItems: 'center', gap: 14 }}>
        <View style={{ flexDirection: 'row', gap: 6, height: 74, alignItems: 'center' }}>{[26, 48, 36, 70, 44, 60, 30, 52, 38].map((h, i) => <View key={i} style={{ width: 9, height: after ? 82 - h : h, borderRadius: radius.round, backgroundColor: t.accent }} />)}</View>
        <Words center>{say(pic.label ?? title)}</Words>
      </View>
    );
    case 'form': return (
      <View style={[card, { width: '92%', padding: 14, gap: 9 }]}>
        {pic.fields.slice(0, 3).map((x, i) => <View key={i} style={{ minHeight: 38, borderRadius: radius.field, borderWidth: 1, borderColor: t.line, backgroundColor: t.sunk, paddingHorizontal: 12, justifyContent: 'center' }}><Words size={14} color={t.sub} lines={1}>{say(x)}</Words></View>)}
        <Aim beat={beat}><Btn label={say(pic.send ?? title)} /></Aim>
      </View>
    );
    case 'tree': {
      const p = (k: string) => <View key={k} style={{ width: 42, height: 42, borderRadius: radius.round, backgroundColor: t.sand, borderWidth: 1, borderColor: t.gold, alignItems: 'center', justifyContent: 'center' }}><Icon name="person" size={21} color={t.icon} /></View>;
      return <View style={{ alignItems: 'center', gap: 0 }}><View style={[row, { gap: 26 }]}>{p('a')}{p('b')}</View><View style={{ width: 1.5, height: 22, backgroundColor: t.gold }} /><View style={{ width: 118, height: 1.5, backgroundColor: t.gold }} /><View style={[row, { gap: 18, marginTop: 16 }]}>{p('c')}{p('d')}<Aim beat={beat} round={radius.round}><View style={{ width: 42, height: 42, borderRadius: radius.round, borderWidth: 1.5, borderStyle: 'dashed', borderColor: t.icon, alignItems: 'center', justifyContent: 'center', backgroundColor: after ? t.sand : undefined }}><Icon name={after ? 'person' : 'add'} size={21} color={t.icon} /></View></Aim></View></View>;
    }
    case 'record': return (
      <View style={{ alignItems: 'center', gap: 16 }}>
        <Aim beat={beat} round={radius.round}><View style={{ width: 84, height: 84, borderRadius: radius.round, backgroundColor: after ? t.danger : t.accent, alignItems: 'center', justifyContent: 'center' }}><Icon name="mic" size={38} color={after ? t.card : t.onAccent} /></View></Aim>
        <Words center>{say(pic.label ?? name)}</Words>
      </View>
    );
  }
}

/** One slide's drawing on its stage and, after the press, what happens. */
export function Picture({ pic, title, say, run, still }: { pic: Pic; title: Say; say: Tell; run: boolean; still: boolean }) {
  const t = useTheme();
  const beat = useBeat(run, still);
  const then = 'then' in pic && pic.then ? say(pic.then) : '';
  return (
    <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden aria-hidden style={{ height: STAGE, borderRadius: radius.card, borderWidth: edge.line, borderColor: t.line, backgroundColor: t.bg, overflow: 'hidden', flexDirection: 'row' }}>
      <View style={{ flex: 1, paddingHorizontal: 12, paddingTop: 14, paddingBottom: then ? 0 : 14 }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Drawing pic={pic} title={title} say={say} beat={beat} /></View>
        {then ? <View style={{ minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingVertical: 6, opacity: beat.after ? 1 : 0 }}><Icon name="checkmark-circle" size={18} color={t.icon} /><Words size={14}>{then}</Words></View> : null}
      </View>
    </View>
  );
}
