// expo-router for the lab: every navigation is written down; the page itself is chosen by the runner.
import React from 'react';
declare const globalThis: any;
const lab = () => globalThis.__lab;
const href = (h: any) => (typeof h === 'string' ? h : h.pathname + (h.params ? '?' + new URLSearchParams(h.params) : ''));
export const router = {
  push: (h: any) => lab().nav('push', href(h)), replace: (h: any) => lab().nav('replace', href(h)), navigate: (h: any) => lab().nav('navigate', href(h)), dismissTo: (h: any) => lab().nav('dismissTo', href(h)),
  back: () => lab().nav('back', ''), dismiss: () => lab().nav('back', ''), dismissAll: () => lab().nav('back', ''), canGoBack: () => !!lab().canGoBack, canDismiss: () => !!lab().canGoBack, setParams: (p: any) => lab().call('setParams', p), prefetch() {},
};
export const useRouter = () => router;
const query = () => { const q = (lab().path.split('?')[1] ?? ''); return Object.fromEntries(new URLSearchParams(q)); };
export const useLocalSearchParams = () => React.useMemo(() => ({ ...lab().params, ...query() }), [lab().path]);
export const useGlobalSearchParams = useLocalSearchParams;
export const usePathname = () => lab().path.split('?')[0];
export const useSegments = () => lab().path.split('?')[0].split('/').filter(Boolean);
export const useNavigation = () => React.useMemo(() => ({ setOptions: (o: any) => lab().setOptions(o), addListener: () => () => {}, goBack: () => router.back(), isFocused: () => true, canGoBack: () => !!lab().canGoBack, getState: () => ({ routes: [], index: 0 }) }), []);
export const useIsFocused = () => true;
export const useFocusEffect = (f: any) => React.useEffect(() => f(), [f]);
export const Redirect = ({ href: h }: any) => { React.useEffect(() => { lab().nav('redirect', href(h)); }, []); return null; };
export const Link = ({ href: h, children, ...p }: any) => React.createElement('RnPressable', { ...p, onPress: () => router.push(h) }, children);
const Screen = ({ options }: any) => {
  React.useLayoutEffect(() => { lab().setOptions(options); });
  const o = options ?? {};
  // What stands in the top bar is part of the page: its name and the buttons on the right.
  return React.createElement('RnHeader', { title: o.title, shown: o.headerShown !== false }, o.headerLeft?.({}) ?? null, o.headerRight?.({}) ?? null, typeof o.headerTitle === 'function' ? o.headerTitle({}) : null);
};
export const Stack: any = Object.assign(({ children }: any) => children ?? null, { Screen });
export const Tabs: any = Object.assign(({ children }: any) => children ?? null, { Screen: () => null });
export const Slot = () => null;
export const useRootNavigationState = () => ({ key: 'lab' });
export const SplashScreen = { preventAutoHideAsync: async () => {}, hideAsync: async () => {} };
