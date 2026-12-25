import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { isFastFail } from '@/api/retry';
import { isNotFound, loadMessage } from '@/offline/logic';
import { ActivityIndicator, Alert, Animated, AppState, BackHandler, Platform, Pressable, ScrollView, Text, View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Icon, type IconName } from './art/Icon';
import { EmptyOffline } from './art/objects';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from './store';
import { useContent } from './content';
import { canHideGurmukhi, haveScripts } from './scripts/logic';
import { ROW_LABEL, readerMeaningOrder, scriptsViewOn, shownMeaningKeys, shownMeanings, toggleMeaningRow } from './library/rowsLogic';
import { setMeaningPrefs, useMeaningChoice } from './library/kirtanPrefs';
import type { MeaningChoice, MeaningPrefs } from './library/rowsLogic';
import { verseCardSvg, cardFileName } from './sharecard/logic';
import { shareCard } from './sharecard/share';
import { confirmAction, tell } from './ask';
import { useDisplay } from './display/context';
import { FixedText } from './display/Text';
import { FONT_STEP, MAX_FONT, MIN_FONT, clampFont } from './settings';
import { GURMUKHI_LINE, MIN_TOUCH, Pill, fonts, type, typo, useA11yPass, useMotionOff, usePolish, useTheme, radius, column } from './ui';
import { StateNote } from './page/parts';
import { decorative, gurmukhiLang, scrollAnimated, verseRowRole } from './a11y';
import type { Verse } from './api/banidb';
import { SPEEDS, SPEED_LABELS, markFinished, savePosition, setSpeed, useReaderState } from './readerState';
import { usePaathPoints } from './points/store';
import { readerLayout, tuckAfterScroll, type ReaderLayout, type Tuck } from './reader/layout';
import { asksAgain, autoScrollStep, lastLineSeen, offsetFor, onScreen, openAt, packSeen, positionAt, readThrough, seenBefore, startsAgain, type Position, type VerseBox } from './reader/position';
import { ReaderAudioBar, useReaderAudio, useReaderPlay } from './library/ReaderAudio';
import { verseWords } from './library/wordsync';
import { useFollowAlong } from './paath/hooks';
import { FollowBar } from './paath/components';
import { useVoicePaath } from './voicepaath/hooks';
import { VoiceBar } from './voicepaath/components';
import { VOICE_TEXT } from './voicepaath/strings';
import { tr, type Lang } from './paath/logic';
import { useAppLang } from './onboarding/store';
import { useChrome } from './chrome/useChrome';
import { joinClosingMarks, spaceBefore, tidyMeaning } from './reader/closing';
import { SectionsPane as PolishSectionsPane } from './reader/PolishSectionsPane';
import { pressedState } from '@/a11y';
import { ScrollRow } from '@/ScrollRow';
import { useListen } from '@/listen/PlayerProvider';
import { MINI_PLAYER_GAP, MINI_PLAYER_HEIGHT, useMiniPlayerPlacement } from '@/listen/placement';
import { useScreenReader } from '@/learn/screenReader';
import { SectionsPane } from './reader/SectionsPane';
import { FindPanel } from './reader/FindPanel';
import { SECTION_TEXT } from './reader/sectionStrings';
import { buildSections, paneWorthIt, sectionAt } from './reader/sections';
import { paneBeside } from './layout';
import { loadPlace, savePlace } from './reader/placeStore';
import { useSaveItem } from '@/favourites/FavSheet';
import { router, useFocusEffect } from 'expo-router';
import { useSafeKeepAwake } from '@/safeKeepAwake';

// A spot to scroll back to: a verse and how far into it, or a raw offset saved by older builds in the main store.
type Target = { verse: number; ratio: number } | { y: number };

// While audio plays the sung verse is kept in view; a hand scroll pauses that for this long.
const USER_SCROLL_PAUSE_MS = 5000;

// Optional extras, used only by the Granths and Banis screens (src/sources); without them the reader is as it always was.
//   aids: the reading-aid switches to show instead of English / Roman (only the ones BaniDB returned for this text).
//   follow: Follow along, a line highlight that moves at a chosen reading pace or by tap. It is not tied to any audio.
//   sections: places to jump to inside the text (a bani's own sections, the pauris of a Vaar).
//   text: the reader's own labels in the screen's language; errorOf: a polite message for a failed load.
export type ReaderAids = {
  options: { key: string; label: string; on: boolean; toggle: () => void }[];
  shown: { english: boolean; translit: boolean; punjabi: boolean; hindi: boolean; hindiTranslit: boolean };
};
export type ReaderFollow = {
  start: string; stop: string; note: string; next: string; paceLabel: string;
  pace: number; paces: readonly number[]; paceName: (p: number) => string; setPace: (p: number) => void; lineMs: (gurmukhi: string, wpm: number) => number;
};
export type ReaderText = { autoScroll: string; stopScroll: string; save: string; saved: string; retry: string; back: string; noText: string; credit: string; sections: string; larivaar: string; options: string; optionsLabel: string };
const TEXT: ReaderText = { autoScroll: 'Auto-scroll', stopScroll: 'Stop scroll', save: 'Save', saved: 'Saved', retry: 'Retry', back: 'Go back', noText: 'No text returned.', credit: 'Text courtesy of BaniDB (banidb.com).', sections: 'Go to a section', larivaar: 'Larivaar', options: 'Text', optionsLabel: 'Reading options' };

// The reading column: on a wide screen the lines stay short enough to follow.
const COLUMN = column;

// Keep screen on while reading (feat_keep_awake, off): only while this reader is the screen being looked at.
function Awake() { useSafeKeepAwake('reader'); return null; }
function AwakeWhileFocused() {
  const [focused, setFocused] = useState(false);
  useFocusEffect(useCallback(() => { setFocused(true); return () => setFocused(false); }, []));
  return focused ? <Awake /> : null;
}

