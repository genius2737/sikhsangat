// The Hide developer notes switch (feat_hide_dev_notes), read from the content settings. src/devnotes/logic.ts has the
// rules; docs/DEV-NOTES.md lists every note it covers.
import { useContent } from '@/content';
import { hideDevNotes } from './logic';

export function useHideDevNotes(): boolean {
  const { content } = useContent();
  return hideDevNotes(content.config);
}
