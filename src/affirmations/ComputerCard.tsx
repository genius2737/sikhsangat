// Positive affirmations on a computer: one Start for the small window over other programs, or the words in this page
// (feat_affirm_small_window, deskStore.ts), and the program for Windows with its three steps (feat_affirm_windows,
// backend/affirmwindows.js). On a narrow screen or in the phone app: one line that says the program is for a computer.
import React, { useEffect, useMemo, useState } from 'react';
import { Platform, Text, useWindowDimensions, View } from 'react-native';
import { Button, Card, Pill, fonts, GURMUKHI_LINE, radius, raised, space, typo, useTheme } from '@/ui';
import { API_URL, useContent } from '@/content';
import { useDark } from '@/store';
import { Dropdown } from '@/dropdown/Dropdown';
import { useAppLang } from '@/onboarding/store';
import howTo from '../../desktop/affirmations/how-to-start.json';
import { Choice, Help } from './components';
import { COMPUTER } from './computerText';
import { deskEvery, deskPlan, type DeskLine } from './desk';
import { canFloat, changeDesk, setDeskPrefs, startDesk, stopDesk, useDesk, useDeskPrefs, type DeskLook } from './deskStore';
import { EDIT } from './editText';
import { SPEEDS, STRENGTHS, clampOpacity, type Speed, type Strength } from './everywhere';
import { setEverywhere, useEverywhere } from './everywhereStore';
import { TEXT, t3 } from './everywhereText';
import { THEMES, linesFor, looksLikeGurbani, type Source } from './logic';
import { setPrefs, update, useAffirmations } from './storage';
import { useAffText } from './useText';
import { useLineLang } from './useLineLang';
import { lineFace } from './face';
import { ownVersion } from '@/words/own';
import { WORDS } from './words';

export const COMPUTER_FROM = 760; // a window this wide is a computer (or a tablet, which gets the words in the page)
const LANG_NAME = { en: 'English', pa: 'ਪੰਜਾਬੀ', hi: 'हिन्दी' } as const;
type Lang = keyof typeof LANG_NAME;

export default function ComputerCard() {
  const t = useTheme();
  const { on } = useContent();
  const lang = useAppLang();
  const { width } = useWindowDimensions();
  const wide = Platform.OS === 'web' && width >= COMPUTER_FROM;
  const file = useWindowsFile(on('affirm_windows'));
  if (!wide) return file ? <Text style={[typo('small', t3(COMPUTER.onPhone, lang)), { color: t.sub, marginBottom: 16 }]}>{t3(COMPUTER.onPhone, lang)}</Text> : null;
  if (!on('affirm_small_window') && !file) return null;
  return (
    <View style={[raised(t), { padding: space.xl, marginBottom: 20, gap: 20 }]}>
      {on('affirm_small_window') ? <Desk /> : null}
      {file ? <Windows kb={Math.ceil(file.bytes / 1024)} /> : null}
    </View>
  );
}

