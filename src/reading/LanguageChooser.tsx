// Letters and meanings, chosen on the page itself. The meaning's language stands in sight as three buttons (ਪੰਜਾਬੀ, हिंदी,
// English: one, two or all three); the letters (Gurmukhi, Hindi letters, English letters) open from the button above them.
// Until 31 Dec 2026 both waited in a closed row, and the owner did not find the Hindi meaning there. The same control on every
// screen that shows Gurbani, and one shared choice (./choice.ts). What was chosen and BaniDB does not have for this text is said
// here in plain words.
import React, { useState } from 'react';
import { Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Pill, RowContext, radius, typo, useTheme } from '@/ui';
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

// The meanings, each a button: pressed it shows under every line, pressed again it goes. One, two or all three; the last one
// turned off leaves none. `ownNames`: each language by its own name, so everyone finds theirs whatever the app language is.
function MeaningPills({ own, ownNames }: { own: Props['own']; ownNames?: boolean }) {
  const { on } = useContent();
  const lang = useAppLang();
  const shared = useMeaningChoice();
  const { prefs } = own?.choice ?? shared;
  const set = own?.set ?? setMeaningPrefs;
  return <>{readerMeaningOrder(ownNames || on('meanings_punjabi')).map((k) => <Pill key={k} label={ownNames ? LANG_OWN[k] : rt(k, lang)} active={prefs[k]} icon={prefs[k] ? 'checkmark' : undefined} accessibilityLabel={`${rt('meanings', lang)}: ${rt(k, lang)}`} onPress={() => set(toggleMeaningRow(prefs, k))} />)}</>;
}

// The letters of the Gurbani. The Gurmukhi is not turned off by a press alone (people press it to come back to it): it is asked first.
function LetterChips({ navy, own }: Pick<Props, 'navy' | 'own'>) {
  const { on } = useContent();
  const lang = useAppLang();
  const letters = useLetters();
  const [ask, setAsk] = useState(false);
  // Three scripts (feat_three_scripts): Gurmukhi can be hidden while other letters are on.
  const canHide = scriptsViewOn(on('three_scripts'), on('karaoke_scripts'));
  const flip = (k: LetterKey) => { setAsk(false); setLetters(toggleLetter(letters, k)); };
  return (
    <>
      <Hint text={rt('letters', lang)} navy={navy} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {LETTER_ORDER.map((k) => {
          const locked = k === 'gurmukhi' && (onlyLetter(letters, k) || !canHide);
          return <Pill key={k} label={rt(k, lang)} active={letters[k]} icon={letters[k] ? 'checkmark' : undefined} disabled={locked} accessibilityLabel={rt(k, lang)} onPress={() => (k === 'gurmukhi' && letters[k] ? setAsk(true) : flip(k))} />;
        })}
      </View>
      {ask && letters.gurmukhi && !onlyLetter(letters, 'gurmukhi') ? <Ask text={rt('askHide', lang)} yes={rt('yesHide', lang)} no={rt('no', lang)} navy={navy} onYes={() => flip('gurmukhi')} onNo={() => setAsk(false)} /> : null}
      {letters.gurmukhi ? null : <View style={{ flexDirection: 'row' }}><UsualPill own={own} onPress={() => setAsk(false)} /></View>}
    </>
  );
}

// Both together, for a panel that is already open (a reader's Text panel, Settings).
export function LanguageChips({ navy, own }: Pick<Props, 'navy' | 'own'>) {
  const lang = useAppLang();
  return (
    <RowContext.Provider value={{ navy }}>
      <View style={{ gap: 8, width: '100%' }}>
        <LetterChips navy={navy} own={own} />
        <Hint text={rt('meanings', lang)} navy={navy} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}><MeaningPills own={own} /></View>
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

const useBox = (navy?: boolean) => { const t = useTheme(); return { borderWidth: 1, borderColor: navy ? t.onNavySub : t.line, borderRadius: radius.field, backgroundColor: navy ? 'transparent' : t.card }; };

export function LanguageChooser({ have, navy, own, style }: Props) {
  const t = useTheme();
  const lang = useAppLang();
  const letters = useLetters();
  const shared = useMeaningChoice();
  const choice = own?.choice ?? shared;
  const [open, setOpen] = useState(false);
  const box = useBox(navy);
  const none = !MEANING_ORDER.some((k) => choice.prefs[k]);
  const letterNames = LETTER_ORDER.filter((k) => letters[k]).map((k) => rt(k, lang)).join(', ');
  return (
    <View style={[{ marginBottom: 16 }, style]}>
      <RowContext.Provider value={{ navy }}>
        <View style={[box, { padding: 12, gap: 8 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name="language" size={20} color={navy ? t.onNavy : t.icon} />
            <Text style={[typo('label', rt('meaningIn', lang)), { flex: 1, color: navy ? t.onNavy : t.ink }]}>{rt('meaningIn', lang)}</Text>
            <Pill label={rt('lettersIn', lang)} icon={open ? 'chevron-up' : 'chevron-down'} accessibilityLabel={`${rt('open', lang)}. ${letterNames}`} onPress={() => setOpen(!open)} />
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <MeaningPills own={own} ownNames />
          </View>
          {none ? <Hint text={rt('noMeaning', lang)} navy={navy} /> : null}
          {open ? (
            <>
              <LetterChips navy={navy} own={own} />
              <Hint text={`${rt('readInHint', lang)}${own ? '' : ` ${rt('same', lang)}`}`} navy={navy} />
            </>
          ) : !letters.gurmukhi ? (
            // Closed, and the Gurmukhi is hidden: the page says so and the way back stands in sight.
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
              <Hint text={rt('hidden', lang)} navy={navy} />
              <UsualPill own={own} />
            </View>
          ) : null}
        </View>
      </RowContext.Provider>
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
