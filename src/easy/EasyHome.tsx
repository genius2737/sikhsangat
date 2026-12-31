// Easy Home (Easy mode, off until the person picks it): a few big rows for the things most people open the app for. Used by Home
// in place of the full page. Every row opens an existing screen; the full page of sections stays under "Everything else".
import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, column, fonts, Screen, type, typo, useTheme } from '@/ui';
import type { IconName } from '@/art/Icon';
import { API_URL, useContent } from '@/content';
import { useApp } from '@/store';
import { useContinueBani } from '@/nitnem/useContinue';
import { baniIn } from '@/nitnem/baniIn';
import { useAppLang } from '@/onboarding/store';
import { CapText } from '@/display/Text';
import { HomeRow } from '@/home/HomeRow';
import { HowStrip } from '@/howto/Button';
import { PageButtons } from '@/chrome/SettingsButton';
import { FilmRow } from '@/howto/FilmRow';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { EASY_CHOICE, easyItems, easyText, greetingFor } from './logic';
import { dateLocale, useChrome, useChromeLang } from '@/chrome/useChrome';
import { localDate } from '@/chrome/dates';
import { tell } from '@/ask';
import { calendarLine } from '@/review/sangrand';

export default function EasyHome() {
  const t = useTheme();
  const lang = useAppLang();
  const ct = useChrome();
  const words = useChromeLang();
  const { content, on } = useContent();
  const today = new Date();
  const date = localDate(today, dateLocale(words), { weekday: 'long', day: 'numeric', month: 'long' });
  const dates = calendarLine(today, ct, words).replace(' · ', '\n'); // the two calendars one under the other, as on the full Home
  const { setSetting } = useApp();

  // The bani left unfinished today (Home's own rule, src/nitnem/useContinue.ts): one tap goes back to it.
  const cont = useContinueBani(today);
  const last = cont?.going ? cont : null;
  const lastName = last ? (lang === 'pa' && last.gurmukhi ? last.gurmukhi : baniIn(lang, last.id, last.name)) : '';
  const items = easyItems({ on, hasApi: !!API_URL, lastBaniId: last?.id ?? null });
  const hello = easyText('hello', lang);
  // Translated where src/chrome/strings.ts has it; a Gurmukhi or Hindi greeting takes that script's font (typo).
  const greetingEn = greetingFor(today.getHours());
  const greeting = ct(greetingEn);

  return (
    <Screen top style={column}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Text accessibilityRole="header" style={[typo('heading', ct(content.config.appName)), { flex: 1, color: t.ink }]}>{ct(content.config.appName)}</Text>
        <PageButtons />
      </View>
      <HowStrip page="home" inside />
      <Text style={[type.display, { fontFamily: fonts.serifItalic }, greeting === greetingEn ? null : typo('display', greeting), { color: t.ink, marginTop: 16 }]}>{greeting}</Text>
      <Text style={[typo('body', date), { color: t.ink }]}>{date}</Text>
      {on('calendar') ? <Text style={[typo('small', dates), { color: t.sub }]}>{dates}</Text> : null}
      <Text style={[typo('title', hello.title), { color: t.ink, marginTop: 8 }]}>{hello.title}</Text>
      <Text style={[typo('body', hello.detail), { color: t.sub, marginBottom: 20 }]}>{hello.detail}</Text>
      <FilmRow at="top" />
      {items.map((it) => {
        const w = easyText(it.id === 'continue' ? 'continue' : it.id, lang);
        const detail = it.id === 'continue' && last ? lastName : w.detail;
        return (
          <HomeRow
            key={it.id}
            icon={it.icon as IconName}
            onPress={() => (it.id === 'continue' && last
              ? last.open()
              : router.push(it.href as never))}
            accessibilityLabel={detail ? `${w.title}. ${detail}` : w.title}
          >
            {/* At the largest words a title this size would break inside "Hukamnama". */}
            <CapText max={1.5}><Text style={[typo('title', w.title), { color: t.ink }]}>{w.title}</Text></CapText>
            {detail ? <Text style={[typo('body', detail), { color: t.sub }]}>{detail}</Text> : null}
          </HomeRow>
        );
      })}
      {/* The way back, on the page itself: nobody is left in a Home they did not want. One tap, and it
          says how to come back, so a wrong press does not lose the big buttons. */}
      <Button title={EASY_CHOICE[lang].full} tone="ghost" icon="grid" onPress={() => { setSetting('easyMode', false); setTimeout(() => tell(EASY_CHOICE[lang].now, EASY_CHOICE[lang].back), 400); }} style={{ marginTop: 8, marginBottom: 8 }} />
      <FilmRow at="end" />
      <FeedbackLink screen="home" />
    </Screen>
  );
}
