// Welcome tour state (feat_onboarding, off by default): saved on this phone, the words (built-in plus the dashboard's
// edits), the redirect to the tour and Welcome screen, and the permission explainer shown before a phone prompt.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { Modal } from '@/page/Modal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePathname, useRouter } from 'expo-router';
import { useSheet } from '@/page/sheet';
import { API_URL, useContent } from '@/content';
import { useAccount } from '@/accounts/sync';
import { Button, column, P, radius, shadow, type, typo, useTheme } from '@/ui';
import { ArchCrown } from '@/art';
import { cleanEdits, cleanSaved, DEFAULT_SAVED, fill, mergeTexts, needsExplainer, phoneLang, showOnboarding, showWelcome, withPermission, type Lang, type Permission, type Saved } from './logic';
import { onItsWay } from '@/offline/lazy';
import { readTexts, useTexts } from './loadTexts';
import { setExplainHost } from './explain';
import { phoneLanguages } from './phoneLang';
import { loadWords } from '@/words/words';
import { useShownLang } from '@/words/useShownLang';
import { setOwnLang } from '@/words/own';

const KEY = 'sangat-saathi:onboarding:v1';
const TEXTS_KEY = 'sangat-saathi:onboarding-texts:v1';
// The words of a language chosen before are asked for now, together with the settings, not after them (src/words/words.ts).
AsyncStorage.getItem(KEY).then((raw) => (raw ? loadWords(cleanSaved(JSON.parse(raw)).lang) : undefined)).catch(() => {});

type Ctx = {
  ready: boolean; flagOn: boolean; again: boolean /* the tour was asked for again in Settings */; saved: Saved; // saved.lang: the language shown, whose words are read in
  waiting: Lang | null; late: boolean; // a chosen language whose words are on their way; `late`: they did not come yet (LangNote.tsx)
  t: (key: string, values?: Record<string, string | number>) => string;
  setLang: (l: Lang) => void;
  finish: (toWelcome: boolean) => void;
  restart: () => void; // Settings > Repeat the welcome tour
  welcomeDone: () => void;
  explain: (p: Permission) => Promise<boolean>;
};
const C = createContext<Ctx>({ ready: false, flagOn: false, again: false, saved: DEFAULT_SAVED, waiting: null, late: false, t: (k) => k, setLang: () => {}, finish: () => {}, restart: () => {}, welcomeDone: () => {}, explain: async () => true });
export const useOnboarding = () => useContext(C);
// The one interface language of every screen: chosen in the welcome tour or Settings. Until then the phone's own language
// where there is a tour to change it in (M49), else English. The
// meanings shown under Gurbani are their own settings.
export const useAppLang = () => useContext(C).saved.lang;

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const { on, content } = useContent();
  const flagOn = content.config.feat_onboarding === 'on' && on('onboarding');
  const [kept, setKept] = useState<Saved | null>(null); // what this phone has saved; null: nothing yet
  const [ready, setReady] = useState(false);
  // M49: a new person starts in the phone's own language, on the tour's first step and on a shared page before it.
  const chosen = useMemo<Saved>(() => kept ?? (ready && flagOn ? { ...DEFAULT_SAVED, lang: phoneLang(phoneLanguages()) } : DEFAULT_SAVED), [kept, ready, flagOn]);
  const { lang: shown, late } = useShownLang(chosen.lang, ready);
  const saved = useMemo<Saved>(() => (shown === null || shown === chosen.lang ? chosen : { ...chosen, lang: shown }), [chosen, shown]);
  setOwnLang(on('chrome_i18n') ? saved.lang : 'en'); // for the words written straight on a screen; before any of them is drawn
  const texts = useTexts(); // the words themselves: read in for the tour, Welcome and the note before a phone prompt (loadTexts.ts)
  const [raw, setRaw] = useState<unknown>(null); // the dashboard's edits as they came
  const edits = useMemo(() => cleanEdits(raw, texts?.TEXT_KEYS ?? []), [raw, texts]);
  const [asked, setAsked] = useState(false); // Settings, Repeat the welcome tour
  const [welcome, setWelcome] = useState<{ pending: boolean; shown: boolean }>({ pending: false, shown: false });
  const [asking, setAsking] = useState<Permission | null>(null);
  const resolver = useRef<((v: boolean) => void) | null>(null);
  const savedRef = useRef(chosen); // what is written to the phone: the choice, also while its words are on their way
  savedRef.current = chosen;

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((raw) => { if (raw) setKept(cleanSaved(JSON.parse(raw))); }).catch(() => {}).finally(() => setReady(true));
  }, []);
  const save = useCallback((next: Saved) => { setKept(next); savedRef.current = next; AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {}); }, []);

  // The dashboard's edited words: cached, refreshed once per start while the switch is on, the built-in words when offline.
  useEffect(() => {
    if (!flagOn) return;
    AsyncStorage.getItem(TEXTS_KEY).then((kept) => { if (kept) setRaw((now: unknown) => now ?? JSON.parse(kept)); }).catch(() => {});
    if (!API_URL) return;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 8000);
    fetch(`${API_URL}/api/onboarding`, { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => { const e: unknown = j?.edits ?? {}; setRaw(e); AsyncStorage.setItem(TEXTS_KEY, JSON.stringify(e)).catch(() => {}); })
      .catch(() => {})
      .finally(() => clearTimeout(timer));
    return () => { clearTimeout(timer); ctl.abort(); };
  }, [flagOn]);

  const all = useMemo(() => (texts ? mergeTexts(texts.BUILT_IN, edits) : null), [texts, edits]);
  const t = useCallback<Ctx['t']>((key, values) => {
    if (!all || !texts) return ''; // no page that uses them is shown before they are there
    const s = all[saved.lang][key] ?? texts.BUILT_IN.en[key] ?? key;
    return values ? fill(s, values) : s;
  }, [all, texts, saved.lang]);

  const setLang = useCallback((lang: Lang) => save({ ...savedRef.current, lang }), [save]);
  const finish = useCallback((toWelcome: boolean) => { setAsked(false); setWelcome({ pending: toWelcome, shown: false }); save({ ...savedRef.current, done: true }); }, [save]);
  const restart = useCallback(() => { setAsked(true); setWelcome({ pending: false, shown: true }); save({ ...savedRef.current, done: false }); }, [save]);
  const welcomeDone = useCallback(() => setWelcome({ pending: false, shown: true }), []);

  const explain = useCallback((p: Permission) => {
    if (!needsExplainer(flagOn, savedRef.current, p)) return Promise.resolve(true);
    const ask = () => new Promise<boolean>((resolve) => { resolver.current?.(false); resolver.current = resolve; setAsking(p); });
    const words = readTexts();
    // Without its words (no internet on the website) there is no note to show: the browser's own prompt follows, as before a tour.
    return onItsWay(words) ? words.then(ask, () => true) : ask();
  }, [flagOn]);
  useEffect(() => { setExplainHost(flagOn ? explain : null); return () => setExplainHost(null); }, [flagOn, explain]);
  const answer = (ok: boolean) => {
    if (ok && asking) save(withPermission(savedRef.current, asking));
    setAsking(null);
    resolver.current?.(ok);
    resolver.current = null;
  };

  const value = useMemo<Ctx>(() => ({ ready, flagOn, again: asked, saved, waiting: saved.lang === chosen.lang ? null : chosen.lang, late, t, setLang, finish, restart, welcomeDone, explain }), [ready, flagOn, asked, saved, chosen, late, t, setLang, finish, restart, welcomeDone, explain]);
  if (shown === null) return null; // the splash stays until the page can be drawn in its own language
  return (
    <C.Provider value={value}>
      <Gate welcome={welcome} asked={asked} />
      {children}
      <Explainer asking={asking} onAnswer={answer} />
    </C.Provider>
  );
}

