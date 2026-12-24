// Easy Home (feat_easy_mode, off by default): a few big rows for the things most people open the app for. Used by Home
// in place of the full page. Every row opens an existing screen; the full page of sections stays under "Everything else".
import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { column, fonts, Screen, type, typo, useTheme } from '@/ui';
import type { IconName } from '@/art/Icon';
import { API_URL, useContent } from '@/content';
import { useContinueBani } from '@/nitnem/useContinue';
import { useAppLang } from '@/onboarding/store';
import { HomeRow } from '@/home/HomeRow';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { easyItems, easyText, greetingFor } from './logic';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { calendarLine } from '@/review/sangrand';

export default function EasyHome() {
  const t = useTheme();
  const lang = useAppLang();
  const ct = useChrome();
  const dates = calendarLine(new Date(), ct, useChromeLang());
  const { content, on } = useContent();
  const today = new Date();

  // The bani left unfinished today (Home's own rule, src/nitnem/useContinue.ts): one tap goes back to it.
  const cont = useContinueBani(today);
  const last = cont?.going ? cont : null;
  const lastName = last ? (lang === 'pa' && last.gurmukhi ? last.gurmukhi : last.name) : '';
  const items = easyItems({ on, hasApi: !!API_URL, lastBaniId: last?.id ?? null });
  const hello = easyText('hello', lang);
  // Translated where src/chrome/strings.ts has it; a Gurmukhi or Hindi greeting takes that script's font (typo).
  const greetingEn = greetingFor(today.getHours());
  const greeting = ct(greetingEn);

  return (
    <Screen top style={column}>
      <Text accessibilityRole="header" style={[type.heading, { color: t.ink }]}>{content.config.appName}</Text>
      <Text style={[type.display, { fontFamily: fonts.serifItalic }, greeting === greetingEn ? null : typo('display', greeting), { color: t.ink, marginTop: 16 }]}>{greeting}</Text>
      {on('calendar') ? <Text style={[typo('small', dates), { color: t.sub }]}>{dates}</Text> : null}
      <Text style={[typo('title', hello.title), { color: t.ink, marginTop: 8 }]}>{hello.title}</Text>
      <Text style={[typo('body', hello.detail), { color: t.sub, marginBottom: 20 }]}>{hello.detail}</Text>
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
            <Text style={[typo('title', w.title), { color: t.ink }]}>{w.title}</Text>
            {detail ? <Text style={[typo('body', detail), { color: t.sub }]}>{detail}</Text> : null}
          </HomeRow>
        );
      })}
      <View style={{ height: 8 }} />
      <FeedbackLink screen="home" />
    </Screen>
  );
}
