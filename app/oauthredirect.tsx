// Android and iPhone: Google sends the person back to com.sangatsaathi.app:/oauthredirect. The sign-in reads the answer
// itself (src/accounts/social.ts), so this only returns to the screen they were on.
import React, { useEffect } from 'react';
import { router } from 'expo-router';

export default function OAuthRedirect() {
  useEffect(() => { if (router.canGoBack()) router.back(); else router.replace('/account'); }, []);
  return null;
}
