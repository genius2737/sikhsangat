import React, { useState } from 'react';
import { Linking, Platform, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Button, Card, H, IconChip, P, Screen, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { openAmritvela, TEXT } from '@/amritvela/logic';

// Amritvela Trust: a short note in our own words and one big button that opens the trust's own app.
// Nothing from Amritvela is shown, embedded, streamed or stored here.
export default function Amritvela() {
  const t = useTheme();
  const { on } = useContent();
  const [failed, setFailed] = useState(false);
  if (!on('amritvela')) return <Screen><Stack.Screen options={{ title: TEXT.title }} /><Card><P>{TEXT.off}</P></Card></Screen>;
  const go = async () => {
    setFailed(false);
    const opened = await openAmritvela(Platform.OS, (url) => Linking.openURL(url));
    if (!opened) setFailed(true);
  };
  return (
    <Screen>
      <Stack.Screen options={{ title: TEXT.title }} />
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconChip icon="radio" />
          <View style={{ flex: 1 }}>
            <H>{TEXT.title}</H>
            <Text style={[type.small, { color: t.sub }]}>{TEXT.subtitle}</Text>
          </View>
        </View>
        <P style={{ marginTop: 14 }}>{TEXT.about}</P>
      </Card>
      <Card style={{ marginTop: 12 }}>
        <Text style={[type.bodyStrong, { color: t.ink }]}>{TEXT.note}</Text>
        <Button
          title={TEXT.button}
          icon="open-outline"
          onPress={go}
          accessibilityLabel={`${TEXT.button}. ${TEXT.buttonHint}`}
          style={{ marginTop: 12, minHeight: 56 }}
        />
        {failed ? <Text accessibilityLiveRegion="polite" style={[type.small, { color: t.sub, marginTop: 10 }]}>{TEXT.failed}</Text> : null}
      </Card>
      <Card tone="mint" style={{ marginTop: 12 }}>
        <P muted>{TEXT.credit}</P>
      </Card>
    </Screen>
  );
}
