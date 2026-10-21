import React from 'react';
import { Row, Screen, Tile, H } from '@/ui';
import { useContent } from '@/content';

export default function More() {
  const { on } = useContent();
  return (
    <Screen>
      <H>More</H>
      <Row>
        {on('sggs') ? <Tile icon="library" label="Guru Granth Sahib" href="/sggs" /> : null}
        {on('hukamnama') ? <Tile icon="sunny" label="Hukamnama" href="/hukamnama" /> : null}
        {on('sakhis') ? <Tile icon="chatbubbles" label="Sakhis" href="/sakhis" /> : null}
        {on('gurus') ? <Tile icon="people" label="Gurus" href="/gurus" /> : null}
        {on('calendar') ? <Tile icon="calendar" label="Calendar" href="/calendar" /> : null}
        {on('gurdwaras') ? <Tile icon="location" label="Gurdwaras" href="/gurdwaras" /> : null}
        {on('gurmukhi') ? <Tile icon="text" label="Gurmukhi" href="/gurmukhi" /> : null}
        {on('names') ? <Tile icon="happy" label="Baby names" href="/names" /> : null}
        <Tile icon="star" label="Saved" href="/favorites" />
        <Tile icon="settings" label="Settings" href="/settings" />
      </Row>
    </Screen>
  );
}