// Sends the person to the tour, then Welcome, from Home only (H2: a shared page is never replaced; the rules are in
// logic.ts). Does nothing while the switch is off.
function Gate({ welcome, asked }: { welcome: { pending: boolean; shown: boolean }; asked: boolean }) {
  const { ready, flagOn, saved } = useOnboarding();
  const { content } = useContent();
  const { signedIn, ready: accountReady } = useAccount();
  const router = useRouter();
  const path = usePathname();
  const mode = content.config.onboarding_welcome === 'signedout' ? 'signedout' : 'once';
  useEffect(() => {
    if (!ready || !flagOn) return;
    if (path === '/onboarding' && !saved.done) return; // on the tour already
    if (showOnboarding({ flagOn, ready, saved, path, asked })) { router.replace('/onboarding'); return; }
    if (!accountReady) return;
    if (path !== '/welcome' && showWelcome({ flagOn, ready, saved, path, signedIn, mode, shownThisRun: welcome.shown, justFinished: welcome.pending })) router.replace('/welcome');
  }, [ready, flagOn, saved, signedIn, accountReady, mode, welcome, asked, path, router]);
  return null;
}

// One short screen before the phone's own prompt, with Not now. A sheet over whatever screen asked.
function Explainer({ asking, onAnswer }: { asking: Permission | null; onAnswer: (ok: boolean) => void }) {
  const sheet = useSheet();
  const { t } = useOnboarding();
  const th = useTheme();
  return (
    <Modal visible={!!asking} transparent animationType="fade" onRequestClose={() => onAnswer(false)} accessibilityViewIsModal>
      <View style={{ flex: 1, backgroundColor: 'rgba(15,21,32,0.55)', ...sheet.place }}>
        <View style={[{ backgroundColor: th.card, ...sheet.corners, padding: 24, gap: 12, ...column }, shadow]}>
          <ArchCrown style={{ alignSelf: 'center', width: 120 }} />
          <Text accessibilityRole="header" style={[typo('title', asking ? t(`perm_${asking}_title`) : ''), { color: th.ink }]}>{asking ? t(`perm_${asking}_title`) : ''}</Text>
          <P>{asking ? t(`perm_${asking}_body`) : ''}</P>
          <Button title={t('perm_continue')} onPress={() => onAnswer(true)} />
          <Button title={t('perm_notnow')} tone="ghost" onPress={() => onAnswer(false)} />
        </View>
      </View>
    </Modal>
  );
}
