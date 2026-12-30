// The app's own reader for a saved page from SikhNet, Gurmat Veechar, Sri Guru Granth Darpan or sikh-history.com
// (owner, 20 Dec 2026; src/savedpages). Every page names its site at the top and gives its original address at the
// end. The text is shown as the site has it; links inside it stay in the app: another saved page opens here,
// something the app plays opens in its player, and on the website a page that is neither is plain text.
// Opened by openLink (src/links/open.ts) and by /view for an address that has a saved copy.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Platform, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { Icon } from '@/art/Icon';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button, MIN_TOUCH, column, fonts, hasGurmukhi, radius, type, typo, useTheme } from '@/ui';
import { API_URL } from '@/content';
import { HowButton } from '@/howto/Button';
import { useAppLang } from '@/onboarding/store';
import { useMiniPlayerSpace } from '@/listen/placement';
import { chromeText } from '@/words/words';
import { openLink } from '@/links/open';
import { appScreen, planLink } from '@/links/plan';
import { opensAsRecordings } from '@/pageaudio/logic';
import { loadSavedPages, useSavedPage, useSavedPages } from '@/savedpages/store';
import { clampStep, creditLine, imageRatio, linkTap, sizeFor, word, type Block, type Run } from '@/savedpages/logic';

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || '';
const SIZE_KEY = 'sangat.savedPages.textSize.v1';

