// The plainer words of the ease-of-use pass (27 Dec 2026), one file for each part of the app; joined to the main table in
// src/chrome/strings.ts and listed for a native reader by scripts/audit/native-list.mjs.
import type { DraftGroup } from '../shellStrings.ts';
import { NAV_GROUPS } from './nav.ts';
import { PLACES_GROUPS } from './places.ts';
import { READING_GROUPS } from './reading.ts';
import { LISTENING_GROUPS } from './listening.ts';
import { LIFE_GROUPS } from './life.ts';
import { DISCOVER_GROUPS } from './discover.ts';
import { CHECK2_GROUPS } from './check2.ts';
import { CHECK4_GROUPS } from './check4.ts';
import { CHECK6_GROUPS } from './check6.ts';
import { CHECK7_GROUPS } from './check7.ts';
import { CHECK10_GROUPS } from './check10.ts';
import { CHECK11_GROUPS } from './check11.ts';
import { CHECK14_GROUPS } from './check14.ts';
import { CHECK15_GROUPS } from './check15.ts';
import { KIRAT_GROUPS } from './kirat.ts';

export const PLAIN_GROUPS: DraftGroup[] = [...NAV_GROUPS, ...PLACES_GROUPS, ...READING_GROUPS, ...LISTENING_GROUPS, ...LIFE_GROUPS, ...DISCOVER_GROUPS, ...CHECK2_GROUPS, ...CHECK4_GROUPS, ...CHECK6_GROUPS, ...CHECK7_GROUPS, ...CHECK10_GROUPS, ...CHECK11_GROUPS, ...CHECK14_GROUPS, ...CHECK15_GROUPS, ...KIRAT_GROUPS];
export const PLAIN_TEXT: DraftGroup['text'] = Object.assign({}, ...PLAIN_GROUPS.map((g) => g.text));