// `header` renders above the first verse and scrolls with the text (e.g. the Hukamnama date and Ang).
// `footer` renders after the text. `panel` adds the screen's own controls to the reading options.
// `baniId` (BaniDB) offers a Library recording of the bani, when there is one with word timings, lit word by word.
export function Reader({ id, saveKey, load, header, footer, panel, baniId, aids, follow: followProp, sections, text, errorOf, errorExtra, noSections, meanings: ownMeanings }: {
  id: string; saveKey?: string; load: () => Promise<Verse[]>; header?: React.ReactNode; footer?: React.ReactNode; panel?: React.ReactNode; baniId?: number;
  aids?: ReaderAids; follow?: ReaderFollow; sections?: { label: string; index: number }[]; text?: Partial<ReaderText>; errorOf?: (e: unknown) => string; errorExtra?: React.ReactNode;
  noSections?: boolean; // a Hukamnama: read whole, one shabad (now and then two), so no Sections pane
  // A section's own meaning choice (Nitnem with feat_meaning_by_section): used and changed instead of the shared one.
  meanings?: { choice: MeaningChoice; set: (p: MeaningPrefs) => void };
}) {
  const ct = useChrome();
  const L = { ...(Object.fromEntries(Object.entries(TEXT).map(([k, en]) => [k, ct(en)])) as ReaderText), ...text };
  const t = useTheme();
  const polish = usePolish();
  const still = useMotionOff();
  const insets = useSafeAreaInsets();
  const { state, setSetting, markRead, isFav } = useApp();
  const save = useSaveItem();
  const rs = useReaderState();
  const s = state.settings;
  const { on } = useContent();
  // One interface language per screen: every label here is the app language, whatever meanings are switched on.
  const lang = useAppLang();
  const three = scriptsViewOn(on('three_scripts'), on('karaoke_scripts')); // feat_three_scripts or feat_karaoke_scripts
  // The Punjabi, Hindi and English meaning switches, shared with Settings and the karaoke views. Until the person chooses,
  // one meaning shows (the app language's). Punjabi meaning first (feat_meanings_punjabi) only changes their order.
  const sharedMeanings = useMeaningChoice();
  const meaningChoice = ownMeanings ? ownMeanings.choice : sharedMeanings;
  const setMeanings = ownMeanings ? ownMeanings.set : setMeaningPrefs;
  const [verses, setVerses] = useState<Verse[] | null>(null);
  const [err, setErr] = useState('');
  // BaniDB's own answer that the text is not there (a bad link such as /bani/999999): Retry cannot help, Go back can.
  const [missing, setMissing] = useState(false);
  const [auto, setAuto] = useState(false);
  const [copied, setCopied] = useState(false);
  // Reading options (text size, scripts, Larivaar, speed) wait behind one button, so the text has the page.
  const [options, setOptions] = useState(false);
  // Follow along's pace and recording choices appear once it is asked for, and then stay.
  const [followAsked, setFollowAsked] = useState(false);
  useEffect(() => {
    if (!options) return;
    if (Platform.OS === 'web') {
      const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOptions(false); };
      window.addEventListener('keydown', key);
      return () => window.removeEventListener('keydown', key);
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { setOptions(false); return true; });
    return () => sub.remove();
  }, [options]);
  // Sections pane (feat_path_side_pane): a side list of the bani's own sections. A column beside the text where the
  // screen's own area has room for both (src/layout.ts paneBeside), a sheet that slides over it otherwise. Closed again
  // by Back, Escape, a swipe or the close button.
  const paneOn = on('path_side_pane') && !noSections;
  const { width: winW, height: winH, fontScale } = useWindowDimensions();
  const { content: area, page: frame, appText } = useDisplay();
  const wide = paneBeside(area ?? (Platform.OS === 'web' ? Math.min(winW, frame) : winW));
  const [pane, setPane] = useState(false);
  const [secNow, setSecNow] = useState(0);
  const [markAt, setMarkAt] = useState(-1);
  const [placeId, setPlaceId] = useState<string | null>(null);
  const { seekTo } = useListen();
  useEffect(() => {
    if (!pane || wide) return;
    if (Platform.OS === 'web') {
      const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setPane(false); };
      window.addEventListener('keydown', key);
      return () => window.removeEventListener('keydown', key);
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { setPane(false); return true; });
    return () => sub.remove();
  }, [pane, wide]);
  // Follow along: the highlighted line (-1 for none) and whether it is moving on by itself.
  const [hl, setHl] = useState(-1);
  const [following, setFollowing] = useState(false);
  const ref = useRef<ScrollView>(null);
  const y = useRef(0);
  const view = useRef({ h: 0, content: 0 });
  const boxes = useRef<(VerseBox | undefined)[]>([]);
  // While `target` is set, layout changes scroll back to it. It clears once layout settles or the reader scrolls.
  const target = useRef<Target | null>(null);
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const restored = useRef(false);
  const finished = useRef(false);
  // The verses that have been on screen (H3), and the place left on an earlier day while the reader asks about it (M7).
  const seen = useRef(new Set<number>());
  const [earlier, setEarlier] = useState<Position | null>(null);
  const earlierRef = useRef<Position | null>(null);
  const ask = (p: Position | null) => { earlierRef.current = p; setEarlier(p); };
  const saved = isFav(saveKey ?? id);
  const speed = rs.state.speed;
  const audio = useReaderAudio(baniId ?? null, verses);
  const model = useMemo(() => (paneOn && verses ? buildSections(verses, baniId) : { kind: 'lines' as const, list: [] }), [paneOn, verses, baniId]);
  const hasPane = paneOn && paneWorthIt(model); // a short text (one shabad, one Ang) has nothing to go to
  // Paath audio (feat_paath_audio): Follow along lights one line at a time; word sync (above) wins where it exists.
  const lines = useMemo(() => verses?.map((v) => v.gurmukhi) ?? null, [verses]);
  // Which Hindi aids BaniDB returned for this text (readers without their own aids: SGGS, Nitnem, Hukamnama).
  const has = useMemo(() => ({ hindi: !!verses?.some((v) => v.hindi), hindiTranslit: !!verses?.some((v) => v.hindiTranslit) }), [verses]);
  const haveMeaning = useMemo(() => ({ pa: !!verses?.some((v) => v.punjabi), hi: has.hindi, en: !!verses?.some((v) => v.english) }), [verses, has.hindi]);
  const mp = shownMeanings(meaningChoice, haveMeaning);
  // The meanings on screen now: named under every line only when there are two or more, else once above the text.
  const shownNow = shownMeaningKeys(aids ? { pa: !!aids.shown.punjabi, hi: !!aids.shown.hindi, en: aids.shown.english } : mp, haveMeaning);
  const nameMeanings = shownNow.length > 1;
  // A Hindi meaning is wanted but BaniDB has none for this text: the words show in Hindi letters instead, and the page says so.
  const hindiFallback = !aids && !!verses?.length && !!mp.hi && !has.hindi && has.hindiTranslit;
  const oneMeaning = shownNow.length === 1 ? ROW_LABEL[shownNow[0]].text : null;
  // Three scripts (feat_three_scripts): which of Roman, Devanagari and the meanings BaniDB returned for this text.
  const hv = useMemo(() => haveScripts(verses), [verses]);
  const gurmukhiOn = !three || s.gurmukhi || !canHideGurmukhi(hv, s.translit, s.hindiTranslit);
  const fa = useFollowAlong(baniId, lines, audio.tracks.some((x) => x.timed !== false));
  // Voice Paath (feat_voice_paath): the person reads aloud and the words of the current line light as they are matched.
  // vp.available is false where the phone has no speech recogniser (src/voicepaath/recognizer.ts), and then nothing shows.
  const vp = useVoicePaath(id, verses, on('voice_paath'));
  const [voiceOpen, setVoiceOpen] = useState(false);
  // The wide screen opens with the column showing; when the screen turns narrow (a window made smaller) it closes, so
  // it does not stay over the text as a sheet nobody opened. The person's own mark comes back from the phone.
  useEffect(() => { if (hasPane) setPane(wide); }, [hasPane, wide]);
  useEffect(() => { if (hasPane) loadPlace(id).then(setPlaceId); }, [hasPane, id]);
  // While a recording plays (or Follow along runs) the section follows the line being sung; else the line on screen.
  const sungVerse = audio.playing && audio.focus >= 0 ? audio.focus : fa.running && fa.line >= 0 ? fa.line : -1;
  const sectionNow = hasPane ? (sungVerse >= 0 ? sectionAt(model.list, sungVerse) : Math.min(secNow, model.list.length - 1)) : -1;
  const placeVerse = placeId && verses ? verses.findIndex((v) => v.id === placeId) : -1;
  const sideColumn = hasPane && pane && wide;
  // The Granths reading-pace Follow along steps aside where Paath audio's Follow along is on, so only one line is lit.
  const along = fa.enabled ? undefined : followProp;
  // Scrolls the reader makes itself (restoring, auto-scroll, following the audio) are not the listener's hand.
  const ownUntil = useRef(0);
  const userAt = useRef(0);
  const resume = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [follow, setFollow] = useState(0);
  const scrollOwn = (to: number, animated = false) => {
    ownUntil.current = Date.now() + (animated ? 800 : 250);
    ref.current?.scrollTo({ y: to, animated: scrollAnimated(still, animated) });
    y.current = to;
  };
  // A hand scroll pauses following; it catches up once the pause is over.
  const byHand = () => {
    userAt.current = Date.now();
    if (resume.current) clearTimeout(resume.current);
    resume.current = setTimeout(() => setFollow((n) => n + 1), USER_SCROLL_PAUSE_MS + 50);
  };

  // The bar and the player step aside while the person scrolls on (tuckAfterScroll), and come back on a scroll up, a tap
  // on the text, or the Tab key (web). Never with a screen reader on, whose user cannot see where they went.
  const reads = useScreenReader();
  const tuck = useRef<Tuck>({ hidden: false, from: 0 });
  const [tucked, setTucked] = useState(false);
  const untuck = () => { tuck.current = { hidden: false, from: y.current }; setTucked(false); };
  const controlsH = useRef(0);
  const touchY = useRef(0);
  useEffect(() => {
    if (Platform.OS !== 'web' || !tucked) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Tab') untuck(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [tucked]);

  // Find in this text (feat_reader_find): the panel, and the line it went to (lit until the panel opens again).
  const [finding, setFinding] = useState(false);
  const [found, setFound] = useState(-1);
  useEffect(() => { setFinding(false); setFound(-1); untuck(); }, [id]);
  // Back (Android) and Escape (web) close the Find panel first, as they close the reading options: before, Back left the
  // reader (or the Guru Granth Sahib Ang) with the panel still open.
  useEffect(() => {
    if (!finding) return;
    if (Platform.OS === 'web') {
      const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setFinding(false); };
      window.addEventListener('keydown', key);
      return () => window.removeEventListener('keydown', key);
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { setFinding(false); return true; });
    return () => sub.remove();
  }, [finding]);
  const goToLine = (i: number) => {
    setFinding(false);
    setAuto(false);
    setFollowing(false);
    setFound(i);
    userAt.current = Date.now();
    aimAt({ verse: i, ratio: 0 });
  };

  const [attempt, setAttempt] = useState(0);
  // The id the verses on screen were loaded for. The Hukamnama's id is its date, known only once it has loaded, so an
  // older copy changes the id while the first text may still be on screen; a saved place is applied to the second load.
  const loadedFor = useRef<string | null>(null);
  useEffect(() => {
    let alive = true;
    loadedFor.current = null;
    setVerses(null); setErr(''); setMissing(false);
    boxes.current = []; restored.current = false; finished.current = false; target.current = null;
    setHl(-1); setFollowing(false);
    seen.current = new Set(); ask(null);
    load().then((v) => { if (alive) { loadedFor.current = id; setVerses(v); } }).catch((e) => { if (!alive) return; setMissing(isNotFound(e)); setErr(errorOf ? errorOf(e) : loadMessage(e, isFastFail() && typeof navigator !== 'undefined' && navigator.onLine === false)); });
    // Another text in the same reader (the next Ang, the routine's next bani): the place in this one is kept first, as
    // leaving the screen keeps it. Auto-scroll has no scroll-end event, so without this its place was lost.
    const was = id;
    return () => { alive = false; persistRef.current(was); };
  }, [id, attempt]);

  // Opened from a link with no history (a shared /bani/999999), Back has nowhere to go: Home instead.
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const apply = () => {
    const p = target.current;
    if (!p) return;
    const off = 'y' in p ? p.y : offsetFor(boxes.current, p);
    if (off == null) return;
    scrollOwn(off);
    if (settle.current) clearTimeout(settle.current);
    settle.current = setTimeout(() => { target.current = null; }, 800);
  };

  const aimAt = (p: Target | null) => { target.current = p; apply(); };

  // Once the text and the saved positions are both loaded, go back to where this bani was left.
  useEffect(() => {
    if (!verses?.length || !rs.ready || restored.current || loadedFor.current !== id) return;
    restored.current = true;
    markRead(id);
    const was = rs.state.pos[id];
    if (asksAgain(id, was)) { ask(was); aimAt({ y: 0 }); return; } // the top, with the question above the text
    seen.current = seenBefore(was, verses.length);
    aimAt(openAt(was, state.progress[id], verses.length));
  }, [verses, rs.ready]);

  // "Start again or continue?" answered. Reading on from the top without answering is starting again (see persist).
  const goOn = (on: boolean) => {
    const was = earlier;
    ask(null);
    if (!was || !verses) return;
    seen.current = on ? new Set([...seenBefore(was, verses.length), ...seen.current]) : new Set();
    userAt.current = 0;
    aimAt(on ? openAt(was, undefined, verses.length) : { y: 0 });
  };

  // What is on screen now is noted about twice a second, not on every scroll: a verse that only flies past is not read.
  // The moment the bani has been read through it is marked, without waiting for the person to leave.
  const isRead = () => !!versesRef.current?.length && readThrough(lastLineSeen(boxes.current, versesRef.current.length, y.current, view.current.h), seen.current.size, versesRef.current.length);
  useEffect(() => {
    if (!verses?.length) return;
    const h = setInterval(() => {
      if (!restored.current || target.current) return;
      const r = onScreen(boxes.current, y.current, view.current.h);
      if (r) for (let i = r[0]; i <= r[1]; i++) seen.current.add(i);
      if (!finished.current && isRead()) persistRef.current();
    }, 600);
    return () => clearInterval(h);
  }, [verses]);

  // Keep the same verse on screen when text size or the English / Roman / Larivaar toggles change the layout.
  useEffect(() => {
    if (restored.current && verses?.length && !target.current) aimAt(positionAt(boxes.current, y.current));
  }, [s.fontSize, s.translit, s.hindiTranslit, s.gurmukhi, s.larivaar, aids?.shown.english, aids?.shown.translit, aids?.shown.punjabi, aids?.shown.hindi, aids?.shown.hindiTranslit, mp.pa, mp.hi, mp.en]);

  // Seva and streak (feat_points): a bani read through to the end counts, not one only opened.
  const countPaath = usePaathPoints(baniId, () => restored.current && !target.current && isRead());

  // `key` is this text's id, or the text just being left when the reader moves on to another (see the load effect):
  // then the verses, layout and offset in the refs are still the old text's, as its rows have not been replaced yet.
  const versesRef = useRef(verses);
  versesRef.current = verses;
  const persist = (key: string = id) => {
    const vs = versesRef.current;
    if (!restored.current || !vs?.length || target.current) return;
    if (key === id) countPaath();
    // Not answered yet: yesterday's place stays kept, until enough of the bani has been read again from the top.
    // The question itself stays above the text: taking it away would move the lines under the person reading them.
    if (earlierRef.current) { if (!startsAgain(seen.current.size, y.current, view.current.h, isRead())) return; earlierRef.current = null; }
    if (finished.current) return; // read through in this visit: looking back over it does not make it unread
    if (isRead()) {
      markFinished(key);
      finished.current = true;
    } else {
      savePosition(key, { ...positionAt(boxes.current, y.current), y: Math.round(y.current), of: vs.length, seen: packSeen(seen.current) });
    }
    markRead(key);
  };
  const persistRef = useRef(persist);
  persistRef.current = persist;

  // Save when leaving the screen or the app, which a scroll-end event doesn't cover (e.g. during auto-scroll).
  useEffect(() => {
    const sub = AppState.addEventListener('change', (a) => { if (a !== 'active') persistRef.current(); });
    return () => { sub.remove(); persistRef.current(); if (settle.current) clearTimeout(settle.current); if (resume.current) clearTimeout(resume.current); };
  }, []);

  useEffect(() => {
    if (!auto) return;
    target.current = null;
    const h = setInterval(() => {
      const vs = versesRef.current;
      const step = autoScrollStep(y.current, speed, view.current.h, view.current.content, !!vs?.length && !!boxes.current[vs.length - 1]);
      scrollOwn(step.to);
      if (step.stop) setAuto(false);
    }, 40);
    return () => { clearInterval(h); persistRef.current(); };
  }, [auto, speed]);

  // Auto-scroll and the audio would pull the text two ways; playing turns auto-scroll off (and Follow along).
  useEffect(() => { if (audio.playing) { setAuto(false); setFollowing(false); } }, [audio.playing]);
  // Paath audio's Follow along moves the text itself, so it turns auto-scroll off too; and auto-scroll pauses it.
  useEffect(() => { if (fa.running) setAuto(false); }, [fa.running]);
  useEffect(() => { if (auto && fa.running) fa.toggle(); }, [auto]);
  // Keep Paath audio's followed line in view, the same way as the sung verse (a hand scroll pauses it for a moment).
  useEffect(() => {
    if (!fa.running || fa.line < 0 || target.current) return;
    if (Date.now() - userAt.current < USER_SCROLL_PAUSE_MS) return;
    const b = boxes.current[fa.line], h = view.current.h;
    if (!b || !h) return;
    if (b.y >= y.current + h * 0.08 && b.y + Math.min(b.h, h * 0.4) <= y.current + h * 0.7) return;
    scrollOwn(Math.max(0, Math.min(b.y - h * 0.25, view.current.content - h)), true);
  }, [fa.line, fa.running, follow]);
  // Voice Paath keeps the line being read in view, the same way (a hand scroll pauses it for a moment).
  useEffect(() => {
    if (!vp.started || target.current) return;
    if (Date.now() - userAt.current < USER_SCROLL_PAUSE_MS) return;
    const b = boxes.current[vp.line], h = view.current.h;
    if (!b || !h) return;
    if (b.y >= y.current + h * 0.08 && b.y + Math.min(b.h, h * 0.4) <= y.current + h * 0.7) return;
    scrollOwn(Math.max(0, Math.min(b.y - h * 0.25, view.current.content - h)), true);
  }, [vp.line, vp.started, follow]);
  // If Paath audio's Follow along turns on for this text, the reading-pace highlight is cleared.
  useEffect(() => { if (!along) { setFollowing(false); setHl(-1); } }, [along]);

  // Follow along moves the highlight on after each line's reading time; it stops at the last line.
  const pace = along?.pace ?? 0;
  useEffect(() => {
    if (!following || !along || !verses?.length || hl < 0) return;
    if (hl >= verses.length - 1) { setFollowing(false); return; }
    const h = setTimeout(() => setHl((i) => Math.min(i + 1, verses.length - 1)), along.lineMs(verses[hl].gurmukhi, pace));
    return () => clearTimeout(h);
  }, [following, hl, verses, pace]);
  // Keep the highlighted line in view, as the sung verse is kept in view while audio plays.
  useEffect(() => {
    if (hl < 0 || auto || target.current) return;
    if (Date.now() - userAt.current < USER_SCROLL_PAUSE_MS) return;
    const b = boxes.current[hl], h = view.current.h;
    if (!b || !h) return;
    if (b.y >= y.current + h * 0.08 && b.y + Math.min(b.h, h * 0.4) <= y.current + h * 0.7) return;
    scrollOwn(Math.max(0, Math.min(b.y - h * 0.25, view.current.content - h)), true);
  }, [hl, auto, along]);
  // Starts from the highlighted line, or from the line at the top of the screen.
  const startFollow = () => {
    if (!verses?.length) return;
    setAuto(false);
    userAt.current = 0;
    setHl((i) => (i >= 0 && i < verses.length - 1 ? i : Math.max(0, positionAt(boxes.current, y.current).verse)));
    setFollowing(true);
  };
  const tapRef = useRef((_i: number) => {});
  tapRef.current = (i) => { if (along && hl >= 0) { userAt.current = 0; setHl(i); } };
  const onTap = useCallback((i: number) => tapRef.current(i), []);

  // Keep the sung verse in view: when it leaves the upper part of the screen, bring it to a quarter from the top.
  useEffect(() => {
    if (!audio.playing || auto || audio.focus < 0 || target.current) return;
    if (Date.now() - userAt.current < USER_SCROLL_PAUSE_MS) return;
    const b = boxes.current[audio.focus], h = view.current.h;
    if (!b || !h) return;
    if (b.y >= y.current + h * 0.08 && b.y + Math.min(b.h, h * 0.4) <= y.current + h * 0.7) return;
    scrollOwn(Math.max(0, Math.min(b.y - h * 0.25, view.current.content - h)), true);
  }, [audio.focus, audio.playing, auto, follow]);

  // Share as a picture (feat_share_card, off): a long press offers Copy or Share picture. React Native web has no
  // Alert box, so there the verse is copied first and then the browser asks about the picture.
  const picture = (v: Verse) => { shareCard(verseCardSvg({ gurmukhi: v.gurmukhi, english: v.english, ang: v.ang }), cardFileName('verse')).catch(() => tell(ct('Could not make the picture.'))); };
  const pick = async (v: Verse) => {
    if (!on('share_card')) return copy(v);
    if (Platform.OS === 'web') {
      await copy(v);
      confirmAction(ct('Verse copied'), ct('Save it as a picture too?'), ct('Save picture'), () => picture(v));
      return;
    }
    Alert.alert(ct('Verse'), undefined, [
      { text: ct('Copy'), onPress: () => { copy(v); } },
      { text: ct('Share picture'), onPress: () => picture(v) },
      { text: ct('Cancel'), style: 'cancel' },
    ]);
  };
  const copy = async (v: Verse) => {
    const sh = aids?.shown;
    const words = [(sh ? sh.translit : s.translit) ? v.translit : '', (sh ? sh.hindiTranslit : s.hindiTranslit) ? v.hindiTranslit ?? '' : ''];
    const pa = (sh ? sh.punjabi : mp.pa) ? v.punjabi ?? '' : '';
    const en = (sh ? sh.english : mp.en) ? v.english : '';
    const hi = (sh ? sh.hindi : mp.hi) ? v.hindi ?? '' : '';
    const text = [s.larivaar ? v.gurmukhi.replace(/\s+/g, '') : v.gurmukhi,
      ...(on('meanings_punjabi') ? [pa, hi, en, ...words] : [...words, pa, en, hi])].filter(Boolean).join('\n');
    try {
      await Clipboard.setStringAsync(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  // Stable for the memoised verse rows; they call the latest closures through these refs.
  const layoutRef = useRef((_i: number, _e: LayoutChangeEvent) => {});
  layoutRef.current = (i, e) => {
    const { y: top, height } = e.nativeEvent.layout;
    boxes.current[i] = { y: top, h: height };
    const p = target.current;
    if (p && 'verse' in p && p.verse === i) apply();
  };
  const onVerseLayout = useCallback((i: number, e: LayoutChangeEvent) => layoutRef.current(i, e), []);
  const copyRef = useRef(copy);
  copyRef.current = copy;
  const pickRef = useRef(pick);
  pickRef.current = pick;
  const onCopy = useCallback((v: Verse) => { pickRef.current(v); }, []);

  // Sections pane: jump the text to a verse, mark the line for a moment, and move the recording to it where it has timing.
  const jumpTo = (verse: number, mark: boolean) => {
    userAt.current = 0;
    aimAt({ verse, ratio: 0 });
    if (along && hl >= 0) setHl(verse);
    if (mark) { setMarkAt(verse); setTimeout(() => setMarkAt((m) => (m === verse ? -1 : m)), 4000); }
    const at = audio.mine ? audio.timeOf(verse) : null;
    if (at != null) seekTo(at);
  };
  const keepPlace = () => {
    const v = verses?.[Math.max(0, positionAt(boxes.current, y.current).verse)];
    if (!v) return;
    savePlace(id, v.id);
    setPlaceId(v.id);
  };
  const sectionsPane = hasPane && pane && verses ? (
    <SectionsPane verses={verses} model={model} current={sectionNow} lang={lang} wide={wide} still={still} follows={sungVerse >= 0}
      placeVerse={placeVerse} onJump={jumpTo} onSavePlace={keepPlace} onClose={() => setPane(false)} />
  ) : null;

  const speedIdx = Math.max(0, SPEEDS.indexOf(speed as (typeof SPEEDS)[number]));

  // How the screen is shared (src/reader/layout.ts): Gurbani keeps at least 60% of the height, at every text size.
  const [room, setRoom] = useState({ w: 0, h: 0 }); // the reader's own area, once measured
  const [playerOpen, setPlayerOpen] = useState(on('reader_small_player') && !s.smallPlayer); // the player starts as one line
  const openPlayer = (open: boolean) => { setPlayerOpen(open); if (on('reader_small_player')) setSetting('smallPlayer', !open); };
  const ctl = useReaderPlay(audio, () => { userAt.current = 0; setAuto(false); setFollowing(false); });
  const mini = useMiniPlayerPlacement();
  // Another recording's floating mini player stands under the reader's bar, not over it.
  const floating = mini.visible ? insets.bottom + MINI_PLAYER_HEIGHT + MINI_PLAYER_GAP : 0;
  const inset = floating ? 0 : insets.bottom;
  const scale = appText * (fontScale || 1);

  const followLabel = fa.running ? tr('pause', fa.lang) : fa.started ? tr('resume', fa.lang) : tr('follow', fa.lang);

  // The bar's buttons in order. Drawn below; the layout needs their words first, to keep them on one row.
  const buttons: BarItem[] = [
    { icon: auto ? 'pause' : 'play', label: auto ? (text?.stopScroll ?? tr('barStop', fa.lang)) : (text?.autoScroll ?? tr('barAuto', fa.lang)), active: auto, onPress: () => { if (!auto) setFollowing(false); setAuto(!auto); } },
    ...(fa.enabled && fa.mode !== 'wordsync' ? [{ icon: fa.running ? 'pause' : 'footsteps-outline', label: followLabel, active: fa.running, onPress: () => { setFollowAsked(true); fa.toggle(); } } as BarItem] : []),
    ...(along ? [{ icon: following ? 'pause' : 'footsteps-outline', label: following ? along.stop : along.start, active: hl >= 0, onPress: () => (following ? setFollowing(false) : startFollow()), onLongPress: () => { setFollowing(false); setHl(-1); } } as BarItem] : []),
    ...(vp.available ? [{ icon: 'mic', label: VOICE_TEXT[lang].button, active: voiceOpen || vp.listening, expanded: voiceOpen, onPress: () => { setAuto(false); userAt.current = 0; setVoiceOpen(!voiceOpen); } } as BarItem] : []),
    ...(hasPane ? [{ icon: 'list', label: SECTION_TEXT[lang].button, name: SECTION_TEXT[lang].title, active: pane, expanded: pane, onPress: () => setPane(!pane) } as BarItem] : []),
    ...(on('reader_find') && verses?.length ? [{ icon: 'search', label: ct('Find'), name: 'Find in this text', active: finding, expanded: finding, onPress: () => { setOptions(false); setFound(-1); setFinding(!finding); } } as BarItem] : []),
    { icon: 'text', label: text?.options ?? tr('barText', fa.lang), name: text?.optionsLabel ?? tr('barOptions', lang), active: options, expanded: options, onPress: () => { setFinding(false); setOptions(!options); } },
    { icon: saved ? 'heart' : 'heart-outline', label: saved ? (text?.saved ?? tr('barSaved', fa.lang)) : (text?.save ?? tr('barSave', fa.lang)), active: saved, onPress: () => save({ key: saveKey ?? id, title: '' }) },
  ];
  const wordNote = fa.enabled && fa.mode === 'wordsync';
  const strip = (followAsked && fa.enabled && !wordNote) || (vp.available && voiceOpen) || (!!along && hl >= 0);
  const panelOpen = options || (finding && !!verses);
  const lay = readerLayout({
    window: winH, area: room.h || Math.max(0, winH - 64), width: Math.min(room.w || winW, COLUMN.maxWidth), inset,
    labels: buttons.map((b) => b.label), scale, player: !!audio.track, playLabel: ct('Listen'), strip,
    floating,
    open: panelOpen ? 'panel' : playerOpen ? 'player' : 'none',
  });
  // The panels: Text and Find. On a short screen a panel takes the bar's place, so it has its own Close.
  const closePanel = lay.bar.show ? null : (
    <Pressable onPress={() => { setOptions(false); setFinding(false); }} accessibilityRole="button" accessibilityLabel={ct('Close')} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="close" size={22} color={t.ink} />
    </Pressable>
  );
  controlsH.current = lay.bar.height + lay.playerMax + lay.stripMax;
  const away = tucked && !reads && !panelOpen && !auto; // auto-scroll keeps its Stop in sight
  const panelBox = { flexDirection: 'row' as const, borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.bg };

  return (
    <View style={{ flex: 1, flexDirection: sideColumn ? 'row' : 'column', backgroundColor: t.reader }}>
      {sideColumn ? <View style={{ width: 300 }}>{sectionsPane}</View> : null}
      <View style={{ flex: 1, minWidth: 0, paddingBottom: floating }} onLayout={(e) => { const { width, height } = e.nativeEvent.layout; setRoom((r) => (r.w === width && r.h === height ? r : { w: width, h: height })); }}>
      {err ? (
        <StateNote kind="error" art={missing ? undefined : EmptyOffline} body={ct(err)} action={missing ? L.back : L.retry} onAction={missing ? goBack : () => setAttempt((n) => n + 1)} style={COLUMN} />
      ) : null}
      {err ? errorExtra : null}
      {!verses && !err ? <StateNote kind="loading" body={ct('Loading…')} /> : null}
      <ScrollView
        ref={ref}
        scrollEventThrottle={100}
        onLayout={(e) => { view.current.h = e.nativeEvent.layout.height; }}
        onContentSizeChange={(_, h) => { view.current.content = h; apply(); }}
        onTouchStart={() => { touchY.current = y.current; }}
        onTouchEnd={() => { if (tucked && Math.abs(y.current - touchY.current) < 4) untuck(); }}
        onScroll={(e) => {
          y.current = e.nativeEvent.contentOffset.y;
          const hand = Date.now() > ownUntil.current;
          if (hand) byHand();
          tuck.current = tuckAfterScroll(tuck.current, { y: y.current, viewport: e.nativeEvent.layoutMeasurement.height, content: e.nativeEvent.contentSize.height, controls: controlsH.current, byHand: hand && !reads });
          if (tuck.current.hidden !== tucked) setTucked(tuck.current.hidden);
          if (hasPane) setSecNow(sectionAt(model.list, positionAt(boxes.current, y.current).verse)); }}
        onScrollBeginDrag={() => { target.current = null; setAuto(false); setOptions(false); byHand(); }}
        onScrollEndDrag={() => persist()}
        onMomentumScrollEnd={() => persist()}
        contentContainerStyle={[COLUMN, { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 56 }]}
      >
        {earlier ? (
          <View accessibilityLiveRegion="polite" style={{ marginBottom: 24, padding: 16, gap: 12, borderRadius: radius.card, borderWidth: 1, borderColor: t.line, backgroundColor: t.card }}>
            <Text style={[typo('body', ct('You read part of this on another day.')), { color: t.ink }]}>{ct('You read part of this on another day.')}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <Pill label={ct('Start again')} icon="refresh" onPress={() => goOn(false)} />
              <Pill label={ct('Continue where you stopped')} icon="arrow-forward" onPress={() => goOn(true)} />
            </View>
          </View>
        ) : null}
        {verses && header ? header : null}
        {hindiFallback ? <Text accessibilityLiveRegion="polite" style={[typo('small', HINDI_FALLBACK[lang === 'pa' || lang === 'hi' ? lang : 'en']), { color: t.sub, marginBottom: 12 }]}>{HINDI_FALLBACK[lang === 'pa' || lang === 'hi' ? lang : 'en']}</Text> : null}
        {oneMeaning ? <Text style={[typo('small', tr(oneMeaning, lang)), { color: t.sub, marginBottom: 12 }]}>{tr(oneMeaning, lang)}</Text> : null}
        {verses?.length && sections?.length && polish && !hasPane ? (
          <PolishSectionsPane
            title={L.sections}
            sections={sections.filter((x) => x.index < verses.length)}
            current={() => positionAt(boxes.current, y.current).verse}
            onPick={(x) => { userAt.current = 0; aimAt({ verse: x.index, ratio: 0 }); if (along && hl >= 0) setHl(x.index); }}
          />
        ) : null}
        {verses?.length && sections?.length && !polish && !hasPane ? (
          <View style={{ marginBottom: 24 }}>
            <Text style={[typo('label', L.sections), { color: t.sub, marginBottom: 8 }]}>{L.sections}</Text>
            <ScrollRow compact contentContainerStyle={{ gap: 8 }}>
              {sections.filter((x) => x.index < verses.length).map((x, k) => (
                <Pill key={x.index} label={`${k + 1}. ${x.label}`} accessibilityLabel={x.label}
                  onPress={() => { userAt.current = 0; aimAt({ verse: x.index, ratio: 0 }); if (along && hl >= 0) setHl(x.index); }} />
              ))}
            </ScrollRow>
          </View>
        ) : null}
        {verses?.length === 0 ? <Text style={[typo('body', L.noText), { color: t.sub }]}>{L.noText}</Text> : null}
        {verses?.map((v, i) => (
          <VerseRow
            key={v.id}
            v={v}
            i={i}
            word={audio.word && audio.word[0] === i ? audio.word[1] : -1}
            followed={fa.line === i || audio.line === i || markAt === i || (vp.started && vp.line === i)}
            heard={vp.started && vp.line === i ? vp.lit : undefined}
            fontSize={s.fontSize}
            english={aids ? aids.shown.english : mp.en}
            translit={aids ? aids.shown.translit : s.translit}
            punjabi={aids ? !!aids.shown.punjabi : mp.pa}
            hindi={aids ? !!aids.shown.hindi : mp.hi && has.hindi}
            hindiTranslit={aids ? !!aids.shown.hindiTranslit : (s.hindiTranslit || hindiFallback) && has.hindiTranslit}
            larivaar={s.larivaar}
            gurmukhi={gurmukhiOn}
            meaningsFirst={on('meanings_punjabi')}
            nameMeanings={nameMeanings}
            lang={lang}
            lit={(!!along && i === hl) || i === found}
            onLayoutAt={onVerseLayout}
            onCopy={onCopy}
            onTap={along ? onTap : undefined}
          />
        ))}
        {verses?.length ? <Text style={[typo('small', L.credit), { color: t.sub, marginTop: 12 }]}>{L.credit}</Text> : null}
        {verses ? footer : null}
      </ScrollView>
      {copied ? (
        <View pointerEvents="none" accessibilityLiveRegion="polite" style={{ position: 'absolute', alignSelf: 'center', bottom: Math.max(insets.bottom, 10) + 80, paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.control, backgroundColor: t.navy }}>
          <Text style={[typo('label', ct('Verse copied')), { color: t.onNavy }]}>{ct('Verse copied')}</Text>
        </View>
      ) : null}
      {!away && wordNote && lay.spare >= 40 ? <FollowBar fa={fa} /> : null}
      {!away && strip && lay.stripMax > 0 ? (
      <ScrollView style={{ flexGrow: 0, flexShrink: 0, maxHeight: lay.stripMax }} nestedScrollEnabled keyboardShouldPersistTaps="handled">
      {followAsked && !wordNote ? <FollowBar fa={fa} /> : null}
      {vp.available && voiceOpen ? <VoiceBar vp={vp} /> : null}
      {along && hl >= 0 ? (
        <View style={{ paddingHorizontal: 16, paddingTop: 10, borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.bg }}>
          <Text style={[typo('small', along.note), { color: t.sub, marginBottom: 8 }]} accessibilityLiveRegion="polite">{along.note}</Text>
          <ScrollRow contentContainerStyle={{ gap: 8 }}>
            {along.paces.map((p) => <Pill key={p} label={`${along.paceLabel}: ${along.paceName(p)}`} active={p === along.pace} icon={p === along.pace ? 'checkmark' : undefined} onPress={() => along.setPace(p)} />)}
            <Pill label={along.next} icon="arrow-down" disabled={!verses || hl >= verses.length - 1} onPress={() => { userAt.current = 0; setHl((i) => Math.min(i + 1, (verses?.length ?? 1) - 1)); }} />
          </ScrollRow>
        </View>
      ) : null}
      </ScrollView>
      ) : null}
      {!away && (lay.player === 'line' || lay.player === 'full') ? <ReaderAudioBar audio={audio} ctl={ctl} open={lay.player === 'full'} max={lay.playerMax} scale={scale} onOpen={openPlayer} /> : null}
      {options ? (
        <View style={panelBox}>
        <ScrollView style={{ flex: 1, maxHeight: lay.panelMax }} contentContainerStyle={[COLUMN, { paddingHorizontal: 16, paddingVertical: 12, gap: 12 }]}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Pill label="A−" accessibilityLabel={ct('Smaller text, now {n}', { n: s.fontSize })} disabled={s.fontSize <= MIN_FONT} onPress={() => setSetting('fontSize', clampFont(s.fontSize - FONT_STEP))} />
            <Pill label="A+" accessibilityLabel={ct('Larger text, now {n}', { n: s.fontSize })} disabled={s.fontSize >= MAX_FONT} onPress={() => setSetting('fontSize', clampFont(s.fontSize + FONT_STEP))} />
            {/* A tick as well as the fill, so on and off don't rely on colour alone. */}
            {aids ? aids.options.map((o) => <Pill key={o.key} label={o.label} icon={o.on ? 'checkmark' : undefined} active={o.on} onPress={o.toggle} />) : (
              <>
                {/* Three scripts (feat_three_scripts): Gurmukhi can be hidden while Roman or Devanagari is on. */}
                {three ? <Pill label={ct('Gurmukhi')} icon={gurmukhiOn ? 'checkmark' : undefined} active={gurmukhiOn} onPress={() => setSetting('gurmukhi', !gurmukhiOn)} disabled={gurmukhiOn && !canHideGurmukhi(hv, s.translit, s.hindiTranslit)} /> : null}
                {/* One switch for each meaning BaniDB returned for this text, in the order they are shown. */}
                {readerMeaningOrder(on('meanings_punjabi')).filter((k) => haveMeaning[k]).map((k) => <Pill key={k} label={tr(ROW_LABEL[k].text, lang)} accessibilityLabel={ROW_LABEL[k].a11y} icon={mp[k] ? 'checkmark' : undefined} active={mp[k]} onPress={() => setMeanings(toggleMeaningRow(mp, k))} />)}
                <Pill label={ct('Roman')} icon={s.translit ? 'checkmark' : undefined} active={s.translit} onPress={() => setSetting('translit', !s.translit)} />
                {/* Hindi (Devanagari) transliteration, only when BaniDB returned it for this text. */}
                {has.hindiTranslit ? <Pill label={ct(three ? 'Devanagari' : 'Hindi script')} accessibilityLabel={ct('Hindi transliteration (Devanagari)')} icon={s.hindiTranslit ? 'checkmark' : undefined} active={s.hindiTranslit} onPress={() => setSetting('hindiTranslit', !s.hindiTranslit)} /> : null}
              </>
            )}
            <Pill label={L.larivaar} icon={s.larivaar ? 'checkmark' : undefined} active={s.larivaar} onPress={() => setSetting('larivaar', !s.larivaar)} />
            <Pill
              label={ct('Speed: {value}', { value: ct(SPEED_LABELS[speedIdx]) })}
              accessibilityLabel={ct('Auto-scroll speed {value}. Tap to change.', { value: ct(SPEED_LABELS[speedIdx]) })}
              onPress={() => setSpeed(SPEEDS[(speedIdx + 1) % SPEEDS.length])}
            />
          </View>
          {panel}
        </ScrollView>
        {closePanel}
        </View>
      ) : null}
      {finding && verses ? <View style={panelBox}><View style={{ flex: 1 }}><FindPanel id={id} verses={verses} max={lay.panelMax} onPick={goToLine} /></View>{closePanel}</View> : null}
      {lay.bar.show && !away ? (
        <View style={{ borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.bg, paddingBottom: Math.max(inset, 6), paddingTop: 6 }}>
          <BarRow bar={lay.bar}>
            {lay.player === 'button' ? <BarButton bar={lay.bar} icon={ctl.icon} label={ct('Listen')} name={ctl.label} busy={ctl.busy} active={ctl.on} onPress={ctl.press} onLongPress={() => openPlayer(true)} /> : null}
            {buttons.map((b, k) => <BarButton key={k} bar={lay.bar} {...b} />)}
          </BarRow>
        </View>
      ) : null}
      </View>
      {on('keep_awake') && s.keepAwake ? <AwakeWhileFocused /> : null}
      {hasPane && pane && !wide ? <PaneSheet still={still} closeLabel={SECTION_TEXT[lang].close} onClose={() => setPane(false)}>{sectionsPane}</PaneSheet> : null}
    </View>
  );
}

// The phone's Sections pane: slides in from the left over the text (no slide when motion is reduced); a tap on the
// dimmed text beside it closes it. The text behind keeps its place.
function PaneSheet({ children, still, closeLabel, onClose }: { children: React.ReactNode; still: boolean; closeLabel: string; onClose: () => void }) {
  const { width } = useWindowDimensions();
  const w = Math.min(380, Math.round(width * 0.88));
  const x = useRef(new Animated.Value(still ? 0 : -w)).current;
  useEffect(() => { if (!still) Animated.timing(x, { toValue: 0, duration: 180, useNativeDriver: Platform.OS !== 'web' }).start(); }, []);
  return (
    <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, flexDirection: 'row' }}>
      <Animated.View style={{ width: w, transform: [{ translateX: x }] }}>{children}</Animated.View>
      <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={closeLabel} style={{ flex: 1, backgroundColor: 'rgba(23,42,61,0.35)' }} />
    </View>
  );
}

// One verse. Memoised: while audio plays only the verse with the lit word (and the one it left) re-renders.
// `word` indexes the verse's words as split by verseWords; the lit word gets the marigold fill, in larivaar too.
// `followed`: the line Follow along (Paath audio) has reached, marked with a marigold bar and a light fill.
// `lit` is the Granths Follow along highlight (a whole line, at reading pace); `onTap` moves it to this line.
// Said once above the text when the Hindi meaning is asked for but BaniDB has none: nothing is made up (src/reader/closing.ts keeps the rule).
const HINDI_FALLBACK = {
  en: 'BaniDB has no Hindi meaning for this text. The words are shown in Hindi letters instead.',
  pa: 'ਇਸ ਪਾਠ ਦਾ ਹਿੰਦੀ ਅਰਥ ਬਾਣੀਡੀਬੀ ਕੋਲ ਨਹੀਂ ਹੈ। ਇਸ ਦੀ ਥਾਂ ਸ਼ਬਦ ਹਿੰਦੀ ਅੱਖਰਾਂ ਵਿੱਚ ਦਿਖਾਏ ਹਨ।',
  hi: 'इस पाठ का हिंदी अर्थ बानीडीबी के पास नहीं है। उसकी जगह शब्द हिंदी अक्षरों में दिखाए गए हैं।',
};
const VerseRow = memo(function VerseRow({ v, i, word, heard, followed, fontSize, english, translit, punjabi, hindi, hindiTranslit, larivaar, lit: lineLit, onLayoutAt, onCopy, onTap, gurmukhi = true, meaningsFirst, nameMeanings, lang }: {
  v: Verse; i: number; word: number; heard?: number[]; followed?: boolean; fontSize: number; english: boolean; translit: boolean; punjabi?: boolean; hindi?: boolean; hindiTranslit?: boolean; larivaar: boolean; lit?: boolean; gurmukhi?: boolean; meaningsFirst?: boolean; nameMeanings?: boolean; lang: Lang;
  onLayoutAt: (i: number, e: LayoutChangeEvent) => void; onCopy: (v: Verse) => void; onTap?: (i: number) => void;
}) {
  const t = useTheme();
  const ct = useChrome();
  const a11y = useA11yPass();
  const { translationSize, lineSpacing } = useDisplay(); // Settings > Display; 1 and 1 while it is off
  const sub = Math.max(14, fontSize * 0.6 * translationSize);
  const spaced = (line: number) => Math.ceil(line * lineSpacing);
  const shown = v.gurmukhi.split(/\s+/).filter(Boolean);
  // Only when the displayed words line up one to one with the matched words; otherwise nothing is lit.
  const lit = word >= 0 && word < shown.length && shown.length === verseWords(v.gurmukhi).length ? word : -1;
  // Voice Paath: every word heard so far in this line stays lit (indexes are those of the same word split).
  const spoken = heard?.length && shown.length === verseWords(v.gurmukhi).length ? heard : null;
  const soft = followed || lineLit ? t.ink : t.sub;
  // Latin lines at least 1.6, Gurmukhi and Devanagari at least 1.9.
  const script = (on: boolean | undefined, words: string | undefined, line: number) => (on && words
    ? <Text style={{ color: soft, fontFamily: fonts.medium, fontSize: sub, lineHeight: spaced(line), marginTop: 8 }}>{words}</Text> : null);
  const roman = script(translit, v.translit, Math.ceil(sub * 1.6));
  const devanagari = script(hindiTranslit, v.hindiTranslit, GURMUKHI_LINE(sub));
  // With two or three meanings on, each stands under a quiet label naming its language; one alone needs none under every
  // line (M8), its language is said once above the text. The first one chosen reads at full strength, the others softer.
  const meanings = [
    { key: 'meaningPa' as const, on: !!punjabi, words: v.punjabi && tidyMeaning(v.punjabi), font: fonts.gurmukhi, line: GURMUKHI_LINE(sub) },
    { key: 'meaningEn' as const, on: english, words: v.english, font: fonts.body, line: Math.ceil(sub * 1.65) },
    { key: 'meaningHi' as const, on: !!hindi, words: v.hindi && tidyMeaning(v.hindi), font: fonts.body, line: GURMUKHI_LINE(sub) },
  ];
  if (meaningsFirst) meanings.splice(1, 0, ...meanings.splice(2, 1)); // Punjabi, Hindi, English
  const meant = meanings.filter((m) => m.on && m.words).map((m, k) => (
    <View key={m.key} style={{ marginTop: 14 }}>
      {nameMeanings ? <Text style={[typo('small', tr(m.key, lang)), { color: t.sub }]}>{tr(m.key, lang)}</Text> : null}
      <Text style={{ color: k === 0 || soft === t.ink ? t.ink : t.sub, fontFamily: m.font, fontSize: sub, lineHeight: spaced(m.line) }}>{m.words}</Text>
    </View>
  ));
  // FixedText: verse lines follow the Gurbani and translation sizes, not the App text size.
  return (
    <FixedText>
    <Pressable
      style={[{ marginBottom: 28 },(followed || lineLit) && { marginHorizontal: -12, paddingHorizontal: 11, paddingVertical: 5, borderWidth: 1, borderColor: t.gold, borderRadius: radius.chip, backgroundColor: t.sand }]}
      onPress={onTap ? () => onTap(i) : undefined}
      accessibilityState={followed || lineLit ? { selected: true } : undefined}
      onLongPress={() => onCopy(v)}
      {...verseRowRole(a11y, !!onTap)}
      accessibilityHint={ct('Long press to copy this verse')}
      onLayout={(e) => onLayoutAt(i, e)}
    >
      {gurmukhi ? <Text {...(gurmukhiLang(a11y) as object)} style={{ color: t.ink, fontFamily: fonts.gurmukhiBold, fontSize, lineHeight: spaced(GURMUKHI_LINE(fontSize)) }}>
        {lit < 0 && !spoken
          ? (larivaar ? v.gurmukhi.replace(/\s+/g, '') : joinClosingMarks(v.gurmukhi))
          : shown.map((w, k) => (
            <React.Fragment key={k}>
              {k > 0 && !larivaar ? spaceBefore(shown, k) : null}
              <Text style={k === lit || spoken?.includes(k) ? { backgroundColor: t.accent, color: t.onAccent } : undefined}>{w}</Text>
            </React.Fragment>
          ))}
      </Text> : null}
      {meaningsFirst ? <>{meant}{roman}{devanagari}</> : <>{roman}{devanagari}{meant}</>}
    </Pressable>
    </FixedText>
  );
});

type BarItem = { icon: IconName; label: string; name?: string; active: boolean; expanded?: boolean; onPress: () => void; onLongPress?: () => void };

// The bar is one row, never two: with more buttons than fit at 48 px it moves sideways.
function BarRow({ bar, children }: { bar: ReaderLayout['bar']; children: React.ReactNode }) {
  return bar.scroll
    ? <ScrollRow contentContainerStyle={{ gap: 4, paddingHorizontal: 8 }}>{children}</ScrollRow>
    : <View style={[COLUMN, { flexDirection: 'row', gap: 4, paddingHorizontal: 8 }]}>{children}</View>;
}

// Its words follow the text size only as far as src/reader/layout.ts allows (bar.size); with no room for words the icon
// stands alone and keeps its spoken name.
function BarButton({ bar, icon, label, name, active, expanded, busy, onPress, onLongPress }: BarItem & { bar: ReaderLayout['bar']; icon: IconName | 'refresh' | 'pause' | 'play'; busy?: boolean }) {
  const t = useTheme();
  const a11y = useA11yPass();
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityLabel={name ?? (a11y || !bar.lines ? label : undefined)}
      accessibilityState={{ selected: active, expanded, busy }} aria-expanded={expanded} {...(expanded === undefined ? pressedState(active) : {})}
      style={({ pressed }) => ({ ...(bar.scroll ? { width: 56 } : { flex: 1 }), minHeight: 52, borderRadius: radius.chip, alignItems: 'center', justifyContent: 'center', gap: 2, paddingHorizontal: 3, backgroundColor: active ? t.sand : 'transparent', opacity: pressed ? 0.6 : 1 })}
    >
      <View {...decorative(a11y)}>{busy ? <ActivityIndicator size="small" color={t.icon} /> : <Icon name={icon} size={bar.lines ? 20 : 26} color={active ? t.ink : t.icon} />}</View>
      {bar.lines ? <Text allowFontScaling={false} style={[typo('small', label), { color: t.ink, textAlign: 'center', fontSize: bar.size, lineHeight: /[\u0900-\u097F\u0A00-\u0A7F]/.test(label) ? GURMUKHI_LINE(bar.size) : Math.ceil(bar.size * 1.43) }]} numberOfLines={bar.lines}>{label}</Text> : null}
    </Pressable>
  );
}
