// Easy Home (feat_easy_mode, off by default): a few big rows for the things most people open the app for. Used by Home
// in place of the full page. Every row opens an existing screen; the full page of sections stays under "Everything else".
import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { column, fonts, Screen, type, typo, useTheme } from '@/ui';
import type { IconName } from '@/art/Icon';
import { API_URL, useContent } from '@/content';
import { NITNEM } from '@/data/nitnem';
import { useApp } from '@/store';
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
  const { state } = useApp();
  const today = new Date();

  // The Nitnem bani read most recently (Home's own rule): one tap goes back to it.
  const last = NITNEM.map((b) => ({ b, at: state.lastRead['bani:' + b.id] ?? 0 })).filter((x) => x.at > 0).sort((x, y) => y.at - x.at)[0];
  const items = easyItems({ on, hasApi: !!API_URL, lastBaniId: last?.b.id ?? null });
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
        const detail = it.id === 'continue' && last ? last.b.title : w.detail;
        return (
          <HomeRow
            key={it.id}
            icon={it.icon as IconName}
            onPress={() => (it.id === 'continue' && last
              ? router.push({ pathname: '/bani/[id]', params: { id: String(last.b.id), title: last.b.title } })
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
