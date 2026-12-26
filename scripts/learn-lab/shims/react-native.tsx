// A small stand-in for react-native: host elements that react-test-renderer keeps as a tree, and that shot.mjs lays out.
import React from 'react';
declare const globalThis: any;
const lab = () => globalThis.__lab;
const h = React.createElement;
const flat = (s: any): any => (Array.isArray(s) ? Object.assign({}, ...s.map(flat)) : s && typeof s === 'object' ? s : {});
export const StyleSheet = { create: (o: any) => o, flatten: (s: any) => (s == null ? undefined : flat(s)), hairlineWidth: 1, absoluteFill: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }, absoluteFillObject: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }, compose: (a: any, b: any) => [a, b] };
const host = (name: string) => { const C = (p: any) => h('Rn' + name, p); (C as any).displayName = name; return C; };
export const View = host('View');
export const Text = host('Text');
export const TextInput = host('TextInput');
export const Image = Object.assign(host('Image'), { getSize: (_: any, ok: any) => ok?.(100, 100), prefetch: async () => true, resolveAssetSource: (x: any) => ({ uri: String(x), width: 100, height: 100 }) });
export const ImageBackground = host('View');
export const ActivityIndicator = host('ActivityIndicator');
export const SafeAreaView = host('View');
export const KeyboardAvoidingView = host('View');
export const RefreshControl = () => null;
export const StatusBar = Object.assign(() => null, { setBarStyle() {} });
export const Switch = host('Switch');
export const Modal = ({ visible, children, ...p }: any) => (visible === false ? null : h('RnModal', p, children));
export const ScrollView = React.forwardRef(function ScrollView({ children, contentContainerStyle, ...p }: any, ref: any) {
  const at = React.useRef<any>({ x: 0, y: 0 });
  React.useImperativeHandle(ref, () => ({ scrollTo: (o: any) => { lab().call('scroll', o); if (o?.x !== undefined) at.current.x = o.x; if (o?.y !== undefined) at.current.y = o.y; }, scrollToEnd() {}, flashScrollIndicators() {}, measure() {}, getScrollableNode: () => null }), []);
  return h('RnScrollView', { ...p, __at: at.current }, h('RnView', { __content: true, __horizontal: !!p.horizontal, style: contentContainerStyle }, children));
});
export const FlatList = ({ data = [], renderItem, keyExtractor, ListHeaderComponent, ListFooterComponent, ItemSeparatorComponent, ...p }: any) => h(ScrollView, p, typeof ListHeaderComponent === 'function' ? h(ListHeaderComponent) : ListHeaderComponent, ...data.map((item: any, index: number) => h(React.Fragment, { key: keyExtractor?.(item, index) ?? index }, renderItem({ item, index }))), typeof ListFooterComponent === 'function' ? h(ListFooterComponent) : ListFooterComponent);
export const Pressable = React.forwardRef(function Pressable({ children, style, ...p }: any, _ref: any) {
  const state = { pressed: false, hovered: false, focused: false };
  return h('RnPressable', { ...p, style: typeof style === 'function' ? style(state) : style }, typeof children === 'function' ? children(state) : children);
});
export const TouchableOpacity = Pressable, TouchableHighlight = Pressable, TouchableWithoutFeedback = Pressable;

