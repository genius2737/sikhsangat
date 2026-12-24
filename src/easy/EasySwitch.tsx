// Easy mode, each person's own choice (C1): the same switch in Settings (Text size and appearance) and in the welcome tour.
import React from 'react';
import { SwitchRow } from '@/ui';
import { useApp } from '@/store';
import { useAppLang } from '@/onboarding/store';
import { EASY_CHOICE } from './logic';

export function EasySwitch() {
  const { state, setSetting } = useApp();
  const w = EASY_CHOICE[useAppLang()];
  return <SwitchRow label={w.title} detail={w.detail} value={state.settings.easyMode} onChange={(v) => setSetting('easyMode', v)} />;
}
