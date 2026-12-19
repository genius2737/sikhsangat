// Our player screen never frames SikhNet on the website: playerPlan returns 'cannot' there, and while feat_sikhnet_links
// is on a track page goes to the viewer instead (screenPlan; src/links/Viewer.web.tsx frames it). This is never drawn;
// it exists so the shared import resolves.
import React from 'react';
export default function SikhnetFrame({ onFailed }: { url: string; label: string; onFailed: () => void }) {
  React.useEffect(() => { onFailed(); }, []);
  return null;
}
