// Sign in with Google and Apple (feat_social_login): the phone's side. It only fetches the provider's ID token and hands
// it to the server, which checks it (backend/sociallogin.js). Nothing is trusted or kept here.
// Only the account number is asked for (scope openid; Apple: no scopes), never a name, email or photo.
import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import { AuthRequest, exchangeCodeAsync, ResponseType } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { API_URL } from '@/content';
import { appRedirect, type Provider, type SocialConfig, type SocialCredential } from './logic';
import { socialApi } from './sync';

// On the web, Google sends its answer to our own page in the pop-up; this hands it back and closes the pop-up.
WebBrowser.maybeCompleteAuthSession();

const GOOGLE = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
};

// One Google sign-in, made ready ahead of the tap: browsers only allow a pop-up straight after one.
async function prepareGoogle(config: SocialConfig, nonce: string): Promise<(() => Promise<SocialCredential | null>) | undefined> {
  const web = Platform.OS === 'web';
  const clientId = config.google?.[Platform.OS as 'web' | 'ios' | 'android'];
  if (!clientId) return undefined;
  const redirectUri = appRedirect(Platform.OS, web ? window.location.origin : '');
  const request = new AuthRequest({
    clientId, redirectUri, scopes: ['openid'], extraParams: { nonce, prompt: 'select_account' },
    // A web page gets the ID token straight back; an app gets a one-time code and swaps it (PKCE, no secret).
    responseType: web ? ResponseType.IdToken : ResponseType.Code, usePKCE: !web,
  });
  await request.makeAuthUrlAsync(GOOGLE);
  return async () => {
    const r = await request.promptAsync(GOOGLE);
    if (r.type !== 'success') {
      if (r.type === 'error') throw new Error(r.error?.message);
      return null;
    }
    const idToken = web ? r.params.id_token
      : (await exchangeCodeAsync({ clientId, redirectUri, code: r.params.code, extraParams: { code_verifier: request.codeVerifier! } }, GOOGLE)).idToken;
    if (!idToken) throw new Error();
    return { provider: 'google', idToken, nonce };
  };
}

async function prepareApple(config: SocialConfig, nonce: string): Promise<(() => Promise<SocialCredential | null>) | undefined> {
  if (Platform.OS !== 'ios' || !config.apple || !(await AppleAuthentication.isAvailableAsync())) return undefined;
  return async () => {
    try {
      const c = await AppleAuthentication.signInAsync({ requestedScopes: [], nonce });
      if (!c.identityToken) throw new Error();
      return { provider: 'apple', idToken: c.identityToken, nonce, appleCode: c.authorizationCode ?? undefined };
    } catch (e: any) {
      if (e?.code === 'ERR_REQUEST_CANCELED') return null;
      throw e;
    }
  };
}

export type SocialStart = Partial<Record<Provider, () => Promise<SocialCredential | null>>>;

// The sign-ins that can be used right now: none without keys on the server, or when not wanted (switched off).
// Each is good for one try; call refresh after using one.
export function useSocial(wanted: boolean): { start: SocialStart; refresh: () => void } {
  const [start, setStart] = useState<SocialStart>({});
  const [round, setRound] = useState(0);
  useEffect(() => {
    if (!wanted || !API_URL) { setStart({}); return; }
    let live = true;
    (async () => {
      const config = await socialApi.config();
      const next: SocialStart = {};
      if (config.google) next.google = await prepareGoogle(config, await socialApi.nonce());
      if (config.apple) next.apple = await prepareApple(config, await socialApi.nonce());
      if (live) setStart(next);
    })().catch(() => { if (live) setStart({}); });
    return () => { live = false; };
  }, [wanted, round]);
  const refresh = useCallback(() => setRound((n) => n + 1), []);
  return { start, refresh };
}
