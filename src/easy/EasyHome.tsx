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
import { HomeRow } from '@/home/HomeRow';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { EASY_CHOICE, easyItems, easyText, greetingFor } from './logic';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { calendarLine } from '@/review/sangrand';

export default function EasyHome() {
  const t = useTheme();
  const lang = useAppLang();
  const ct = useChrome();
  const dates = calendarLine(new Date(), ct, useChromeLang());
  const { content, on } = useContent();
  const today = new Date();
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
      <Text accessibilityRole="header" style={[typo('heading', ct(content.config.appName)), { color: t.ink }]}>{ct(content.config.appName)}</Text>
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
      {/* The way back, on the page itself: nobody is left in a Home they did not want. */}
      <Button title={EASY_CHOICE[lang].full} tone="ghost" icon="grid" onPress={() => setSetting('easyMode', false)} style={{ marginTop: 8, marginBottom: 8 }} />
      <FeedbackLink screen="home" />
    </Screen>
  );
}
