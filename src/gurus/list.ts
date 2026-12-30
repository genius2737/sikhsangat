import { useMemo } from 'react';
import { ID, arrange, useMoreTree } from '@/structure/more';
import { useGurus } from './hooks';

// The Gurus as the list shows them (hidden ones left out, feat_admin_tree_more), for the one before and the one after.
export function useGuruList() {
  const every = useGurus();
  const tree = useMoreTree();
  return useMemo(() => arrange(tree, 's:gurus', every, (g) => ID.guru(g.id)), [tree, every]);
}
