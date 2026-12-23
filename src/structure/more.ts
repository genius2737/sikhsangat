// More sections (feat_admin_tree_more): the owner's renames, hides and order for the screens that are not tree folders
// (Dasam Bani's starts, the Vaaran, the writer groups of Bhai Nand Lal Ji and the Rehitnamas, Sakhis, Gurus and Learn).
// The tree is backend/structuremore.js, the same one the dashboard edits; the owner's changes come with the content.
// Switched off, or before the content has any changes, every screen shows its own list exactly as before.
import { useMemo } from 'react';
import { resolve } from '../../backend/structure.js';
import { moreTree } from '../../backend/structuremore.js';
import { useContent } from '@/content';

export { ID, arrange, renamedAs, isHidden } from '../../backend/structuremore.js';

export function useMoreTree() {
  const { content, on } = useContent();
  const changes = (content as { structure?: unknown }).structure;
  const active = on('admin_tree_more') && on('granths_regroup') && !!changes;
  return useMemo(
    () => (active ? resolve(moreTree({ sakhis: content.sakhis as { id: string; title?: string }[], gurus: content.gurus as { id: string; name?: string }[] }), changes) : null),
    [active, changes, content.sakhis, content.gurus],
  );
}
