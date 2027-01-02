// Settings, About the app: which version this is, and a button that looks for a newer one (owner, 31 Dec 2026).
import React from 'react';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { ListBlock, ListGroup, ListItem } from '@/ui';
import { localDate } from '@/chrome/dates';
import { dateLocale, useChrome, useChromeLang } from '@/chrome/useChrome';
import { twelveHour } from '@/TimePicker';
import { AppFileCard } from './AppFileCard';
import { updateNow } from './AppUpdate';
import { useVersion } from './useVersion';
import { UPDATE } from './words';

export function VersionRows() {
  const ct = useChrome(), lang = useChromeLang(), v = Constants.expoConfig?.version ?? '', made = updateNow();
  const { row, press, checkedAt } = useVersion();
  if (!v) return null;
  const clock = (at: Date) => twelveHour(ct, at.getHours(), at.getMinutes());
  const d = made ? `${localDate(made, dateLocale(lang), { day: 'numeric', month: 'short', year: 'numeric' })}, ${clock(made)}` : '';
  const which = ct(d ? UPDATE.versionWith : UPDATE.version, { v, d });
  const label = ct(UPDATE.label), detail = Platform.OS === 'web' ? `${which}${lang === 'en' ? '.' : '।'} ${ct(UPDATE.web)}` : which;
  // The time shows that the press did something, also when the answer is the same as before.
  const says = row ? [row.detail ? ct(row.detail, row.values) : '', row.detail && checkedAt ? ct(UPDATE.checked, { time: clock(new Date(checkedAt)) }) : ''].filter(Boolean).join(' ') : '';
  return (
    <>
      <AppFileCard />
      <ListGroup>
        <ListItem icon="information-circle" label={label} detail={detail} a11y={`${label}. ${detail}`} />
        {row ? (
          <ListBlock accessibilityLiveRegion="polite">
            <ListItem icon="download" onPress={row.press ? press : undefined} label={ct(row.label)} detail={says || undefined} a11y={says ? `${ct(row.label)}. ${says}` : undefined} />
          </ListBlock>
        ) : null}
      </ListGroup>
    </>
  );
}