export default function SavedPageScreen() {
  const t = useTheme();
  const lang = useAppLang();
  const p = useLocalSearchParams<{ url?: string; title?: string }>();
  const url = one(p.url);
  const { view, retry } = useSavedPage(url);
  const { has } = useSavedPages();
  const extra = useMiniPlayerSpace();
  const { width } = useWindowDimensions();
  const [step, setStep] = useState(0);
  useEffect(() => { AsyncStorage.getItem(SIZE_KEY).then((v) => { if (v != null) setStep(clampStep(Number(v))); }).catch(() => {}); }, []);
  const changeSize = useCallback((d: number) => setStep((s) => { const n = clampStep(s + d); AsyncStorage.setItem(SIZE_KEY, String(n)).catch(() => {}); return n; }), []);

  // The server says this page has no saved copy (the list on the device was out of date): the list is asked for again,
  // and on a phone the page opens in the app's own viewer instead. The website says so, with Back.
  const notSaved = view.state === 'failed' && view.why === 'notSaved';
  useEffect(() => {
    if (!notSaved) return;
    loadSavedPages(true).catch(() => {});
    if (Platform.OS !== 'web' && /^https?:\/\//i.test(url)) router.replace({ pathname: '/view', params: { url, title: one(p.title), page: '1', nosaved: '1' } } as never);
  }, [notSaved, url]); // eslint-disable-line react-hooks/exhaustive-deps
  const page = view.state === 'ready' ? view.page : null;
  const title = (page && page.title) || one(p.title) || (view.state === 'failed' ? chromeText(lang, 'Saved page') : word('loading', lang));
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  // What a tap on a link inside the page does (src/savedpages/logic.ts linkTap).
  const onLink = useCallback((href: string) => {
    const appHandles = ['play', 'embed'].includes(planLink(href, Platform.OS)) || opensAsRecordings(href) || !!appScreen(href);
    const tap = linkTap(href, { saved: has(href), appHandles, platform: Platform.OS });
    if (tap === 'saved') router.push({ pathname: '/saved-page', params: { url: href } } as never);
    else if (tap === 'app' || tap === 'page') openLink(href);
  }, [has]);
  const tapOf = useCallback((href: string) => {
    const appHandles = ['play', 'embed'].includes(planLink(href, Platform.OS)) || opensAsRecordings(href) || !!appScreen(href);
    return linkTap(href, { saved: has(href), appHandles, platform: Platform.OS });
  }, [has]);

  const header = (
    <Stack.Screen options={{
      title,
      headerTitle: () => <Text numberOfLines={1} accessibilityRole="header" style={[typo('label', title, 17, 22), { color: t.ink, maxWidth: Math.max(120, width - 240) }]}>{title}</Text>,
      headerLeft: () => (
        <Pressable onPress={back} accessibilityRole="button" accessibilityLabel={word('back', lang)} hitSlop={6}
          style={{ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 12, paddingRight: 8 }}>
          <Icon name="chevron-back" size={22} color={t.ink} />
          <Text style={[typo('label', word('back', lang)), { color: t.ink }]}>{word('back', lang)}</Text>
        </Pressable>
      ),
      headerRight: () => (page ? (
        <View style={{ flexDirection: 'row', alignItems: 'center' }} accessibilityLabel={word('textSize', lang)}>
          <HowButton />
          <SizeButton label="A-" a11y={word('smaller', lang)} disabled={step <= -2} onPress={() => changeSize(-1)} />
          <SizeButton label="A+" a11y={word('larger', lang)} disabled={step >= 3} onPress={() => changeSize(1)} />
        </View>
      ) : null),
    }} />
  );

  if (view.state !== 'ready') {
    const msg = view.state === 'loading' ? word('loading', lang) : word(view.why, lang);
    return (
      <View style={{ flex: 1, backgroundColor: t.bg }}>
        {header}
        <View style={[column, { padding: 20, gap: 14 }]}>
          {view.state === 'loading' ? <ActivityIndicator color={t.ink} /> : null}
          <Text testID="saved-page-state" style={[typo('body', msg), { color: t.ink }]}>{msg}</Text>
          {view.state === 'failed' && view.why !== 'notSaved' && view.why !== 'noServer' ? <Button title={word('retry', lang)} icon="refresh" tone="ghost" onPress={retry} /> : null}
          {view.state === 'failed' && (view.why === 'notSaved' || view.why === 'noServer') ? <Button title={word('back', lang)} tone="ghost" onPress={back} /> : null}
        </View>
      </View>
    );
  }

  const shown = page!;
  return (
    <View style={{ flex: 1, backgroundColor: t.reader }}>
      {header}
      <FlatList
        data={shown.blocks}
        keyExtractor={(_, i) => String(i)}
        initialNumToRender={24}
        windowSize={11}
        contentContainerStyle={[column, { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 48 + extra }]}
        ListHeaderComponent={
          <View testID="saved-page-credit" style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start', paddingVertical: 10, paddingHorizontal: 12, marginBottom: 14, borderRadius: radius.card, borderWidth: 1, borderColor: t.line, backgroundColor: t.card }}>
            <Icon name="bookmark-outline" size={16} color={t.icon} style={{ marginTop: 2 }} />
            <Text style={[typo('small', shown.siteName), { color: t.sub, flex: 1 }]}>{creditLine(shown, lang)}</Text>
          </View>
        }
        ListFooterComponent={
          <View style={{ marginTop: 20, paddingTop: 12, borderTopWidth: 1, borderColor: t.line, gap: 4 }}>
            <Text style={[typo('small', word('original', lang)), { color: t.sub }]}>{word('original', lang)}</Text>
            <Text selectable style={[type.small, { color: t.sub }]}>{shown.url}</Text>
          </View>
        }
        renderItem={({ item }) => <BlockView b={item} step={step} onLink={onLink} tapOf={tapOf} lang={lang} />}
      />
    </View>
  );
}

function SizeButton({ label, a11y, onPress, disabled }: { label: string; a11y: string; onPress: () => void; disabled?: boolean }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={a11y} accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => ({ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', borderRadius: MIN_TOUCH / 2, backgroundColor: pressed ? t.sand : 'transparent', opacity: disabled ? 0.4 : 1 })}>
      <Text style={[typo('label', label), { color: t.ink }]}>{label}</Text>
    </Pressable>
  );
}

const textOf = (runs: Run[]) => runs.map((r) => r.text).join('');

const BlockView = React.memo(function BlockView({ b, step, onLink, tapOf, lang }: { b: Block; step: number; onLink: (href: string) => void; tapOf: (href: string) => string; lang: string }) {
  const t = useTheme();
  if (b.t === 'hr') return <View style={{ height: 1, backgroundColor: t.line, marginVertical: 14 }} />;
  if (b.t === 'img') {
    const uri = `${API_URL}/api/saved-pages/img/${b.file}`;
    return (
      <View style={{ marginVertical: 10, alignItems: 'center' }}>
        <Image source={{ uri }} resizeMode="contain" accessibilityLabel={b.alt || word('picture', lang)}
          style={{ width: '100%', maxWidth: b.w > 0 ? b.w : undefined, aspectRatio: imageRatio(b.w, b.h), borderRadius: radius.card }} />
        {b.alt ? <Text style={[typo('small', b.alt), { color: t.sub, marginTop: 4, textAlign: 'center' }]}>{b.alt}</Text> : null}
      </View>
    );
  }
  const text = textOf(b.runs);
  const variant = b.t === 'h' ? (b.level <= 2 ? 'title' : 'heading') : b.t === 'pre' ? 'body' : 'reading';
  const base = typo(variant, text);
  const fontSize = sizeFor(base.fontSize as number, step);
  const lineHeight = Math.ceil(fontSize * ((base.lineHeight as number) / (base.fontSize as number)));
  const style = [base, { color: t.ink, fontSize, lineHeight }, b.t === 'pre' ? { fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }) } : null];
  const runs = b.runs.map((r, i) => {
    const tap = r.href ? tapOf(r.href) : 'text';
    const link = tap !== 'text';
    return (
      <Text key={i}
        style={[r.b ? { fontFamily: hasGurmukhi(text) ? fonts.gurmukhiBold : fonts.bold } : null, r.i ? { fontStyle: 'italic' } : null, link ? { color: t.icon, textDecorationLine: 'underline' } : null]}
        {...(link ? { onPress: () => onLink(r.href!), accessibilityRole: 'link' as const, suppressHighlighting: false } : {})}>
        {r.text}
      </Text>
    );
  });
  const wrap = b.t === 'quote'
    ? { borderLeftWidth: 3, borderColor: t.gold, paddingLeft: 12, marginVertical: 6 }
    : b.t === 'h' ? { marginTop: 14, marginBottom: 6 } : { marginVertical: 6 };
  if (b.t === 'li') {
    return (
      <View style={{ flexDirection: 'row', gap: 8, marginVertical: 4 }}>
        <Text style={[style, { width: 14 }]}>{'\u2022'}</Text>
        <Text selectable style={[style, { flex: 1 }]}>{runs}</Text>
      </View>
    );
  }
  return (
    <View style={wrap}>
      <Text selectable accessibilityRole={b.t === 'h' ? 'header' : undefined} style={style}>{runs}</Text>
    </View>
  );
});
