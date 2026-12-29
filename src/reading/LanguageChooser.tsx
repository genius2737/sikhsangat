// Letters and meanings, chosen on the page itself: one quiet row that says what is on, and under it, when pressed, the
// letters (Gurmukhi, Hindi letters, English letters) and the meanings (Punjabi, Hindi, English, any one, two or all three). The
// same control on every screen that shows Gurbani, and one shared choice (./choice.ts). What was chosen and BaniDB does
// not have for this text is said here in plain words, also while the row is closed.
import React, { useState } from 'react';
import { Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { MIN_TOUCH, Pill, RowContext, radius, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { setMeaningPrefs, useMeaningChoice } from '@/library/kirtanPrefs';
import { MEANING_ORDER, defaultMeanings, readerMeaningOrder, scriptsViewOn, toggleMeaningRow, type MeaningChoice, type MeaningKey, type MeaningPrefs } from '@/library/rowsLogic';
import { DEFAULT_LETTERS, LETTER_ORDER, missingFrom, onlyLetter, toggleLetter, type Have, type LetterKey, type Missing } from './choice';
import { setLetters, useLetters, useWordLangs } from './letters';
import { missingLines, rt } from './text';

type Props = {
  have?: Have; // what BaniDB returned for this text; left out in lists, where every line differs
  navy?: boolean; // on the player's navy card
  own?: { choice: MeaningChoice; set: (p: MeaningPrefs) => void }; // a section's own meanings (Nitnem, feat_meaning_by_section)
  style?: StyleProp<ViewStyle>;
};

// While the Gurmukhi is hidden, one press brings back the usual reading: Gurmukhi, with the meaning in the app's language.
function UsualPill({ own, onPress }: { own: Props['own']; onPress?: () => void }) {
  const lang = useAppLang();
  const back = () => { onPress?.(); setLetters(DEFAULT_LETTERS); if (own) own.set(defaultMeanings(lang as MeaningKey)); else setMeaningPrefs(null); };
  return <Pill label={rt('usual', lang)} icon="refresh" accessibilityLabel={`${rt('usual', lang)}. ${rt('usualIs', lang)}`} onPress={back} />;
}

// The chips alone, for a panel that is already open (a reader's Text panel). Pressing one turns it on or off; the last meaning
// turned off leaves none. The Gurmukhi is not turned off by a press alone (people press it to come back to it): it is asked first.
export function LanguageChips({ navy, own }: Pick<Props, 'navy' | 'own'>) {
  const t = useTheme();
  const { on } = useContent();
  const lang = useAppLang();
  const letters = useLetters();
  const shared = useMeaningChoice();
  const [ask, setAsk] = useState(false);
  const { prefs } = own?.choice ?? shared;
  const set = own?.set ?? setMeaningPrefs;
  // Three scripts (feat_three_scripts): Gurmukhi can be hidden while other letters are on.
  const canHide = scriptsViewOn(on('three_scripts'), on('karaoke_scripts'));
  const flip = (k: LetterKey) => { setAsk(false); setLetters(toggleLetter(letters, k)); };
  const head = (k: 'letters' | 'meanings') => <Text style={[typo('small', rt(k, lang)), { color: navy ? t.onNavySub : t.sub }]}>{rt(k, lang)}</Text>;
  return (
    <RowContext.Provider value={{ navy }}>
      <View style={{ gap: 8, width: '100%' }}>
        {head('letters')}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {LETTER_ORDER.map((k) => {
            const locked = k === 'gurmukhi' && (onlyLetter(letters, k) || !canHide);
            return <Pill key={k} label={rt(k, lang)} active={letters[k]} icon={letters[k] ? 'checkmark' : undefined} disabled={locked} accessibilityLabel={rt(k, lang)} onPress={() => (k === 'gurmukhi' && letters[k] ? setAsk(true) : flip(k))} />;
          })}
        </View>
        {ask && letters.gurmukhi && !onlyLetter(letters, 'gurmukhi') ? <Ask text={rt('askHide', lang)} yes={rt('yesHide', lang)} no={rt('no', lang)} navy={navy} onYes={() => flip('gurmukhi')} onNo={() => setAsk(false)} /> : null}
        {letters.gurmukhi ? null : <View style={{ flexDirection: 'row' }}><UsualPill own={own} onPress={() => setAsk(false)} /></View>}
        {head('meanings')}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {readerMeaningOrder(on('meanings_punjabi')).map((k) => <Pill key={k} label={rt(k, lang)} active={prefs[k]} icon={prefs[k] ? 'checkmark' : undefined} accessibilityLabel={`${rt('meanings', lang)}: ${rt(k, lang)}`} onPress={() => set(toggleMeaningRow(prefs, k))} />)}
        </View>
      </View>
    </RowContext.Provider>
  );
}

// A short question on the page itself, with its two answers.
function Ask({ text, yes, no, navy, onYes, onNo }: { text: string; yes: string; no: string; navy?: boolean; onYes: () => void; onNo: () => void }) {
  const t = useTheme();
  return (
    <View accessibilityLiveRegion="polite" style={{ gap: 8, padding: 12, borderWidth: 1, borderColor: navy ? t.onNavySub : t.line, borderRadius: radius.field, backgroundColor: navy ? 'transparent' : t.sunk }}>
      <Text style={[typo('body', text), { color: navy ? t.onNavy : t.ink }]}>{text}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Pill label={yes} onPress={onYes} />
        <Pill label={no} onPress={onNo} />
      </View>
    </View>
  );
}

// The plain lines about what BaniDB does not have.
export function MissingNote({ missing, navy, style }: { missing: Missing | null; navy?: boolean; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const lang = useAppLang();
  const lines = missing ? missingLines(missing, lang) : [];
  if (!lines.length) return null;
  return (
    <View accessibilityLiveRegion="polite" style={style}>
      {lines.map((x) => <Text key={x} style={[typo('small', x), { color: navy ? t.onNavySub : t.sub }]}>{x}</Text>)}
    </View>
  );
}

// The quiet row every chooser starts as: what it is, what is on, and an arrow.
function Row({ title, detail, open, onPress, navy, label }: { title: string; detail: string; open: boolean; onPress: () => void; navy?: boolean; label: string }) {
  const t = useTheme();
  const ink = navy ? t.onNavy : t.ink, sub = navy ? t.onNavySub : t.sub;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ expanded: open }} aria-expanded={open}
      style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 6, opacity: pressed ? 0.7 : 1 })}>
      <Icon name="language" size={20} color={navy ? t.onNavy : t.icon} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[typo('label', title), { color: ink }]}>{title}</Text>
        <Text style={[typo('small', detail), { color: sub }]}>{detail}</Text>
      </View>
      <Icon name={open ? 'chevron-up' : 'chevron-down'} size={18} color={navy ? t.onNavy : t.icon} />
    </Pressable>
  );
}
const useBox = (navy?: boolean) => { const t = useTheme(); return { borderWidth: 1, borderColor: navy ? t.onNavySub : t.line, borderRadius: radius.field, backgroundColor: navy ? 'transparent' : t.card }; };

