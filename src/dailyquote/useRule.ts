// The granthi's list of lines that may stand alone (dashboard list "Pangti lines"), as the rule every card uses
// (src/dailyquote/alone.ts). Held by its text, so the five-minute content reload does not pick the card again.
import { useMemo } from 'react';
import { useContent } from '@/content';
import { ruleFrom, type Rule } from './alone';

export function usePangtiRule(): Rule {
  const rows = JSON.stringify(useContent().content.pangti_lines ?? []);
  return useMemo(() => ruleFrom(JSON.parse(rows)), [rows]);
}
