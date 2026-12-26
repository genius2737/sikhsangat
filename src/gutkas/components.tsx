// Gutkas and Pothi Sahib: the one row every list uses, so the controls look and work the same everywhere:
// the name opens the reader, the heart keeps it in Favourites, the plus adds it to the person's Nitnem.
import React, { useContext } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Icon } from '@/art/Icon';
import { pressedState } from '@/a11y';
import { GURMUKHI_LINE, MIN_TOUCH, SectionTitle, fonts, radius, type, typo, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { getBaniList } from '@/sources/api';
import { Loading, useLoad } from '@/sources/components';
import { useApp } from '@/store';
import { joinClosingMarks } from '@/reader/closing';
import { baniTitle } from '@/paath/logic';
import { baniIn } from '@/nitnem/baniIn';
import { GutkaList, openBani } from './added';
import { baniKey, inDailyNitnem } from './logic';
import { toggleNitnemExtra, useExtraNitnem } from './store';
import { S, type Strings } from './strings';
import { useChrome, useChromeLang } from '@/chrome/useChrome';

export { openBani };

function Round({ icon, label, onPress, on }: { icon: React.ComponentProps<typeof Icon>['name']; label: string; onPress: () => void; on?: boolean }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!on }} {...pressedState(on)} hitSlop={2}
      style={({ pressed }) => ({ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', borderRadius: radius.round, opacity: pressed ? 0.6 : 1 })}>
      <Icon name={icon} size={24} color={on ? t.accent : t.icon} />
    </Pressable>
  );
}

// One bani: Gurmukhi name and BaniDB's transliteration, with the heart and (unless it is a daily bani) the plus.
export function BaniRow({ id, gurmukhi, translit, title: own, L, last }: { id: number; gurmukhi: string; translit: string; title?: string; L: Strings; last?: boolean }) {
  const t = useTheme();
  const { isFav, toggleFav } = useApp();
  const extra = useExtraNitnem();
  const gutka = useContext(GutkaList);
  const { on } = useContent();
  const ct = useChrome();
  const daily = inDailyNitnem(id, on('nitnem_ardas'));
  const key = baniKey(id);
  const fav = isFav(key);
  const added = extra.includes(id);
  const lang = useChromeLang();
  // own: the name the owner gave it (feat_granths_regroup); else the bani's name in the app language
  const known = own || (lang === 'en' ? baniTitle(id, translit) : baniIn(lang, id, baniTitle(id, translit)));
  const title = known === joinClosingMarks(gurmukhi) || known === gurmukhi ? '' : known; // the Gurmukhi above already says it
  const name = title || gurmukhi || ct('Bani {n}', { n: id });
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: MIN_TOUCH + 8, borderBottomWidth: last ? 0 : 1, borderBottomColor: t.line }}>
      <Pressable onPress={() => openBani(id, gutka)} accessibilityRole="button" accessibilityLabel={L.open(name)}
        style={({ pressed }) => ({ flex: 1, minHeight: MIN_TOUCH + 8, justifyContent: 'center', paddingVertical: 8, paddingHorizontal: 4, opacity: pressed ? 0.7 : 1 })}>
        {gurmukhi ? <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 19, lineHeight: GURMUKHI_LINE(19), color: t.ink }}>{joinClosingMarks(gurmukhi)}</Text> : null}
        {title ? <Text style={[typo('small', title), { color: t.sub }]}>{title}</Text> : null}
      </Pressable>
      <Round icon={fav ? 'heart' : 'heart-outline'} on={fav} label={fav ? L.unfav(name) : L.fav(name)} onPress={() => toggleFav(key)} />
      {daily ? (
        // Already in the daily Nitnem: a tick where the plus would stand, as the line above the list says (L2).
        <View accessible accessibilityLabel={L.inNitnem} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}><Icon name="checkmark" size={22} color={t.sub} /></View>
      ) : (
        <Round icon={added ? 'remove-circle' : 'add-circle-outline'} on={added} label={added ? L.removeNitnem(name) : L.addNitnem(name)} onPress={() => toggleNitnemExtra(id)} />
      )}
    </View>
  );
}

// The banis the person added, shown under the daily Nitnem (feat_gutkas_pothi). Nothing while none are added.
export function AddedNitnem() {
  const { on } = useContent();
  const lang = useAppLang();
  const L = S[lang] ?? S.en;
  // A bani already in the Nitnem list itself (Ardas, once it is there) is not listed twice.
  const mine = useExtraNitnem().filter((id) => !inDailyNitnem(id, on('nitnem_ardas')));
  const list = useLoad(() => (on('gutkas_pothi') && on('sources') && mine.length ? getBaniList() : Promise.resolve(null)), [mine.length > 0]);
  const byId = new Map((list.data?.folders ?? []).flatMap((f) => f.banis).map((b) => [b.id, b]));
  const shown = mine.map((id) => byId.get(id)).filter((b): b is NonNullable<typeof b> => !!b);
  if (!on('gutkas_pothi') || !mine.length) return null;
  return (
    <View>
      <SectionTitle title={L.addedByYou} />
      {!list.data ? <Loading err={list.err} retry={list.retry} /> : <GutkaList.Provider value={shown.map((b) => b.id)}>{shown.map((b, i) => <BaniRow key={b.id} id={b.id} gurmukhi={b.gurmukhi} translit={b.translit} L={L} last={i === shown.length - 1} />)}</GutkaList.Provider>}
    </View>
  );
}