export function LanguageChooser({ have, navy, own, style }: Props) {
  const lang = useAppLang();
  const letters = useLetters();
  const shared = useMeaningChoice();
  const choice = own?.choice ?? shared;
  const [open, setOpen] = useState(false);
  const { on } = useContent();
  const box = useBox(navy);
  const names = (ks: readonly ('pa' | 'hi' | 'en' | 'gurmukhi' | 'roman' | 'devanagari')[]) => ks.map((k) => rt(k, lang)).join(', ');
  const meant = readerMeaningOrder(on('meanings_punjabi')).filter((k) => choice.prefs[k]);
  const letterNames = names(LETTER_ORDER.filter((k) => letters[k]));
  const now = meant.length ? rt('summary', lang, { letters: letterNames, meanings: names(meant) }) : `${letterNames}${lang === 'en' ? '.' : '।'} ${rt('noMeaning', lang)}`;
  return (
    <View style={[{ marginBottom: 16 }, style]}>
      <View style={box}>
        <Row title={rt('title', lang)} detail={now} open={open} onPress={() => setOpen(!open)} navy={navy} label={`${rt('open', lang)}. ${now}`} />
        {open ? (
          <View style={{ paddingHorizontal: 12, paddingBottom: 12, gap: 8 }}>
            <LanguageChips navy={navy} own={own} />
            {own ? null : <Hint text={rt('same', lang)} navy={navy} />}
          </View>
        ) : !letters.gurmukhi ? (
          // Closed, and the Gurmukhi is hidden: the page says so and the way back stands in sight.
          <RowContext.Provider value={{ navy }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingBottom: 12 }}>
              <Hint text={rt('hidden', lang)} navy={navy} />
              <UsualPill own={own} />
            </View>
          </RowContext.Provider>
        ) : null}
      </View>
      {have ? <MissingNote missing={missingFrom(choice, letters, have)} navy={navy} style={{ marginTop: 8 }} /> : null}
    </View>
  );
}

function Hint({ text, navy }: { text: string; navy?: boolean }) {
  const t = useTheme();
  return <Text style={[typo('small', text), { color: navy ? t.onNavySub : t.sub }]}>{text}</Text>;
}

// Pages of our own words (Sikh History, the Gurus, personalities, sakhis, terms): the languages to read in, one, two or
// all three. `langs` are those the page is written in at all; with one there is nothing to choose.
export function WordLangChooser({ langs: given, style }: { langs?: readonly ('pa' | 'hi' | 'en')[]; style?: StyleProp<ViewStyle> }) {
  const lang = useAppLang();
  const [now, toggle] = useWordLangs();
  const langs = (['pa', 'hi', 'en'] as const).filter((l) => !given || given.includes(l)); // in one order on every page
  if (langs.length < 2) return null;
  return (
    <View style={[{ gap: 8 }, style]} accessibilityRole="toolbar" accessibilityLabel={rt('readIn', lang)}>
      <Hint text={`${rt('readIn', lang)}${lang === 'en' ? '.' : '।'} ${rt('readInHint', lang)}`} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {langs.map((l) => <Pill key={l} label={LANG_OWN[l]} active={now.includes(l)} icon={now.includes(l) ? 'checkmark' : undefined} accessibilityLabel={`${rt('readIn', lang)}: ${rt(l, lang)}`} onPress={() => toggle(l)} />)}
      </View>
    </View>
  );
}
export const LANG_OWN = { pa: 'ਪੰਜਾਬੀ', hi: 'हिंदी', en: 'English' } as const; // each language by its own name
