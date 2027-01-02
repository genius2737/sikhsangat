// Settings, About the app: a newer app file is there, with the way to get it (./appFile.ts). Nothing when this one is the newest or the
// server does not say.
import React, { useState } from 'react';
import { Text } from 'react-native';
import { Button, Card, P, Row, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { appFileAddress, openAppFile, useAppFile } from './appFile';
import { UPDATE } from './words';

// The button and, where the phone has no browser for it, the address to type.
export function GetAppFile({ children }: { children?: React.ReactNode }) {
  const t = useTheme(), ct = useChrome();
  const [no, setNo] = useState(false);
  return (
    <>
      <Row style={{ marginTop: 12, flexWrap: 'wrap' }}>
        <Button title={ct(UPDATE.fileGet)} icon="download" onPress={() => { openAppFile().then((ok) => setNo(!ok)); }} />
        {children}
      </Row>
      {no ? <P style={{ marginTop: 8 }}>{ct(UPDATE.fileNo)}</P> : null}
      {no ? <Text selectable style={[typo('bodyStrong', appFileAddress), { color: t.ink }]}>{appFileAddress.replace(/^https?:\/\//, '')}</Text> : null}
    </>
  );
}

export function AppFileCard() {
  const t = useTheme(), ct = useChrome(), v = useAppFile();
  if (!v) return null;
  const title = ct(UPDATE.file, { v }), why = ct(UPDATE.fileWhy), how = ct(UPDATE.fileHow);
  return (
    <Card tone="sand">
      <Text accessibilityRole="header" style={[typo('bodyStrong', title), { color: t.ink }]}>{title}</Text>
      <Text style={[typo('body', why), { color: t.ink, marginTop: 4 }]}>{why}</Text>
      <Text style={[typo('small', how), { color: t.sub, marginTop: 4 }]}>{how}</Text>
      <GetAppFile />
    </Card>
  );
}
