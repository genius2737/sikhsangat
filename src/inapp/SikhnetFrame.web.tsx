// The website never frames SikhNet (its CSP allows four official players only: docs/OPEN-INSIDE-APP.md, kept as is).
// playerPlan returns 'cannot' on the web, so this is never drawn; it exists so the shared import resolves.
import React from 'react';
export default function SikhnetFrame({ onFailed }: { url: string; label: string; onFailed: () => void }) {
  React.useEffect(() => { onFailed(); }, []);
  return null;
}
