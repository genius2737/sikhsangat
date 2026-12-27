// Alerts in Settings, Reminders: the Hukamnama alert, the quiet hours for every alert, and the way to the news alerts.
import React, { useState } from 'react';
import { router } from 'expo-router';
import { ListGroup, ListItem, P, SectionTitle } from '@/ui';
import { useContent } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { anyOn, showsHukam } from './logic';
import { HukamAlert } from './HukamAlert';
import { QuietSwitch } from './NewsAlerts';
import { changeAlerts, useAlerts, type Changed } from './store';
import { whyNot } from './words';

export function SettingsAlerts({ title, onHukam }: { title: string; onHukam: () => void }) {
  const ct = useChrome();
  const { on } = useContent();
  const { alerts, offer, server } = useAlerts();
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<Changed>('ok');
  const newsRow = server && on('news') && on('news_alerts') && (!!alerts.news || !!offer?.news);
  // No title over nothing: without a server that sends alerts there is nothing to choose here.
  if (!showsHukam({ alerts, offer, server }, on('hukamnama_alert')) && !anyOn(alerts) && !newsRow) return null;
  return (
    <>
      <SectionTitle title={title} />
      <HukamAlert inSettings onChanged={(v) => { if (v) onHukam(); }} />
      {anyOn(alerts) || newsRow ? (
        <ListGroup>
          {anyOn(alerts) ? <QuietSwitch quiet={alerts.quiet} busy={busy} onChange={async (quiet) => { setBusy(true); setSaid(await changeAlerts({ quiet })); setBusy(false); }} /> : null}
          {newsRow ? <ListItem icon="newspaper-outline" label={ct('News alerts')} detail={ct(alerts.news ? 'On. Choose the papers on the News page.' : 'Off. Choose the papers on the News page.')} onPress={() => router.push('/news?alerts=1' as never)} /> : null}
        </ListGroup>
      ) : null}
      {whyNot(said) ? <P>{ct(whyNot(said))}</P> : null}
    </>
  );
}