// ---------- the window and the phone ----------
const listeners = new Set<() => void>();
const size = () => lab().size;
export const Dimensions = { get: () => ({ ...size(), scale: 2, fontScale: 1 }), addEventListener: (_: string, f: any) => { listeners.add(f); return { remove: () => listeners.delete(f) }; } };
export const useWindowDimensions = () => ({ ...size(), scale: 2, fontScale: 1 });
export const useColorScheme = () => lab().scheme ?? 'light';
export const Appearance = { getColorScheme: () => lab().scheme ?? 'light', addChangeListener: () => ({ remove() {} }) };
export const Platform = { get OS() { return lab().os ?? 'android'; }, Version: 34, isTV: false, isPad: false, constants: {}, select: (o: any) => o[lab().os ?? 'android'] ?? o.native ?? o.default };
export const PixelRatio = { get: () => 2, getFontScale: () => 1, roundToNearestPixel: (n: number) => n };
export const AppState = { currentState: 'active', addEventListener: () => ({ remove() {} }) };
export const AccessibilityInfo = { isReduceMotionEnabled: async () => !!lab().reduceMotion, isScreenReaderEnabled: async () => !!lab().screenReader, isReduceTransparencyEnabled: async () => false, isBoldTextEnabled: async () => false, addEventListener: () => ({ remove() {} }), announceForAccessibility: (s: string) => lab().call('announce', s), setAccessibilityFocus() {} };
export const I18nManager = { isRTL: false, getConstants: () => ({ isRTL: false, localeIdentifier: 'en_IN' }) };
export const Linking = { openURL: async (u: string) => lab().call('openURL', u), canOpenURL: async () => true, openSettings: async () => lab().call('openSettings'), addEventListener: () => ({ remove() {} }), getInitialURL: async () => null };
export const Vibration = { vibrate: () => lab().call('vibrate'), cancel() {} };
export const BackHandler = { addEventListener: () => ({ remove() {} }), exitApp() {} };
export const Keyboard = { dismiss() {}, addListener: () => ({ remove() {} }) };
export const Alert = { alert: (...a: any[]) => lab().call('alert', a[0]) };
export const Share = { share: async (o: any) => { lab().call('share', o); return { action: 'sharedAction' }; } };
export const InteractionManager = { runAfterInteractions: (f: any) => { f?.(); return { cancel() {} }; } };
export const NativeModules = new Proxy({}, { get: () => undefined });
export const UIManager = { getViewManagerConfig: () => null };
export const findNodeHandle = () => null;
export const ToastAndroid = { show: (s: string) => lab().call('toast', s), SHORT: 0 };
export const PanResponder = { create: (c: any) => ({ panHandlers: {
  onStartShouldSetResponder: (e: any) => c.onStartShouldSetPanResponder?.(e, G(e)) ?? false,
  onMoveShouldSetResponder: (e: any) => c.onMoveShouldSetPanResponder?.(e, G(e)) ?? false,
  onResponderTerminationRequest: () => false,
  onResponderGrant: (e: any) => c.onPanResponderGrant?.(e, G(e)), onResponderMove: (e: any) => c.onPanResponderMove?.(e, G(e)), onResponderRelease: (e: any) => c.onPanResponderRelease?.(e, G(e)), onResponderTerminate: (e: any) => c.onPanResponderTerminate?.(e, G(e)),
} }) };
const G = (e: any) => ({ dx: 0, dy: 0, vx: 0, vy: 0, x0: e.nativeEvent.pageX, y0: e.nativeEvent.pageY, moveX: e.nativeEvent.pageX, moveY: e.nativeEvent.pageY, numberActiveTouches: 1 });

