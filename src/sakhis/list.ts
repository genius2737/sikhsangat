import { useMemo } from 'react';
import { ID, arrange, useMoreTree } from '@/structure/more';
import { useSakhis } from './hooks';

// The stories as the list shows them: in the owner's order, without those hidden in the App structure editor (feat_admin_tree_more). For
// what stands before and after a story, so "Next story" never opens one that the list does not have. A file of its own: Home reads
// ./hooks at the first opening and needs no tree.
export function useSakhiList() {
  const every = useSakhis();
  const tree = useMoreTree();
  return useMemo(() => arrange(tree, 's:sakhis', every, (s) => ID.sakhi(s.id)), [tree, every]);
}
