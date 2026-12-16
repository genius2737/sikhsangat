// The app's side of the tree (feat_granths_regroup): backend/structure.js built from the live BaniDB list, with the
// owner's changes that came with the content. No Gurbani is written here.
import { useMemo } from 'react';
import { childrenOf, defaultTree, resolve, type TreeNode } from '../../backend/structure.js';
import { useContent } from '@/content';
import { getBaniList, getKeertanHeaders } from '@/sources/api';
import { useLoad } from '@/sources/components';
import { CHANDI_DI_VAAR } from '@/sources/logic';

// The regroup needs both screens it fills: Granths and Banis (feat_sources) and Gutkas and Pothi Sahib.
export const useRegroup = () => { const { on } = useContent(); return on('granths_regroup') && on('sources') && on('gutkas_pothi'); };

export function useTree(active = true) {
  const { content } = useContent();
  const banis = useLoad(() => (active ? getBaniList() : Promise.resolve(null)), [active]);
  const heads = useLoad(() => (active ? getKeertanHeaders() : Promise.resolve(null)), [active]);
  const tree = useMemo(() => {
    const listed = banis.data?.folders.flatMap((f) => f.banis) ?? [];
    const order = (banis.data?.list ?? []).map((b: { ID: number }) => b.ID);
    const byId = new Map(listed.map((b) => [b.id, b]));
    const rows = order.map((id: number) => byId.get(id)).filter((b) => !!b).map((b) => ({ id: b!.id, gurmukhi: b!.gurmukhi, translit: b!.translit, hindi: b!.hindiTranslit }));
    // Chandi di Vaar is on the Granths page: it has its own name, so it shows before the list has loaded.
    const known = rows.length ? rows : [{ id: CHANDI_DI_VAAR, gurmukhi: '', translit: '', hindi: '' }];
    return resolve(defaultTree(known, heads.data?.value ?? []), (content as { structure?: unknown }).structure);
  }, [banis.data, heads.data, content]);
  return { tree, banis, heads };
}

// What a link entry needs switched on before it is listed.
const NEEDS: Record<string, string> = { 'x:sggs': 'sggs', 'x:kirtanpothi': 'pothi', 'x:mygutka': 'pothi', 'x:paath': 'paath_audio', 'x:sehaj': 'sehaj', 'x:kirtanlib': 'kirtan_library' };
export function useEntries(tree: ReturnType<typeof useTree>['tree'], id: string): TreeNode[] {
  const { on } = useContent();
  return childrenOf(tree, id).filter((n) => !NEEDS[n.id] || on(NEEDS[n.id]));
}