// ---------- Animated: values that jump to where they were going once the (virtual) time has passed ----------
export const Easing: any = new Proxy({}, { get: () => (..._a: any[]) => (x: any) => x });
class Node { subs = new Set<() => void>(); read(): any { return 0; } deps(): Node[] { return []; } interpolate(c: any) { return new Interp(this, c); } __getValue() { return this.read(); } }
class Value extends Node {
  timer: any = null; ls = new Map<string, any>();
  constructor(public v: number) { super(); }
  read() { return this.v; }
  setValue(v: number) { this.v = v; [...this.subs].forEach((f) => f()); this.ls.forEach((f) => f({ value: v })); }
  stopAnimation(cb?: any) { clearTimeout(this.timer); cb?.(this.v); }
  resetAnimation() {} setOffset() {} flattenOffset() {} extractOffset() {}
  addListener(f: any) { const id = String(Math.random()); this.ls.set(id, f); return id; }
  removeListener(id: string) { this.ls.delete(id); } removeAllListeners() { this.ls.clear(); }
}
class Interp extends Node {
  constructor(public of: Node, public c: any) { super(); }
  deps() { return [this.of]; }
  read() {
    const x = Number(this.of.read()), I = this.c.inputRange, O = this.c.outputRange;
    let i = 0; while (i < I.length - 2 && x > I[i + 1]) i++;
    let k = (x - I[i]) / (I[i + 1] - I[i] || 1);
    if (this.c.extrapolate === 'clamp' || (this.c.extrapolateLeft === 'clamp' && k < 0) || (this.c.extrapolateRight === 'clamp' && k > 1)) k = Math.max(0, Math.min(1, k));
    const a = O[i], b = O[i + 1];
    if (typeof a === 'number') return a + (b - a) * k;
    const na = parseFloat(a), nb = parseFloat(b); if (Number.isNaN(na)) return k < 0.5 ? a : b;
    return String(na + (nb - na) * k) + String(a).replace(/^-?[\d.]+/, '');
  }
}
class Op extends Node { constructor(public a: any[], public f: any) { super(); } deps() { return this.a.filter((x) => x instanceof Node); } read() { return this.f(...this.a.map((x) => (x instanceof Node ? x.read() : x))); } }
const roots = (n: Node): Node[] => (n instanceof Value ? [n] : n.deps().flatMap(roots));
const timing = (v: any, c: any) => { let t: any; return { start: (cb?: any) => { t = setTimeout(() => { v.setValue(c.toValue instanceof Node ? c.toValue.read() : c.toValue); cb?.({ finished: true }); }, (c.duration ?? 300) + (c.delay ?? 0)); v.timer = t; }, stop: () => clearTimeout(t), reset() {} }; };
const chain = (list: any[], par: boolean) => ({ start: (cb?: any) => { if (!list.length) return cb?.({ finished: true }); if (par) { let left = list.length; list.forEach((a) => a.start(() => { if (--left === 0) cb?.({ finished: true }); })); } else { const run = (i: number) => (i < list.length ? list[i].start(() => run(i + 1)) : cb?.({ finished: true })); run(0); } }, stop: () => list.forEach((a) => a.stop()), reset() {} });
const resolve = (s: any): any => { if (s instanceof Node) return s.read(); if (Array.isArray(s)) return s.map(resolve); if (s && typeof s === 'object' && !React.isValidElement(s)) return Object.fromEntries(Object.entries(s).map(([k, v]) => [k, resolve(v)])); return s; };
const nodesIn = (s: any, out: Node[] = []): Node[] => { if (s instanceof Node) out.push(...roots(s)); else if (Array.isArray(s)) s.forEach((y) => nodesIn(y, out)); else if (s && typeof s === 'object' && !React.isValidElement(s)) Object.values(s).forEach((y) => nodesIn(y, out)); return out; };
const animated = (C: any) => React.forwardRef(function AnimatedComponent({ style, ...p }: any, ref: any) {
  const [, kick] = React.useReducer((n: number) => n + 1, 0);
  React.useEffect(() => { const ns = nodesIn(style); ns.forEach((n) => n.subs.add(kick)); return () => ns.forEach((n) => n.subs.delete(kick)); });
  return h(C, { ...p, ref, style: resolve(style) });
});
export const Animated: any = {
  Value, ValueXY: class { x = new Value(0); y = new Value(0); getLayout() { return { left: this.x, top: this.y }; } setValue(o: any) { this.x.setValue(o.x); this.y.setValue(o.y); } },
  timing, spring: timing, decay: timing, delay: (d: number) => ({ start: (cb: any) => setTimeout(() => cb?.({ finished: true }), d), stop() {}, reset() {} }),
  sequence: (l: any[]) => chain(l, false), parallel: (l: any[]) => chain(l, true), stagger: (_: number, l: any[]) => chain(l, true),
  loop: () => ({ start() {}, stop() {}, reset() {} }), // a loop never ends: it stays at its first picture
  event: () => () => {}, add: (a: any, b: any) => new Op([a, b], (x: number, y: number) => x + y), subtract: (a: any, b: any) => new Op([a, b], (x: number, y: number) => x - y), multiply: (a: any, b: any) => new Op([a, b], (x: number, y: number) => x * y), divide: (a: any, b: any) => new Op([a, b], (x: number, y: number) => x / y),
  View: animated(View), Text: animated(Text), Image: animated(Image), ScrollView: animated(ScrollView), createAnimatedComponent: animated,
};
export const Settings = { get: () => undefined, set() {} };
export const NativeEventEmitter = class { addListener() { return { remove() {} }; } };
export const processColor = (c: any) => c;
export default {} as any;
