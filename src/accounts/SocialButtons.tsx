// The Google and Apple buttons, used by the Welcome and account screens (feat_social_login).
import React, { useState } from 'react';
import * as AppleAuthentication from 'expo-apple-authentication';
import { useDark } from '@/store';
import { Button, MIN_TOUCH, radius } from '@/ui';
import type { Provider, SocialCredential } from './logic';
import type { SocialStart } from './social';

export function SocialButton({ provider, title, start, disabled, onCredential, onError, onDone }: {
  provider: Provider; title: string; start: NonNullable<SocialStart[Provider]>; disabled?: boolean;
  onCredential: (c: SocialCredential) => Promise<unknown>;
  onError: (e: unknown) => void;
  onDone: () => void; // the one-time sign-in has been used: get a new one
}) {
  const dark = useDark();
  const [busy, setBusy] = useState(false);
  const press = async () => {
    if (busy || disabled) return;
    setBusy(true);
    try { const c = await start(); if (c) await onCredential(c); } catch (e) { onError(e); } finally { setBusy(false); onDone(); }
  };
  // Apple's own button, as App Review asks.
  if (provider === 'apple') {
    return (
      <AppleAuthentication.AppleAuthenticationButton
        buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
        buttonStyle={dark ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
        cornerRadius={radius.chip}
        style={{ height: MIN_TOUCH, width: '100%' }}
        onPress={press}
      />
    );
  }
  return <Button title={title} tone="ghost" disabled={busy || disabled} onPress={press} />;
}