function Desk() {
  const t = useTheme();
  const lang = useAppLang();
  const { S, THEME_TEXT } = useAffText();
  const st = useAffirmations();
  const dark = useDark();
  const desk = useDesk();
  const { speed, strength } = useDeskPrefs();
  const { noticeAccepted } = useEverywhere();
  const [asking, setAsking] = useState(false);
  const L = (x: Parameters<typeof t3>[0], n?: number) => t3(x, lang).replace('{n}', String(n ?? ''));
  const floats = canFloat();

  const say = useLineLang();
  const lines = useMemo<DeskLine[]>(() => linesFor(st.source, WORDS, st.lists, say).filter((l) => !looksLikeGurbani(l.text)).map((l) => ({ id: l.id, text: l.text, pa: l.pa ?? '' })), [st.source, st.lists, say, ownVersion()]);
  const plan = useMemo(() => deskPlan(speed, strength), [speed, strength]);
  const look: DeskLook = { dark, size: 28, punjabi: st.prefs.showPunjabi, labels: { title: S.title, stop: L(COMPUTER.stop), resting: L(COMPUTER.resting) } };
  useEffect(() => { changeDesk({ lines, plan }, look); }, [lines, plan, dark, st.prefs.showPunjabi, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const accepted = noticeAccepted && st.prefs.noteSeen;
  const start = () => { if (accepted) startDesk({ lines, plan }, look); else setAsking(true); };
  const accept = () => { setEverywhere({ noticeAccepted: true }); setPrefs({ noteSeen: true }); setAsking(false); startDesk({ lines, plan }, look); };

  const value = st.source.kind === 'theme' ? `theme:${st.source.theme}` : `list:${st.source.id}`;
  const choices = [
    ...THEMES.map((th) => ({ value: `theme:${th}`, label: THEME_TEXT[th].label, detail: THEME_TEXT[th].detail })),
    ...st.lists.filter((l) => !l.base && l.items.some((i) => !i.off)).map((l) => ({ value: `list:${l.id}`, label: l.name })),
  ];
  const pick = (v: string) => update((s) => ({ ...s, source: (v.startsWith('theme:') ? { kind: 'theme', theme: v.slice(6) } : { kind: 'list', id: v.slice(5) }) as Source }));
  const live = desk.mode !== 'off';
  const words = desk.frame.line;
  return (
    <View style={{ gap: 12 }}>
      <Text accessibilityRole="header" style={[typo('heading', L(COMPUTER.title)), { color: t.ink }]}>{L(COMPUTER.title)}</Text>
      <Text style={[typo('body', L(floats ? COMPUTER.introWindow : COMPUTER.introPage)), { color: t.ink }]}>{L(floats ? COMPUTER.introWindow : COMPUTER.introPage)}</Text>
      {asking && !live ? (
        <Card tone="sand">
          <Text accessibilityRole="header" style={[typo('bodyStrong', L(TEXT.noticeTitle)), { color: t.ink }]}>{L(TEXT.noticeTitle)}</Text>
          <Text style={[typo('body', L(TEXT.notice)), { color: t.ink, marginTop: 4 }]}>{L(TEXT.notice)}</Text>
          <Text style={[typo('body', S.firstNote), { color: t.ink, marginTop: 8 }]}>{S.firstNote}</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
            <Button title={L(TEXT.accept)} onPress={accept} />
            <Button title={L(TEXT.cancel)} tone="ghost" onPress={() => setAsking(false)} />
          </View>
        </Card>
      ) : (
        <Button title={L(live ? COMPUTER.stop : COMPUTER.start)} icon={live ? 'stop' : 'play'} tone={live ? 'ghost' : 'accent'} disabled={!lines.length} onPress={live ? stopDesk : start} style={{ minHeight: 60 }} />
      )}
      {live ? <Text accessibilityLiveRegion="polite" style={[typo('small', L(COMPUTER.onPage)), { color: t.ink }]}>{desk.refused ? `${L(COMPUTER.refused)} ` : ''}{L(desk.mode === 'window' ? COMPUTER.onWindow : COMPUTER.onPage, deskEvery(plan))}</Text> : null}
      {desk.mode === 'page' ? (
        // Faint on purpose, like every other layer of these words; the full list is one tap away (See the words).
        <View style={{ minHeight: 150, borderRadius: radius.card, borderWidth: 1, borderColor: t.line, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <View {...({ 'aria-hidden': true } as object)} testID="desk-words" style={{ alignItems: 'center', opacity: desk.frame.up ? clampOpacity(plan.peak) : 0, ...(desk.still ? null : ({ transitionProperty: 'opacity', transitionDuration: `${plan.fade}ms`, transitionTimingFunction: 'ease-in-out' } as object)) }}>
            <Text style={{ ...lineFace(words?.text ?? '', 28, { face: fonts.body, line: 1.5 }), color: t.ink, textAlign: 'center' }}>{words?.text ?? ''}</Text>
            {st.prefs.showPunjabi && words?.pa ? <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 21, lineHeight: GURMUKHI_LINE(21), color: t.ink, textAlign: 'center' }}>{words.pa}</Text> : null}
          </View>
          {desk.frame.resting ? <Text style={[typo('small', L(COMPUTER.resting)), { color: t.sub }]}>{L(COMPUTER.resting)}</Text> : null}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
        <Dropdown style={{ flexGrow: 1, flexBasis: 220 }} label={L(COMPUTER.words)} value={value} choices={choices} onChange={pick} />
        <View><Text style={[typo('small', L(TEXT.speed)), { color: t.sub, marginBottom: 4 }]}>{L(TEXT.speed)}</Text><Choice<Speed> label={L(TEXT.speed)} value={speed} options={SPEEDS.map((s) => [s, L(TEXT.speeds[s])])} onChange={(v) => setDeskPrefs({ speed: v })} /></View>
        <View><Text style={[typo('small', L(COMPUTER.howClear)), { color: t.sub, marginBottom: 4 }]}>{L(COMPUTER.howClear)}</Text><Choice<Strength> label={L(COMPUTER.howClear)} value={strength} options={STRENGTHS.map((s) => [s, L(EDIT.strengths[s])])} onChange={(v) => setDeskPrefs({ strength: v })} /></View>
      </View>
      <Help>{L(TEXT.speedHelp)}</Help>
    </View>
  );
}

// The program as the server has it now; null while it is not offered, or without a server.
const ZIP = '/api/affirmations/windows.zip';
function useWindowsFile(offered: boolean): { bytes: number } | null {
  const [file, setFile] = useState<{ bytes: number } | null>(null);
  useEffect(() => {
    if (!offered || !API_URL) { setFile(null); return; }
    let live = true;
    fetch(`${API_URL}/api/affirmations/windows`).then((r) => (r.ok ? r.json() : null)).then((j) => { if (live) setFile(j && Number(j.bytes) > 0 ? { bytes: Number(j.bytes) } : null); }).catch(() => {});
    return () => { live = false; };
  }, [offered]);
  return file;
}

function Windows({ kb }: { kb: number }) {
  const t = useTheme();
  const app = useAppLang() as Lang;
  const [lang, setLang] = useState<Lang>(app);
  useEffect(() => setLang(app), [app]);
  const how = howTo[lang] ?? howTo.en;
  const L = (x: Parameters<typeof t3>[0]) => t3(x, lang).replace('{n}', String(kb));
  // The server answers with "save as", so the page stays where it is.
  const get = () => { if (typeof document === 'undefined') return; const a = document.createElement('a'); a.href = API_URL + ZIP; a.download = ''; a.click(); };
  return (
    <View style={{ gap: 10, borderTopWidth: 1, borderTopColor: t.line, paddingTop: 16 }}>
      <Text accessibilityRole="header" style={[typo('heading', L(COMPUTER.winTitle)), { color: t.ink }]}>{L(COMPUTER.winTitle)}</Text>
      <Text style={[typo('body', L(COMPUTER.winIntro)), { color: t.ink }]}>{L(COMPUTER.winIntro)}</Text>
      <Button title={L(COMPUTER.download)} icon="download" onPress={get} style={{ alignSelf: 'flex-start' }} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginTop: 6 }}>
        <Text style={[typo('label', L(COMPUTER.howTo)), { color: t.ink, marginRight: 4 }]}>{L(COMPUTER.howTo)}</Text>
        {(Object.keys(LANG_NAME) as Lang[]).map((l) => <Pill key={l} label={LANG_NAME[l]} active={l === lang} onPress={() => setLang(l)} />)}
      </View>
      {how.steps.map((s, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
          <Text style={[typo('bodyStrong', '1'), { color: t.ink, minWidth: 18 }]}>{i + 1}</Text>
          <Text style={[typo('body', s), { color: t.ink, flex: 1 }]}>{s}</Text>
        </View>
      ))}
      <Text style={[typo('small', how.help), { color: t.sub }]}>{how.help}</Text>
      <Text style={[typo('small', how.about), { color: t.sub }]}>{how.about}</Text>
    </View>
  );
}
