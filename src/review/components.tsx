import React, { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Icon } from '@/art/Icon';
import { Card, Pill, type, typo, useTheme } from '@/ui';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { StateNote } from '@/page/parts';
import { EmptySaved } from '@/art';
import { useContent } from '@/content';
import { isLang, LANGS, REVIEW_TEXT, sourceIn, type Lang } from './logic';
import { ScrollRow } from '@/ScrollRow';
import { DEBUG } from '@/debug';
import { HomeButton } from '@/page/WayOn';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';

// Is this section shown, and is it still waiting for review? (The server sends "review" only to the preview build.)
export function useSection(flag: string) {
  const { content, on } = useContent();
  return { shown: on(flag), review: content.config['feat_' + flag] === 'review' };
}

// The note at the top of a section while it waits for the owner's review.
export function ReviewNote() {
  const hideDev = useHideDevNotes();
  const t = useTheme();
  if (!DEBUG) return null;
  if (hideDev) return null; // Hide developer notes: not even with ?debug=1
  return (
    <Card tone="sand" accessibilityLabel={`${REVIEW_TEXT.title}. ${REVIEW_TEXT.body}`}>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
        <Icon name="hourglass-outline" size={20} color={t.icon} />
        <View style={{ flex: 1 }}>
          <Text style={[typo('label', REVIEW_TEXT.title), { color: t.ink }]}>{REVIEW_TEXT.title}</Text>
          <Text style={[typo('small', REVIEW_TEXT.body), { color: t.sub, marginTop: 2 }]}>{REVIEW_TEXT.body}</Text>
        </View>
      </View>
    </Card>
  );
}

// A whole screen behind its switch: off says so; in review it shows the note first.
export function ReviewGate({ flag, name, children }: { flag: string; name: string; children: React.ReactNode }) {
  const { shown, review } = useSection(flag);
  const ct = useChrome();
  if (!shown) return <StateNote art={EmptySaved} body={ct('{name} is not switched on in this version of the app.', { name: ct(name) })}><HomeButton /></StateNote>;
  return <>{review ? <ReviewNote /> : null}{children}</>;
}

// A section with nothing published in it yet: the sentence and a way on, in place of a search box over nothing.
export function NothingYet() {
  const ct = useChrome();
  return <StateNote art={EmptySaved} body={ct('Nothing has been published here yet. Please check back soon.')} action={ct('Sikh History')} onAction={() => router.navigate('/history')} />;
}

// English / ਪੰਜਾਬੀ / हिंदी, remembered per section. Until a chip is tapped the page is in the app language (docs/DESIGN-RULES.md, Language).
export function useLang(key: string): [Lang, (l: Lang) => void] {
  const k = 'sangat-saathi:lang:' + key;
  const app = useChromeLang();
  const [picked, setLang] = useState<Lang | null>(null);
  useEffect(() => { AsyncStorage.getItem(k).then((v) => { if (isLang(v)) setLang(v); }).catch(() => {}); }, [k]);
  const set = useCallback((l: Lang) => { setLang(l); AsyncStorage.setItem(k, l).catch(() => {}); }, [k]);
  return [picked ?? app, set];
}
export function LangPills({ lang, onChange, langs }: { lang: Lang; onChange: (l: Lang) => void; langs?: Lang[] }) {
  const ct = useChrome();
  const shown = LANGS.filter((l) => !langs || langs.includes(l.key));
  if (shown.length < 2) return null;
  return (
    <ScrollRow contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
      {shown.map((l) => <Pill key={l.key} label={l.label} active={lang === l.key} onPress={() => onChange(l.key)} accessibilityLabel={ct('Read in {language}', { language: ct(l.a11y) })} />)}
    </ScrollRow>
  );
}

// Where the facts were checked: shown under every page of these sections.
export function Sources({ list }: { list: string[] }) {
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  if (!list.length) return null;
  return (
    <View style={{ marginTop: 12 }}>
      <Text style={[typo('overline', ct('Sources')), { color: t.sub }]}>{ct('Sources').toUpperCase()}</Text>
      {list.map((x) => (lang === 'en' ? x : sourceIn(x, ct))).map((s, i) => <Text key={i} selectable style={[typo('small', s), { color: t.sub, marginTop: 4 }]}>{s}</Text>)}
    </View>
  );
}
