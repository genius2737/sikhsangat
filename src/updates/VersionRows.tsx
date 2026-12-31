// Settings, About the app: which version this is, and a button that looks for a newer one (owner, 31 Dec 2026).
import React from 'react';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { ListBlock, ListGroup, ListItem } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { updateNow } from './AppUpdate';
import { useVersion } from './useVersion';
import { UPDATE } from './words';

export function VersionRows() {
  const ct = useChrome(), v = Constants.expoConfig?.version ?? '', d = updateNow();
  const { row, press } = useVersion();
  if (!v) return null;
  const which = ct(d ? UPDATE.versionWith : UPDATE.version, { v, d });
  const label = ct(UPDATE.label), detail = Platform.OS === 'web' ? `${which}. ${ct(UPDATE.web)}` : which;
  return (
    <ListGroup>
      <ListItem icon="information-circle" label={label} detail={detail} a11y={`${label}. ${detail}`} />
      {row ? (
        <ListBlock accessibilityLiveRegion="polite">
          <ListItem icon="download" onPress={row.press ? press : undefined} label={ct(row.label)} detail={row.detail ? ct(row.detail) : undefined} a11y={row.detail ? `${ct(row.label)}. ${ct(row.detail)}` : undefined} />
        </ListBlock>
      ) : null}
    </ListGroup>
  );
}
